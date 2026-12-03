"use client";

import { useMemo, useState, type ReactNode } from "react";
import LayoutPicker, {
  LOCATION_LAYOUTS,
  normalizeLayoutId,
  type LocationLayout,
} from "@/components/templates/royal/LayoutPicker";
export type { LocationLayout };

/** The single venue of the Royal Reception location section, with its one map link. */
export type Venue = {
  label: string;
  title: string;
  address: string;
  mapsUrl: string;
};

function mapsEmbed(url: string, fallbackQuery: string) {
  const source = (url || fallbackQuery || "").trim();
  const pair = source.match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
  if (pair) {
    return `https://maps.google.com/maps?q=${pair[1]},${pair[2]}&z=16&output=embed`;
  }

  let query = fallbackQuery;
  try {
    if (/^https?:\/\//i.test(source)) {
      const parsed = new URL(source);
      query =
        parsed.searchParams.get("query") ||
        parsed.searchParams.get("q") ||
        parsed.searchParams.get("daddr") ||
        parsed.searchParams.get("destination") ||
        fallbackQuery;
    } else if (source) {
      query = source;
    }
  } catch {
    query = fallbackQuery || source;
  }

  return `https://maps.google.com/maps?q=${encodeURIComponent(query || "Kozhikode")}&z=16&output=embed`;
}

function googleDirectionsUrl(venue: Venue) {
  if (venue.mapsUrl) return venue.mapsUrl;
  const query = encodeURIComponent([venue.title, venue.address].filter(Boolean).join(", "));
  return `https://www.google.com/maps/dir/?api=1&destination=${query}`;
}

function shareTextFor(venue: Venue) {
  const link = venue.mapsUrl || googleDirectionsUrl(venue);
  return [`📍 ${venue.label || "Venue"}`, venue.title, venue.address, link].filter(Boolean).join("\n");
}

function MapFrame({ title, src }: { title: string; src: string }) {
  return (
    <div className="rr-location-map">
      <iframe title={`${title || "Venue"} map`} src={src} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      <div className="rr-location-map-frame" aria-hidden="true" />
    </div>
  );
}

function ActionButtons({
  venue,
  editing,
  copied,
  onCopy,
}: {
  venue: Venue;
  editing: boolean;
  copied: "link" | "address" | null;
  onCopy: (kind: "link" | "address", value: string) => void;
}) {
  const waShare = `https://wa.me/?text=${encodeURIComponent(shareTextFor(venue))}`;

  return (
    <div className="rr-location-actions">
      {editing ? (
        <span className="rr-location-btn is-primary font-caps">Get directions</span>
      ) : (
        <a
          className="rr-location-btn is-primary font-caps"
          href={googleDirectionsUrl(venue)}
          target="_blank"
          rel="noopener noreferrer"
        >
          Get directions
        </a>
      )}

      <button
        type="button"
        className="rr-location-btn font-caps"
        onClick={() => onCopy("address", [venue.title, venue.address].filter(Boolean).join(" — "))}
      >
        {copied === "address" ? "Address copied" : "Copy address"}
      </button>

      <button
        type="button"
        className="rr-location-btn font-caps"
        onClick={() => onCopy("link", venue.mapsUrl || googleDirectionsUrl(venue))}
      >
        {copied === "link" ? "Link copied" : "Copy map link"}
      </button>

      {editing ? (
        <span className="rr-location-btn font-caps">Share location</span>
      ) : (
        <a className="rr-location-btn font-caps" href={waShare} target="_blank" rel="noopener noreferrer">
          Share location
        </a>
      )}
    </div>
  );
}

