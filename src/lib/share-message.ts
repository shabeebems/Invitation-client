import {
  invitationLiveHref,
  isInvitationLive,
  type InvitationTemplate,
  type TemplateContent,
} from "@/lib/api";

function clean(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function siteOrigin() {
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  return (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
}

/**
 * Guest-facing share URL — only for paid/live works.
 * Never returns a template preview URL (that looked like a guest link before publish).
 * Origin comes from the browser when available, otherwise NEXT_PUBLIC_SITE_URL (SSR-safe).
 */
export function invitationShareUrl(
  invitation: Pick<InvitationTemplate, "slug" | "source" | "paymentStatus" | "isPublished">
) {
  if (!invitation.slug || !isInvitationLive(invitation)) {
    return "";
  }

  const origin = siteOrigin();
  if (!origin) {
    return "";
  }

  return `${origin}${invitationLiveHref(invitation)}`;
}

function dateLine(content: TemplateContent) {
  const date = [clean(content.weekday), [clean(content.day), clean(content.monthYear)].filter(Boolean).join(" ")]
    .filter(Boolean)
    .join(", ");
  const time = clean(content.time).replace(/^at\s+/i, "");

  return [date, time].filter(Boolean).join(" · ");
}

function weddingVenueLine(content: TemplateContent) {
  const place = [clean(content.venueName), clean(content.venueHall)].filter(Boolean).join(" — ");
  const line = [place, clean(content.venueCity)].filter(Boolean).join(", ");

  if (line) {
    return line;
  }

  return clean(content.addressFull);
}

const SHARE_CLOSING = "We would be honored to have you with us.";

function buildWeddingShareMessage(content: TemplateContent) {
  const parts: string[] = [];
  const bismillah = clean(content.bismillah);
  const couple = [clean(content.groomName), clean(content.brideName)].filter(Boolean).join(" & ");
  const families = [clean(content.hostNames), clean(content.brideParents)].filter(Boolean);

  if (bismillah) {
    parts.push(bismillah);
  }

  const intro = [`You're invited to the wedding${couple ? ` of *${couple}*` : ""}`];
  if (families.length === 1) {
    intro.push(`Hosted by the family of ${families[0]}`);
  } else if (families.length === 2) {
    intro.push(`Hosted by the families of ${families[0]} and ${families[1]}`);
  }

  const when = dateLine(content);
  if (when) {
    intro.push(`🗓 ${when}`);
  }

  const where = weddingVenueLine(content);
  if (where) {
    intro.push(`📍 ${where}`);
  }

  parts.push(intro.join("\n"));
  parts.push(SHARE_CLOSING);
  return parts.join("\n\n");
}

function buildHouseShareMessage(content: TemplateContent) {
  const parts: string[] = [];
  const bismillah = clean(content.bismillah);
  const houseName = clean(content.houseName);
  const hostNames = clean(content.hostNames);
  const familyLine = clean(content.familyLine);

  if (bismillah) {
    parts.push(bismillah);
  }

  const titleLines: string[] = [];
  if (houseName) {
    titleLines.push(`🏡 *${houseName}*`);
  }
  if (hostNames) {
    titleLines.push(`Warm Welcome to the New Home of\n*${hostNames}*${familyLine ? `\n_${familyLine}_` : ""}`);
  }
  if (titleLines.length > 0) {
    parts.push(titleLines.join("\n\n"));
  }

  const when = dateLine(content);
  if (when) {
    parts.push(`🗓 *Event Date & Time:*\n*${when}*`);
  }

  const address =
    clean(content.addressFull) || [clean(content.venueName), clean(content.venueCity)].filter(Boolean).join(", ");
  if (address) {
    parts.push(`📍 *Address:*\n${address}`);
  }

  parts.push(SHARE_CLOSING);
  return parts.join("\n\n");
}

/** One shared WhatsApp body for every template (wedding or housewarming). */
export function buildInvitationShareMessage(content: TemplateContent) {
  if (clean(content.houseName)) {
    return buildHouseShareMessage(content);
  }
  return buildWeddingShareMessage(content);
}

/** The owner's edited message when set, otherwise the message built from the invitation details. */
export function resolveShareMessage(content: TemplateContent, builtMessage: string) {
  return clean(content.shareMessage) || builtMessage;
}

/** Corner Share button is on by default; only explicit off values hide it. */
export function isShareEnabled(content: TemplateContent | undefined) {
  const raw = clean(content?.shareEnabled).toLowerCase();
  return raw !== "false" && raw !== "0" && raw !== "off" && raw !== "no";
}

export function withInvitationLink(message: string, url: string) {
  return url ? `${message}\n\n🔗 View invitation:\n${url}` : message;
}

export function whatsappShareHref(message: string) {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function openWhatsAppShare(message: string) {
  window.open(whatsappShareHref(message), "_blank", "noopener,noreferrer");
}

/** Phones/tablets only — desktop browsers keep the plain WhatsApp link. */
function canShareFilesNatively() {
  if (typeof navigator === "undefined" || typeof navigator.canShare !== "function") {
    return false;
  }
  return typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
}

/** Download the invitation photo as a File so it can be attached to a native share. */
export async function loadShareImage(url: string): Promise<File | null> {
  if (!url || !canShareFilesNatively()) {
    return null;
  }

  try {
    const response = await fetch(url, { mode: "cors" });
    if (!response.ok) {
      return null;
    }
    const blob = await response.blob();
    const type = blob.type || "image/jpeg";
    const extension = type.split("/")[1]?.split("+")[0] || "jpg";
    const file = new File([blob], `invitation.${extension}`, { type });
    return navigator.canShare({ files: [file] }) ? file : null;
  } catch {
    return null;
  }
}

/**
 * Share the invitation photo together with the message. Opens the phone's share sheet
 * (pick WhatsApp) with the image attached and the text as its caption.
 * Falls back to the plain WhatsApp text link when files cannot be shared.
 */
export async function shareInvitationOnWhatsApp(message: string, image: File | null) {
  if (image) {
    try {
      await navigator.share({ files: [image], text: message });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
    }
  }
  openWhatsAppShare(message);
}
