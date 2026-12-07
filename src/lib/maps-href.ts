/** Normalize a pasted Maps / web URL into an absolute http(s) href. */
export function toMapsHref(url?: string | null): string {
  const trimmed = (url || "").trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

/** Prefer mapsUrl, then legacy googleMapsUrl. */
export function resolveMapsUrl(
  content: { mapsUrl?: string; googleMapsUrl?: string } | null | undefined
): string {
  const mapsUrl = typeof content?.mapsUrl === "string" ? content.mapsUrl.trim() : "";
  const googleMapsUrl =
    typeof content?.googleMapsUrl === "string" ? content.googleMapsUrl.trim() : "";
  return mapsUrl || googleMapsUrl || "";
}

/**
 * Open a maps link in a new tab. Use on directions buttons so nested
 * contentEditable labels cannot swallow navigation while editing.
 */
export function openMapsHref(
  url?: string | null,
  event?: { preventDefault(): void }
): boolean {
  const href = toMapsHref(url);
  if (!href) return false;
  event?.preventDefault();
  window.open(href, "_blank", "noopener,noreferrer");
  return true;
}

/** Embeddable Maps iframe src from a share link or fallback venue query. */
export function mapsEmbedSrc(url: string, fallbackQuery = "", zoom = 14): string {
  const pair = url.match(/(-?\d{1,3}\.\d{3,}),\s*(-?\d{1,3}\.\d{3,})/);
  if (pair) {
    return `https://maps.google.com/maps?q=${pair[1]},${pair[2]}&z=${zoom}&output=embed`;
  }

  let query = "";
  if (url) {
    try {
      const parsed = new URL(toMapsHref(url));
      query = parsed.searchParams.get("q") || parsed.searchParams.get("query") || "";
      if (!query) {
        const place = parsed.pathname.match(/\/place\/([^/]+)/);
        if (place) query = decodeURIComponent(place[1].replace(/\+/g, " "));
      }
    } catch {
      query = "";
    }
  }

  query = query || fallbackQuery;
  return query ? `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=${zoom}&output=embed` : "";
}
