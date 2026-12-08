"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { CornerVine, HouseIcon } from "@/components/templates/house/HouseIcons";

type Phase = "idle" | "opening" | "revealing" | "done";

const OPEN_MS = 2600;
const REVEAL_MS = 950;

function OrnamentRule() {
  return (
    <svg className="hw-open-ornament" viewBox="0 0 180 18" aria-hidden="true">
      <path
        d="M8 9 H68 M112 9 H172"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M78 9 C84 3, 96 3, 102 9 C96 15, 84 15, 78 9 Z"
        fill="currentColor"
        opacity="0.7"
      />
      <circle cx="90" cy="9" r="2.2" fill="currentColor" />
      <path
        d="M68 9 C72 5, 74 5, 76 9 C74 13, 72 13, 68 9 Z M112 9 C108 5, 106 5, 104 9 C106 13, 108 13, 112 9 Z"
        fill="currentColor"
        opacity="0.45"
      />
    </svg>
  );
}

function CrestSprig({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      className={`hw-door-crest-sprig${flip ? " is-flip" : ""}`}
      viewBox="0 0 48 36"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 28 C14 26, 22 18, 28 8"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M18 22 C24 20, 30 16, 36 10"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.7"
      />
      <ellipse cx="30" cy="10" rx="5.5" ry="2.6" transform="rotate(-38 30 10)" fill="currentColor" opacity="0.55" />
      <ellipse cx="22" cy="16" rx="4.5" ry="2.1" transform="rotate(-28 22 16)" fill="currentColor" opacity="0.4" />
      <ellipse cx="36" cy="14" rx="3.8" ry="1.8" transform="rotate(-48 36 14)" fill="currentColor" opacity="0.35" />
      <circle cx="40" cy="8" r="1.4" fill="currentColor" opacity="0.5" />
    </svg>
  );
}

function FrameClimb({ side }: { side: "left" | "right" }) {
  return (
    <svg
      className={`hw-door-climb is-${side}`}
      viewBox="0 0 40 220"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M22 214 C18 180, 28 150, 16 120 C8 98, 24 78, 18 52 C14 34, 22 18, 20 4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.55"
      />
      {[28, 56, 88, 122, 156, 188].map((y, i) => (
        <g key={y} opacity={0.42 - (i % 3) * 0.05}>
          <ellipse
            cx={i % 2 ? 12 : 28}
            cy={y}
            rx="6"
            ry="2.8"
            transform={`rotate(${i % 2 ? 35 : -35} ${i % 2 ? 12 : 28} ${y})`}
            fill="currentColor"
          />
        </g>
      ))}
    </svg>
  );
}

function PanelMotif() {
  return (
    <svg className="hw-door-motif" viewBox="0 0 40 40" aria-hidden="true">
      <path
        d="M20 6 L24 16 L34 20 L24 24 L20 34 L16 24 L6 20 L16 16 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        opacity="0.55"
      />
      <circle cx="20" cy="20" r="3.2" fill="currentColor" opacity="0.35" />
      <circle cx="20" cy="20" r="1.4" fill="currentColor" opacity="0.55" />
    </svg>
  );
}

function DoorLeaf({ side }: { side: "left" | "right" }) {
  return (
    <div className={`hw-door-leaf is-${side}`} aria-hidden="true">
      <span className="hw-door-leaf-face">
        <span className="hw-door-grain" />
        <span className="hw-door-panel">
          <span className="hw-door-panel-inner" />
        </span>
        <span className="hw-door-panel">
          <span className="hw-door-panel-inner">
            <PanelMotif />
          </span>
        </span>
        <span className="hw-door-panel">
          <span className="hw-door-panel-inner" />
        </span>
        <span className="hw-door-plate">
          <span className="hw-door-knob" />
        </span>
        <span className="hw-door-hinge is-1" />
        <span className="hw-door-hinge is-2" />
        <span className="hw-door-hinge is-3" />
      </span>
      <span className="hw-door-leaf-back" />
      <span className="hw-door-leaf-edge" />
    </div>
  );
}

