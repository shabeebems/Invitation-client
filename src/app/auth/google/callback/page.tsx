import type { Metadata } from "next";
import { Suspense } from "react";
import AuthShell from "@/components/auth/AuthShell";
import GoogleCallback from "@/components/auth/GoogleCallback";

export const metadata: Metadata = {
  title: "Signing in — Save the Kath",
  robots: { index: false },
};

export default function GoogleCallbackPage() {
  return (
    <AuthShell>
      <Suspense>
        <GoogleCallback />
      </Suspense>
    </AuthShell>
  );
}
