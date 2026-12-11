"use client";

import Link from "next/link";
import { homeFor } from "@/lib/session";
import { useSessionUser } from "@/lib/use-session-user";

export default function LandingHeroCtas() {
  const { user, checked } = useSessionUser();
  const showInvitations = checked && Boolean(user);

  return (
    <div className="ld-ctas">
      <a href="#templates" className="ld-cta">
        Explore Templates
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </a>
      {showInvitations && user ? (
        <Link href={homeFor(user)} className="ld-cta ld-cta--secondary">
          {user.role === "admin" ? "Dashboard" : "My Invitations"}
        </Link>
      ) : null}
    </div>
  );
}