/** One venue with one map link. The venue fields come from the template's venue content. */
export default function RoyalLocation({
  venue,
  editing,
  layout,
  field,
  onLayoutChange,
}: {
  venue: Venue;
  editing: boolean;
  layout?: string;
  field: (key: string, className?: string, multiline?: boolean) => ReactNode;
  onLayoutChange?: (layout: LocationLayout) => void;
}) {
  const [copied, setCopied] = useState<"link" | "address" | null>(null);
  const activeLayout = normalizeLayoutId(layout, LOCATION_LAYOUTS, "split", {
    stacked: "palace",
    mapfirst: "palace",
  });

  const embedSrc = useMemo(
    () => mapsEmbed(venue.mapsUrl || "", [venue.title, venue.address].filter(Boolean).join(", ")),
    [venue]
  );

  async function copyValue(kind: "link" | "address", value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
      window.setTimeout(() => setCopied(null), 2000);
    } catch {
      setCopied(null);
    }
  }

  function renderEditFields() {
    if (!editing) return null;
    return (
      <div className="rr-location-edit-links">
        <p className="font-caps">Google Maps URL</p>
        {field("mapsUrl", "rr-location-url", true)}
      </div>
    );
  }

  function renderInfo(showKicker = true) {
    return (
      <div className="rr-location-info">
        {showKicker ? (
          <p className="rr-location-kicker font-caps">{field("destinationLabel", "rr-location-kicker font-caps")}</p>
        ) : null}

        {editing ? (
          <div className="rr-location-title font-invite-serif">{field("venueName", "", false)}</div>
        ) : (
          <h3 className="rr-location-title font-invite-serif">{venue.title}</h3>
        )}

        {editing ? (
          <div className="rr-location-address font-invite-serif">
            {field("venueHall", "", true)}
            {field("venueCity", "", true)}
          </div>
        ) : (
          <p className="rr-location-address font-invite-serif">{venue.address}</p>
        )}

        {renderEditFields()}
        <ActionButtons venue={venue} editing={editing} copied={copied} onCopy={copyValue} />
      </div>
    );
  }

  return (
    <section
      id="location"
      className={`rr-section rr-location is-layout-${activeLayout}`}
      style={{ color: "#e7d3a4" }}
    >
      <div className="rr-section-inner rr-location-inner">
        <p className="rr-eyebrow font-caps" style={{ color: "#b9893e", WebkitTextFillColor: "#b9893e" }}>
          {field("locationEyebrow", "rr-eyebrow font-caps text-[#b9893e]")}
        </p>
        <h2 className="rr-script-title font-names" style={{ color: "#e7d3a4", WebkitTextFillColor: "#e7d3a4" }}>
          {field("locationTitle", "rr-script-title font-names text-[#e7d3a4]")}
        </h2>
        <p className="rr-section-intro font-invite-serif" style={{ color: "#f3e8cd", WebkitTextFillColor: "#f3e8cd" }}>
          {field("locationIntro", "rr-section-intro font-invite-serif text-[#f3e8cd]", true)}
        </p>

        {editing && onLayoutChange ? (
          <LayoutPicker
            options={LOCATION_LAYOUTS}
            value={activeLayout}
            onChange={onLayoutChange}
            section="Location"
          />
        ) : null}

        {activeLayout === "cards" ? (
          <div className="rr-location-cards">
            <article className="rr-location-card">
              <p className="rr-location-card-label font-caps">
                {editing ? field("venueLabel", "rr-location-tab-edit font-caps") : venue.label || "Venue"}
              </p>
              <MapFrame title={venue.title} src={embedSrc} />
              {renderInfo(false)}
            </article>
          </div>
        ) : null}

        {activeLayout === "palace" ? (
          <div className="rr-location-palace">
            <span className="rr-location-palace-corner is-tl" aria-hidden="true" />
            <span className="rr-location-palace-corner is-tr" aria-hidden="true" />
            <span className="rr-location-palace-corner is-bl" aria-hidden="true" />
            <span className="rr-location-palace-corner is-br" aria-hidden="true" />
            <div className="rr-location-palace-seal" aria-hidden="true">
              ❦
            </div>
            <div className="rr-location-palace-ornament" aria-hidden="true">
              <span />
              <em>✦</em>
              <span />
            </div>
            <div className="rr-location-palace-body">
              {renderInfo()}
              <div className="rr-location-palace-map">
                <MapFrame title={venue.title} src={embedSrc} />
              </div>
            </div>
          </div>
        ) : null}

        {activeLayout === "folio" ? (
          <div className="rr-location-folio">
            <div className="rr-location-folio-map">
              <span className="rr-location-folio-pin" aria-hidden="true">
                ✦
              </span>
              <MapFrame title={venue.title} src={embedSrc} />
            </div>
            <div className="rr-location-folio-sheet">
              <p className="rr-location-folio-mark font-caps">Wayfinding</p>
              {renderInfo(false)}
            </div>
          </div>
        ) : null}

        {activeLayout === "split" || activeLayout === "compact" ? (
          <div className={`rr-location-panel is-${activeLayout}`}>
            {renderInfo()}
            <MapFrame title={venue.title} src={embedSrc} />
          </div>
        ) : null}
      </div>
    </section>
  );
}
