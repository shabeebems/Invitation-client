"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Phase = "idle" | "breaking" | "opening" | "revealing" | "done";

function OrnamentRule() {
  return (
    <svg className="rr-open-ornament" viewBox="0 0 200 20" aria-hidden="true">
      <path
        d="M10 10 H78 M122 10 H190"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M88 10 C94 3, 106 3, 112 10 C106 17, 94 17, 88 10 Z"
        fill="currentColor"
        opacity="0.72"
      />
      <circle cx="100" cy="10" r="2.4" fill="currentColor" />
      <path
        d="M78 10 C83 5, 86 5, 88 10 C86 15, 83 15, 78 10 Z M122 10 C117 5, 114 5, 112 10 C114 15, 117 15, 122 10 Z"
        fill="currentColor"
        opacity="0.45"
      />
    </svg>
  );
}

function CornerFiligree({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <path
        d="M8 72 C10 48, 18 28, 36 16 C48 8, 62 6, 72 8"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M14 64 C18 46, 28 30, 44 22"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.4"
      />
      <path
        d="M36 16 C40 10, 48 8, 54 12 C48 16, 42 16, 36 16 Z"
        fill="currentColor"
        opacity="0.35"
      />
      <path
        d="M54 12 C60 8, 68 10, 70 16 C64 16, 58 14, 54 12 Z"
        fill="currentColor"
        opacity="0.28"
      />
      <circle cx="18" cy="58" r="1.5" fill="currentColor" opacity="0.45" />
      <circle cx="28" cy="36" r="1.2" fill="currentColor" opacity="0.35" />
    </svg>
  );
}

function CardFlourish() {
  return (
    <svg className="rr-card-flourish" viewBox="0 0 120 16" aria-hidden="true">
      <path d="M8 8 H46 M74 8 H112" stroke="currentColor" strokeWidth="1" opacity="0.5" />
      <path
        d="M52 8 C56 3, 64 3, 68 8 C64 13, 56 13, 52 8 Z"
        fill="currentColor"
        opacity="0.55"
      />
      <circle cx="60" cy="8" r="1.8" fill="currentColor" />
    </svg>
  );
}

function EnvelopeCorner({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path d="M4 24 V8 C4 5, 5 4, 8 4 H24" stroke="currentColor" strokeWidth="1.2" opacity="0.55" />
      <path d="M8 20 V10 C8 8, 9 8, 11 8 H20" stroke="currentColor" strokeWidth="0.9" opacity="0.35" />
      <circle cx="8" cy="8" r="1.3" fill="currentColor" opacity="0.45" />
    </svg>
  );
}

function PhotoFill({ src, className }: { src?: string; className: string }) {
  if (!src) return <span className={`${className} is-empty`} aria-hidden="true" />;
  return (
    <span className={className} aria-hidden="true">
      <img src={src} alt="" draggable={false} />
      <span className="rr-photo-veil" />
    </span>
  );
}

