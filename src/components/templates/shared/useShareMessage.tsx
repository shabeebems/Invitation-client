"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { imageUrl, isInvitationLive, type InvitationTemplate, type TemplateImage } from "@/lib/api";
import {
  invitationShareUrl,
  loadShareImage,
  resolveShareMessage,
  shareInvitationOnWhatsApp,
  whatsappShareHref,
  withInvitationLink,
} from "@/lib/share-message";
import ShareMessageModal from "./ShareMessageModal";

/** Main photo attached to the share: the hero, else the first useful photo. */
function shareImageUrl(images: TemplateImage[] | undefined) {
  for (const slot of ["hero", "heroAlt", "couple", "envelope", "countdown"]) {
    const url = imageUrl(images, slot);
    if (url) {
      return url;
    }
  }
  return "";
}

/**
 * WhatsApp share for an invitation: guests open WhatsApp with the message and link,
 * while the owner gets an editor for the message.
 * Draft / unpaid invitations never emit a guest link (preview URLs are not shared).
 */
export function useShareMessage({
  draft,
  builtMessage,
  editing,
  onSave,
}: {
  draft: InvitationTemplate;
  builtMessage: string;
  editing: boolean;
  onSave: (message: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [blockedNote, setBlockedNote] = useState(false);
  // Defer origin-based URL until after mount so SSR HTML matches the first client paint.
  const [shareUrl, setShareUrl] = useState("");
  const message = resolveShareMessage(draft.content, builtMessage);
  const live = isInvitationLive(draft);

  useEffect(() => {
    setShareUrl(invitationShareUrl(draft));
  }, [draft.slug, draft.source, draft.paymentStatus, draft.isPublished]);

  const photoUrl = shareImageUrl(draft.images);
  const imageFile = useRef<File | null>(null);

  useEffect(() => {
    let cancelled = false;
    imageFile.current = null;
    if (!live || editing || !photoUrl) {
      return;
    }
    void loadShareImage(photoUrl).then((file) => {
      if (!cancelled) {
        imageFile.current = file;
      }
    });
    return () => {
      cancelled = true;
    };
  }, [live, editing, photoUrl]);

  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();

    if (editing) {
      setOpen(true);
      return;
    }

    const url = shareUrl || invitationShareUrl(draft);
    if (!url) {
      setBlockedNote(true);
      window.setTimeout(() => setBlockedNote(false), 2800);
      return;
    }

    // The photo is prefetched so navigator.share still runs inside the tap gesture.
    void shareInvitationOnWhatsApp(withInvitationLink(message, url), imageFile.current);
  }

  const modal = open ? (
    <ShareMessageModal
      message={message}
      defaultMessage={builtMessage}
      onSave={onSave}
      onClose={() => setOpen(false)}
    />
  ) : null;

  return {
    href: shareUrl ? whatsappShareHref(withInvitationLink(message, shareUrl)) : "#",
    onClick,
    label: editing
      ? "Edit WhatsApp message"
      : live
        ? "Share invitation on WhatsApp"
        : "Publish to share on WhatsApp",
    modal,
    blockedNote: blockedNote ? (
      <p
        role="status"
        className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-[10070] max-w-[min(22rem,calc(100vw-2rem))] -translate-x-1/2 rounded-full bg-[#183C2C] px-4 py-2 text-center text-[11px] font-medium text-[#F1EFE8] shadow-lg"
      >
        Publish your invitation first to get a guest link.
      </p>
    ) : null,
  };
}
