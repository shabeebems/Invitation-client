"use client";

import { useState, type ImgHTMLAttributes } from "react";
import { markInvitationImageBroken } from "@/components/templates/shared/hideBrokenImages";

/**
 * Optional invitation photo. On load failure it disappears (no broken-image icon).
 * Prefer this for new template code; InvitationView also hides any raw <img> failures.
 */
export default function SafeImg({
  onError,
  ...props
}: ImgHTMLAttributes<HTMLImageElement>) {
  const [failed, setFailed] = useState(false);
  if (failed || !props.src) return null;

  return (
    // Invitation photos are remote/user URLs; next/image is not required here.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      onError={(event) => {
        markInvitationImageBroken(event.currentTarget);
        setFailed(true);
        onError?.(event);
      }}
    />
  );
}