export default function RoyalReceptionOpening({
  groomName,
  brideName,
  groomInitial,
  brideInitial,
  bismillah,
  weekday,
  day,
  monthYear,
  tagline = "An invitation awaits",
  openHint = "Tap the seal to open",
  heroImageUrl,
  groomImageUrl,
  brideImageUrl,
  editable = false,
  onCoverChange,
  onOpenStart,
}: {
  groomName: string;
  brideName: string;
  groomInitial: string;
  brideInitial: string;
  bismillah?: ReactNode;
  weekday?: string;
  day?: string;
  monthYear?: string;
  tagline?: ReactNode;
  openHint?: string;
  heroImageUrl?: string;
  groomImageUrl?: string;
  brideImageUrl?: string;
  editable?: boolean;
  onCoverChange?: (covering: boolean) => void;
  onOpenStart?: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const timers = useRef<number[]>([]);
  const covering = phase !== "done";
  const dateLine = [weekday, day, monthYear].filter(Boolean).join(" · ");
  const groomPhoto = groomImageUrl || heroImageUrl;
  const bridePhoto = brideImageUrl || heroImageUrl;

  useEffect(() => {
    onCoverChange?.(covering);
  }, [covering, onCoverChange]);

  useEffect(() => {
    if (!covering) return;
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    const prevHtmlHeight = document.documentElement.style.height;
    const prevBodyHeight = document.body.style.height;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.documentElement.style.height = "100%";
    document.body.style.height = "100%";
    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
      document.documentElement.style.height = prevHtmlHeight;
      document.body.style.height = prevBodyHeight;
    };
  }, [covering]);

  useEffect(() => {
    return () => {
      timers.current.forEach((id) => window.clearTimeout(id));
      timers.current = [];
    };
  }, []);

  function clearTimers() {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  }

  function finish() {
    setPhase("done");
  }

  function beginOpen() {
    if (phase !== "idle") return;
    onOpenStart?.();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    clearTimers();
    setPhase("breaking");
    timers.current.push(
      window.setTimeout(() => setPhase("opening"), 520),
      window.setTimeout(() => setPhase("revealing"), 1680),
      window.setTimeout(() => finish(), 2480)
    );
  }

  function replay() {
    clearTimers();
    setPhase("idle");
  }

  useEffect(() => {
    if (!covering) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" && phase === "idle") beginOpen();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  if (phase === "done") {
    if (!editable) return null;
    return (
      <button type="button" className="rr-replay-btn" onClick={replay} aria-label="Replay invitation opening">
        Replay opening
      </button>
    );
  }

  const isBreaking = phase === "breaking" || phase === "opening" || phase === "revealing";
  const isOpening = phase === "opening" || phase === "revealing";
  const isRevealing = phase === "revealing";

  return (
    <div
      className={`rr-opening${isRevealing ? " is-revealing" : ""}${isOpening ? " is-opening" : ""}${
        isBreaking ? " is-breaking" : ""
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Open invitation"
    >
      <div className="rr-opening-glow" aria-hidden="true" />
      <div className="rr-opening-vignette" aria-hidden="true" />

      <div className="rr-opening-motes" aria-hidden="true">
        {Array.from({ length: 16 }, (_, index) => (
          <span
            key={index}
            className="rr-opening-mote"
            style={{
              left: `${(index * 6.3 + 3) % 100}%`,
              animationDuration: `${10 + (index % 5) * 1.7}s`,
              animationDelay: `-${(index % 8) * 1.2}s`,
            }}
          />
        ))}
      </div>

      <CornerFiligree className="rr-open-filigree is-tl" />
      <CornerFiligree className="rr-open-filigree is-tr" />
      <CornerFiligree className="rr-open-filigree is-bl" />
      <CornerFiligree className="rr-open-filigree is-br" />

      <div className="rr-opening-copy">
        <p
          className="rr-opening-bismillah font-arabic"
          onClick={(event) => {
            if (editable) event.stopPropagation();
          }}
        >
          {bismillah}
        </p>
        <OrnamentRule />
        <p
          className="rr-opening-tagline font-caps"
          onClick={(event) => {
            if (editable) event.stopPropagation();
          }}
        >
          {tagline}
        </p>
      </div>

      <div className="rr-stage">
        <span className="rr-stage-glow" aria-hidden="true" />

        <div className="rr-envelope" aria-hidden={isOpening}>
          <div className="rr-envelope-pocket">
            <PhotoFill src={heroImageUrl} className="rr-envelope-photo" />
            <span className="rr-envelope-pattern" aria-hidden="true" />
            <span className="rr-envelope-sheen" />
            <span className="rr-envelope-liner" />
            <EnvelopeCorner className="rr-envelope-corner is-tl" />
            <EnvelopeCorner className="rr-envelope-corner is-tr" />
            <EnvelopeCorner className="rr-envelope-corner is-bl" />
            <EnvelopeCorner className="rr-envelope-corner is-br" />
          </div>

          <div className="rr-envelope-flap">
            <PhotoFill src={heroImageUrl} className="rr-envelope-flap-photo" />
            <span className="rr-envelope-flap-pattern" aria-hidden="true" />
            <span className="rr-envelope-flap-edge" />
            <span className="rr-envelope-flap-sheen" />
          </div>
          <div className="rr-envelope-border" />

          <div className="rr-photo-medallions" aria-hidden="true">
            <PhotoFill src={groomPhoto} className="rr-photo-medal" />
            <PhotoFill src={bridePhoto} className="rr-photo-medal" />
          </div>

          <article className="rr-card">
            <div className="rr-card-inner">
              <PhotoFill src={heroImageUrl} className="rr-card-photo" />
              <span className="rr-card-frame" aria-hidden="true" />
              <div className="rr-card-portraits" aria-hidden="true">
                <PhotoFill src={groomPhoto} className="rr-card-portrait" />
                <PhotoFill src={bridePhoto} className="rr-card-portrait" />
              </div>
              <p className="rr-card-mono font-caps">
                {groomInitial}
                <span>&</span>
                {brideInitial}
              </p>
              <h2 className="rr-card-names font-names">
                {groomName}
                <span className="font-invite-serif"> & </span>
                {brideName}
              </h2>
              <CardFlourish />
              {dateLine ? <p className="rr-card-date font-caps">{dateLine}</p> : null}
              <p className="rr-card-note font-invite-serif">With joy, we invite you</p>
            </div>
          </article>

          <button
            type="button"
            className="rr-wax"
            onClick={beginOpen}
            aria-label="Break wax seal and open invitation"
            disabled={phase !== "idle"}
          >
            <span className="rr-wax-rim" aria-hidden="true" />
            <span className="rr-wax-face" aria-hidden="true">
              <span className="rr-wax-ring" />
              <span className="rr-wax-ring is-inner" />
              <span className="rr-wax-mark">✦</span>
              <span className="rr-wax-crest">
                {groomInitial}
                <i>&</i>
                {brideInitial}
              </span>
              <span className="rr-wax-mark is-bot">✦</span>
            </span>
            <span className="rr-wax-tail is-left" aria-hidden="true" />
            <span className="rr-wax-tail is-right" aria-hidden="true" />
            <span className="rr-wax-crack" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="rr-opening-actions">
        <button
          type="button"
          className="rr-opening-hint font-caps"
          onClick={beginOpen}
          disabled={phase !== "idle"}
        >
          <span aria-hidden="true">→</span> {phase === "idle" ? openHint : "Opening…"}
        </button>
      </div>
    </div>
  );
}