export default function HouseOpening({
  bismillah,
  tagline,
  houseName,
  dateLine,
  skipLabel,
  onCoverChange,
  onOpenStart,
}: {
  bismillah: ReactNode;
  tagline: ReactNode;
  houseName?: string;
  dateLine?: string;
  skipLabel?: ReactNode;
  onCoverChange?: (covering: boolean) => void;
  onOpenStart?: () => void;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [openedDoors, setOpenedDoors] = useState(false);
  const timers = useRef<number[]>([]);
  const covering = phase !== "done";

  useEffect(() => {
    onCoverChange?.(covering);
  }, [covering, onCoverChange]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((id) => window.clearTimeout(id));
  }, []);

  function finish() {
    setPhase("done");
    window.scrollTo({ top: 0 });
  }

  function reveal() {
    setPhase("revealing");
    timers.current.push(window.setTimeout(finish, REVEAL_MS));
  }

  function beginOpen() {
    if (phase !== "idle") return;
    onOpenStart?.();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    setOpenedDoors(true);
    setPhase("opening");
    timers.current.push(window.setTimeout(reveal, OPEN_MS));
  }

  function skip() {
    if (phase === "done" || phase === "revealing") return;
    onOpenStart?.();
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    reveal();
  }

  useEffect(() => {
    if (!covering) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") skip();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  if (!covering) return null;

  return (
    <div
      className={`hw-open is-${phase}${openedDoors ? " is-ajar" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Housewarming invitation opening"
    >
      <div className="hw-open-motes" aria-hidden="true">
        {Array.from({ length: 14 }, (_, index) => (
          <span
            key={index}
            className="hw-open-mote"
            style={{
              left: `${(index * 7.1 + 4) % 100}%`,
              animationDuration: `${11 + (index % 5) * 1.5}s`,
              animationDelay: `-${(index % 8) * 1.3}s`,
            }}
          />
        ))}
      </div>

      <CornerVine className="hw-open-vine is-bl" />
      <CornerVine className="hw-open-vine is-br" flip />
      <CornerVine className="hw-open-vine is-tl" />
      <CornerVine className="hw-open-vine is-tr" flip />

      <div className="hw-open-stage">
        <div className="hw-open-head">
          <p className="hw-font-arabic hw-open-bismillah">{bismillah}</p>
          <OrnamentRule />
          <p className="hw-open-tagline">{tagline}</p>
        </div>

        <div
          className="hw-door"
          role="button"
          tabIndex={0}
          aria-label="Open the doors to your invitation"
          onClick={beginOpen}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              beginOpen();
            }
          }}
        >
          <span className="hw-door-glow" aria-hidden="true" />
          <span className="hw-door-glow is-soft" aria-hidden="true" />
          <span className="hw-door-shadow" aria-hidden="true" />

          <div className="hw-door-pediment" aria-hidden="true">
            <span className="hw-door-pediment-roof" />
            <span className="hw-door-pediment-band" />
            <CrestSprig />
            <span className="hw-door-crest">
              <span className="hw-door-crest-ring" />
              <HouseIcon className="hw-door-crest-icon" />
            </span>
            <CrestSprig flip />
          </div>

          <div className="hw-door-frame" aria-hidden="true">
            <span className="hw-door-frame-gold" />
            <span className="hw-door-lintel" />
            <span className="hw-door-jamb is-left" />
            <span className="hw-door-jamb is-right" />
            <span className="hw-door-sill" />
            <span className="hw-door-threshold" />
            <FrameClimb side="left" />
            <FrameClimb side="right" />
          </div>

          <div className="hw-door-well" aria-hidden="true">
            <span className="hw-door-well-glow" />
            <div className="hw-door-welcome">
              <span className="hw-door-welcome-kicker">Welcome to</span>
              <span className="hw-door-welcome-name hw-font-serif">
                {houseName || "Our Home"}
              </span>
              <span className="hw-door-welcome-mark" />
              {dateLine ? <span className="hw-door-welcome-date">{dateLine}</span> : null}
            </div>
          </div>

          <div className="hw-door-leaves" aria-hidden="true">
            <DoorLeaf side="left" />
            <DoorLeaf side="right" />
          </div>
        </div>

        <div className="hw-open-actions">
          <button type="button" className="hw-open-hint" onClick={beginOpen}>
            <span aria-hidden="true">→</span> Tap the doors to enter
          </button>
          <button type="button" className="hw-open-skip" onClick={skip}>
            {skipLabel || "Skip animation & enter"}
          </button>
        </div>
      </div>
    </div>
  );
}
