"use client";

import { useEffect, useRef, useState, type AnimationEvent } from "react";
import type { InvitationTemplate } from "@/lib/api";
import { buildInvitationShareMessage, isShareEnabled } from "@/lib/share-message";
import { useShareMessage } from "@/components/templates/shared/useShareMessage";
import "@/components/templates/shared/invitation-share.css";

export type InvitationShareTone =
  | "royal"
  | "velvet"
  | "house"
  | "botanical"
  | "ruby"
  | "aurelia"
  | "cream";

function WhatsAppIcon({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2a10 10 0 0 0-8.7 15l-1.2 4.3 4.4-1.2A10 10 0 1 0 12 2zm5.6 14.2c-.2.7-1.3 1.2-1.8 1.3-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-3.9-4.7-4.1-.2-.2-1.3-1.7-1.3-3.3 0-1.5.8-2.3 1.1-2.6.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5.2.6.7 2 .8 2.1.1.2.1.3 0 .5l-.3.5c-.1.2-.3.3-.4.5-.2.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.2 1.4 2.5 1.5.3.1.5.1.7-.1l.8-1c.2-.2.4-.2.6-.1.2.1 1.6.8 1.9.9.3.2.5.2.6.3.1.2.1 1-.1 1.7z"
      />
    </svg>
  );
}

/**
 * Fixed WhatsApp share control used by every invitation template.
 * Hidden when Sections → Corner Share button is turned off.
 * Toggle changes animate the button in and out so the corner control is easy to spot.
 */
export default function InvitationShareButton({
  draft,
  editing,
  onSave,
  tone,
  hide = false,
  iconOnly = false,
}: {
  draft: InvitationTemplate;
  editing: boolean;
  onSave: (message: string) => void;
  tone: InvitationShareTone;
  hide?: boolean;
  iconOnly?: boolean;
}) {
  const shareOn = isShareEnabled(draft.content);
  const wantVisible = !hide && shareOn;
  const share = useShareMessage({
    draft,
    builtMessage: buildInvitationShareMessage(draft.content),
    editing,
    onSave,
  });

  const [mounted, setMounted] = useState(wantVisible);
  const [motion, setMotion] = useState<"enter" | "leave" | null>(null);
  const ready = useRef(false);

  useEffect(() => {
    if (!ready.current) {
      ready.current = true;
      setMounted(wantVisible);
      return;
    }

    if (wantVisible) {
      setMounted(true);
      setMotion("enter");
      return;
    }

    setMotion("leave");
  }, [wantVisible]);

  function onMotionEnd(event: AnimationEvent<HTMLAnchorElement>) {
    if (event.target !== event.currentTarget) {
      return;
    }
    if (motion === "leave") {
      if (wantVisible) {
        setMotion("enter");
        return;
      }
      setMounted(false);
      setMotion(null);
      return;
    }
    if (motion === "enter") {
      setMotion(null);
    }
  }

  if (!mounted) {
    return null;
  }

  return (
    <>
      <a
        className={`invite-share-btn tone-${tone}${editing ? " is-editing" : ""}${
          iconOnly ? " is-icon" : ""
        }${motion === "enter" ? " is-enter" : ""}${motion === "leave" ? " is-leave" : ""}`}
        href={share.href}
        onClick={share.onClick}
        onAnimationEnd={onMotionEnd}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={share.label}
        aria-hidden={motion === "leave" ? true : undefined}
        tabIndex={motion === "leave" ? -1 : undefined}
      >
        <span className="invite-share-pulse" aria-hidden="true" />
        <WhatsAppIcon size={iconOnly ? 22 : 18} />
        {iconOnly ? null : <span className="invite-share-label">Share</span>}
      </a>
      {share.modal}
      {share.blockedNote}
    </>
  );
}
