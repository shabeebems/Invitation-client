import Link from "next/link";
import { BRAND_NAME } from "@/lib/brand";
import "./guest-powered-by.css";

/** Small credit under live guest invitations only — not preview or edit. */
export default function GuestPoweredBy() {
  return (
    <p className="guest-powered">
      <Link href="/" className="guest-powered-link">
        Powered by {BRAND_NAME}
      </Link>
    </p>
  );
}
