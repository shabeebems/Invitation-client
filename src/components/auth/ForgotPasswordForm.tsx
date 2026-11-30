"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { API_URL } from "@/lib/api";
import { cormorant } from "@/lib/fonts";
import AuthField from "./AuthField";
import { ArrowIcon, MailIcon } from "./auth-icons";

function SentMailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <rect x="3.5" y="6" width="17" height="12" rx="2.2" />
      <path d="m4.4 7.4 7.6 5.4 7.6-5.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 13.5h6" strokeLinecap="round" />
      <path d="M9 16h4" strokeLinecap="round" />
    </svg>
  );
}

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (loading) return;

    const trimmed = email.trim();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });
      const data = (await response.json()) as { success?: boolean; message?: string };

      if (!response.ok || !data.success) {
        setError(data.message || "Could not send reset email");
        return;
      }

      setSentTo(trimmed);
    } catch {
      setError("Could not send reset email. Try again.");
    } finally {
      setLoading(false);
    }
  }

  if (sentTo) {
    return (
      <div className="auth-panel">
        <h1 className={`auth-title ${cormorant.className}`}>Forgot password</h1>
        <p className="auth-lead">Check your inbox for the next step.</p>

        <div className="auth-sent" role="status">
          <span className="auth-sent-badge" aria-hidden="true">
            <SentMailIcon />
          </span>
          <h2 className="auth-sent-title">Check your email</h2>
          <p className="auth-sent-copy">
            We&apos;ve sent a password reset link to <strong>{sentTo}</strong>
          </p>
        </div>

        <Link href="/login" className="auth-submit auth-submit--link">
          <span>Back to Log In</span>
          <ArrowIcon />
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="auth-panel">
      <h1 className={`auth-title ${cormorant.className}`}>Forgot password</h1>
      <p className="auth-lead">We will email a link to reset your password.</p>

      <div className="auth-form auth-form--solo">
        <AuthField
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          icon={<MailIcon />}
          value={email}
          placeholder="Enter your email"
          onChange={setEmail}
        />

        {error ? <p className="auth-error">{error}</p> : null}

        <button type="submit" className="auth-submit" disabled={loading || !email.trim()}>
          <span>{loading ? "Sending…" : "Send reset link"}</span>
          {loading ? null : <ArrowIcon />}
        </button>
      </div>

      <p className="auth-note">
        Remember it?{" "}
        <Link href="/login" className="auth-link">
          Log In
        </Link>
      </p>
    </form>
  );
}
