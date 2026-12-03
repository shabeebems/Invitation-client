"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { API_URL } from "@/lib/api";
import { parseRole, postLoginPath } from "@/lib/auth-routes";
import { cormorant } from "@/lib/fonts";
import { googleRedirectUri, takePendingSignIn } from "@/lib/google-auth";
import { markSignedIn } from "@/lib/session";
import { ArrowIcon } from "./auth-icons";

type Result = { status: "pending" } | { status: "failed"; message: string };

/** Keyed by code so React's double effect in development doesn't spend the one-time code twice. */
const signInRequests = new Map<string, Promise<Result>>();

function completeSignIn(code: string, state: string): Promise<Result> {
  const existing = signInRequests.get(code);

  if (existing) {
    return existing;
  }

  const request = (async (): Promise<Result> => {
    const pending = takePendingSignIn();

    if (!pending || pending.state !== state) {
      return { status: "failed", message: "This sign-in link has expired. Please try again." };
    }

    try {
      const response = await fetch(`${API_URL}/api/auth/google`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, redirectUri: googleRedirectUri() }),
      });
      const data = (await response.json()) as {
        success?: boolean;
        message?: string;
        user?: { role?: string };
      };

      if (!response.ok || !data.success) {
        return { status: "failed", message: data.message || "Could not continue with Google." };
      }

      const role = parseRole(data.user?.role) || "customer";
      markSignedIn(role);
      window.location.replace(postLoginPath(role, pending.next));
      return { status: "pending" };
    } catch {
      return { status: "failed", message: "We couldn't reach the server. Please try again." };
    }
  })();

  signInRequests.set(code, request);
  return request;
}

export default function GoogleCallback() {
  const params = useSearchParams();
  const code = params.get("code") || "";
  const state = params.get("state") || "";
  const cancelled = params.get("error") === "access_denied";
  const [result, setResult] = useState<Result>({ status: "pending" });

  useEffect(() => {
    if (!code) {
      return;
    }

    let active = true;

    void completeSignIn(code, state).then((next) => {
      if (active) {
        setResult(next);
      }
    });

    return () => {
      active = false;
    };
  }, [code, state]);

  const current: Result = code
    ? result
    : {
        status: "failed",
        message: cancelled ? "Google sign-in was cancelled." : "This sign-in link is incomplete. Please try again.",
      };

  if (current.status === "pending") {
    return (
      <div className="auth-panel" role="status">
        <h1 className={`auth-title ${cormorant.className}`}>Signing you in</h1>
        <p className="auth-lead">This only takes a moment.</p>
      </div>
    );
  }

  return (
    <div className="auth-panel" role="alert">
      <h1 className={`auth-title ${cormorant.className}`}>Couldn&apos;t sign you in</h1>
      <p className="auth-lead">{current.message}</p>
      <div className="auth-form auth-form--solo">
        <Link href="/login" className="auth-submit">
          <span>Back to Log In</span>
          <ArrowIcon />
        </Link>
      </div>
    </div>
  );
}
