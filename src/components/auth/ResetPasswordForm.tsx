"use client";

import { FormEvent, Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { API_URL } from "@/lib/api";
import { cormorant } from "@/lib/fonts";
import { markSignedOut } from "@/lib/session";
import AuthField from "./AuthField";
import { ArrowIcon, EyeIcon, LockIcon } from "./auth-icons";

function ResetForm() {
  const token = useSearchParams().get("token") || "";
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/reset-password`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        setError(data.message || "Could not reset password");
        return;
      }

      // Server cleared httpOnly cookies; drop the client role cookie too.
      markSignedOut();
      router.replace("/login");
    } catch {
      setError("Could not reset password. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="auth-panel">
      <h1 className={`auth-title ${cormorant.className}`}>Choose a new password</h1>
      <p className="auth-lead">Enter a new password for your account.</p>

      <div className="auth-form auth-form--solo">
        <AuthField
          label="New password"
          type={showPassword ? "text" : "password"}
          name="password"
          autoComplete="new-password"
          icon={<LockIcon />}
          value={password}
          placeholder="Create a password"
          error={error}
          onChange={setPassword}
          trailing={
            <button
              type="button"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="auth-eye"
            >
              <EyeIcon open={showPassword} />
            </button>
          }
        />

        <button type="submit" className="auth-submit" disabled={loading || !password.trim()}>
          <span>{loading ? "Updating…" : "Update password"}</span>
          {loading ? null : <ArrowIcon />}
        </button>
      </div>
    </form>
  );
}

export default function ResetPasswordForm() {
  return (
    <Suspense>
      <ResetForm />
    </Suspense>
  );
}
