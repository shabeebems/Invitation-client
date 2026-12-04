"use client";

import { useRef, type ReactNode } from "react";
import LayoutPicker, { normalizeLayoutId } from "@/components/templates/shared/LayoutPicker";
import { AureliaScene, Reveal } from "@/components/templates/aurelia/AureliaDecor";
import {
  AURELIA_LOCATION_LAYOUTS,
  type AureliaLocationLayout,
} from "@/components/templates/aurelia/aurelia-layouts";

const CORNERS = ["tl", "tr", "bl", "br"] as const;

function toHref(url: string) {
  const trimmed = url.trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

/** Builds an embeddable map from a Maps link; short share links fall back to the venue text. */
function mapsEmbed(url: string, fallbackQuery: string) {
  const pair = url.match(/(-?\d{1,3}\.\d{3,}),\s*(-?\d{1,3}\.\d{3,})/);
  if (pair) {
    return `https://maps.google.com/maps?q=${pair[1]},${pair[2]}&z=14&output=embed`;
  }
  let query = "";
  if (url) {
    try {
      const parsed = new URL(toHref(url));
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
  return query ? `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=14&output=embed` : "";
}

function PinGlyph() {
  return (
    <svg className="au-lc-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
      <path d="M12 21s-7-7.2-7-12a7 7 0 1114 0c0 4.8-7 12-7 12z" strokeLinejoin="round" strokeWidth="1.35" />
      <circle cx="12" cy="9.2" r="2.4" strokeWidth="1.35" />
    </svg>
  );
}

function ArrowGlyph() {
  return (
    <svg className="au-lc-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4" />
    </svg>
  );
}

function LinkGlyph() {
  return (
    <svg className="au-lc-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
      <path d="M10 14a4.5 4.5 0 006.4 0l3-3a4.5 4.5 0 00-6.4-6.4l-1.2 1.2" strokeLinecap="round" strokeWidth="1.4" />
      <path d="M14 10a4.5 4.5 0 00-6.4 0l-3 3a4.5 4.5 0 006.4 6.4l1.2-1.2" strokeLinecap="round" strokeWidth="1.4" />
    </svg>
  );
}

function SparkleGlyph() {
  return (
    <svg className="au-lc-spark" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 1.5 13.7 10.3 22.5 12 13.7 13.7 12 22.5 10.3 13.7 1.5 12 10.3 10.3Z" />
    </svg>
  );
}

export default function AureliaLocation({
  editing,
  layout,
  venueImageUrl,
  mapsUrl,
  mapQuery = "",
  field,
  onChangeImage,
  onLayoutChange,
}: {
  editing: boolean;
  layout?: string;
  venueImageUrl: string;
  mapsUrl: string;
  mapQuery?: string;
  field: (key: string, className?: string, multiline?: boolean) => ReactNode;
  onChangeImage: (file: File) => void;
  onLayoutChange?: (layout: AureliaLocationLayout) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const activeLayout = normalizeLayoutId(layout, AURELIA_LOCATION_LAYOUTS, "framed-map");
  const href = toHref(mapsUrl);
  const embed = activeLayout === "framed-map" ? mapsEmbed(mapsUrl, mapQuery) : "";

  function pickImage() {
    if (editing) fileRef.current?.click();
  }

  function renderButton(className = "") {
    const classes = `au-lc-btn ${className}`.trim();
    if (editing) {
      return (
        <span className={classes}>
          {field("getDirectionsLabel", "au-lc-btn-label")}
          <ArrowGlyph />
        </span>
      );
    }
    return (
      <a
        className={classes}
        href={href || "#"}
        target={href ? "_blank" : undefined}
        rel={href ? "noopener noreferrer" : undefined}
      >
        {field("getDirectionsLabel", "au-lc-btn-label")}
        <ArrowGlyph />
      </a>
    );
  }

  function renderLinkEditor() {
    if (!editing) return null;
    return (
      <div className="au-lc-url">
        <span className="au-lc-url-head">
          <LinkGlyph />
          Google Maps link
        </span>
        <span className="au-lc-url-value">{field("mapsUrl", "au-lc-url-field")}</span>
        <span className="au-lc-url-hint">
          Paste the share link from Google Maps. The directions button and map use this link.
        </span>
      </div>
    );
  }

  function renderOrnament() {
    return (
      <div className="au-lc-orn" aria-hidden="true">
        <i />
        <SparkleGlyph />
        <i />
      </div>
    );
  }

  const corners = CORNERS.map((corner) => (
    <span key={corner} className={`au-lc-corner is-${corner}`} aria-hidden="true" />
  ));

  return (
    <section className="au-sec au-location" id="location" data-layout={activeLayout} aria-label="Venue">
      {editing && onLayoutChange ? (
        <LayoutPicker
          options={AURELIA_LOCATION_LAYOUTS}
          value={activeLayout}
          onChange={onLayoutChange}
          section="Venue"
          className="au-layout-picker"
        />
      ) : null}

      {activeLayout === "venue-card" ? (
        <div className="au-lc au-vc">
          <Reveal className="au-vc-head">
            <p className="au-eyebrow au-lc-eyebrow is-lined">
              {field("locationEyebrow", "au-eyebrow")}
            </p>
            <h2 className="au-lc-title">{field("venueName", "au-lc-title-text")}</h2>
            {renderOrnament()}
          </Reveal>

          <Reveal className="au-vc-stage">
            <Reveal className="au-vc-media">
              <div
                className={`au-vc-arch${editing ? " is-editable" : ""}`}
                role={editing ? "button" : undefined}
                tabIndex={editing ? 0 : undefined}
                aria-label={editing ? "Change venue photo" : undefined}
                onClick={pickImage}
                onKeyDown={(e) => {
                  if (editing && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    pickImage();
                  }
                }}
              >
                {venueImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={venueImageUrl} alt="" loading="lazy" />
                ) : (
                  <AureliaScene id="v" />
                )}
                {editing ? <span className="au-lc-photo-hint">Change venue photo</span> : null}
              </div>
            </Reveal>

            <Reveal className="au-vc-card" delay="0.12s">
              {corners}
              <p className="au-lc-kicker">{field("locationTitle", "au-lc-kicker-text")}</p>
              <p className="au-lc-city">
                <PinGlyph />
                <span>{field("venueCity", "au-lc-city-text")}</span>
              </p>
              <span className="au-vc-rule" aria-hidden="true" />
              <p className="au-lc-addr">{field("addressFull", "au-lc-addr-text", true)}</p>
              {renderButton("is-solid")}
              {renderLinkEditor()}
            </Reveal>
          </Reveal>
        </div>
      ) : activeLayout === "panorama-banner" ? (
        <div className="au-lc au-pb">
          <Reveal className="au-pb-media">
            <div
              className={`au-pb-banner${editing ? " is-editable" : ""}`}
              role={editing ? "button" : undefined}
              tabIndex={editing ? 0 : undefined}
              aria-label={editing ? "Change venue photo" : undefined}
              onClick={pickImage}
              onKeyDown={(e) => {
                if (editing && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  pickImage();
                }
              }}
            >
              {venueImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={venueImageUrl} alt="" loading="lazy" />
              ) : (
                <AureliaScene id="p" />
              )}
              {editing ? <span className="au-lc-photo-hint">Change venue photo</span> : null}
            </div>
          </Reveal>

          <Reveal className="au-pb-card" delay="0.12s">
            {corners}
            <p className="au-eyebrow au-lc-eyebrow is-lined">
              {field("locationEyebrow", "au-eyebrow")}
            </p>
            <h2 className="au-lc-title">{field("venueName", "au-lc-title-text")}</h2>
            {renderOrnament()}
            <p className="au-lc-city au-pb-city">
              <PinGlyph />
              <span>{field("venueCity", "au-lc-city-text")}</span>
            </p>
            <p className="au-lc-addr">{field("addressFull", "au-lc-addr-text", true)}</p>
            {renderButton("is-solid")}
            {renderLinkEditor()}
          </Reveal>
        </div>
      ) : activeLayout === "editorial-plaque" ? (
        <div className="au-lc au-ep">
          <Reveal className="au-ep-plaque">
            {corners}
            <span className="au-ep-medal" aria-hidden="true">
              <PinGlyph />
            </span>
            <p className="au-eyebrow au-lc-eyebrow is-lined">
              {field("locationEyebrow", "au-eyebrow")}
            </p>
            <h2 className="au-lc-title">{field("venueName", "au-lc-title-text")}</h2>
            <p className="au-lc-kicker">{field("locationTitle", "au-lc-kicker-text")}</p>
            {renderOrnament()}
            <div className="au-ep-cols">
              <div className="au-ep-col">
                <span className="au-ep-label">Destination</span>
                <p className="au-lc-city">{field("venueCity", "au-lc-city-text")}</p>
              </div>
              <span className="au-ep-sep" aria-hidden="true" />
              <div className="au-ep-col">
                <span className="au-ep-label">Address</span>
                <p className="au-lc-addr">{field("addressFull", "au-lc-addr-text", true)}</p>
              </div>
            </div>
            {renderButton()}
            {renderLinkEditor()}
          </Reveal>
        </div>
      ) : (
        <div className="au-lc au-fm">
          <Reveal className="au-fm-copy">
            <p className="au-eyebrow au-lc-eyebrow is-trail">
              {field("locationEyebrow", "au-eyebrow")}
              <span className="au-lc-trail" aria-hidden="true">
                <b />
              </span>
            </p>
            <h2 className="au-lc-title">{field("venueName", "au-lc-title-text")}</h2>
            <p className="au-lc-kicker">{field("locationTitle", "au-lc-kicker-text")}</p>
            <div className="au-fm-meta">
              <p className="au-lc-city">
                <PinGlyph />
                <span>{field("venueCity", "au-lc-city-text")}</span>
              </p>
              <p className="au-lc-addr">{field("addressFull", "au-lc-addr-text", true)}</p>
            </div>
            {renderButton()}
            {renderLinkEditor()}
          </Reveal>

          <Reveal className="au-fm-map-wrap" delay="0.12s">
            <div className="au-fm-frame">
              {corners}
              <div className="au-fm-screen">
                {embed ? (
                  <iframe
                    src={embed}
                    title="Venue map"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                ) : (
                  <AureliaScene id="m" />
                )}
              </div>
            </div>
          </Reveal>
        </div>
      )}

      {editing ? (
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onChangeImage(file);
            e.target.value = "";
          }}
        />
      ) : null}
    </section>
  );
}
