"use client";

import type { CSSProperties } from "react";
import type { AmbianceEffect } from "@/lib/template-ambiance";

type LeafSlot = {
  x: string;
  size: number;
  sway: string;
  swayDuration: string;
  turn: string;
  fall: string;
  delay: string;
  tone: "sage" | "olive" | "gold";
  variant: "olive" | "eucalyptus";
};

/* Pressed botanical herbarium leaves drifting down with delicate pendulum sway. */
const LEAF_SLOTS: LeafSlot[] = [
  { x: "5%", size: 22, sway: "3.2vw", swayDuration: "6.4s", turn: "4.6s", fall: "23s", delay: "-2s", tone: "sage", variant: "olive" },
  { x: "13%", size: 17, sway: "2.2vw", swayDuration: "7.2s", turn: "5.2s", fall: "19s", delay: "-10s", tone: "gold", variant: "eucalyptus" },
  { x: "22%", size: 24, sway: "3.5vw", swayDuration: "6.8s", turn: "4.2s", fall: "25s", delay: "-16s", tone: "olive", variant: "olive" },
  { x: "31%", size: 18, sway: "2.4vw", swayDuration: "5.8s", turn: "5.4s", fall: "21s", delay: "-6s", tone: "sage", variant: "eucalyptus" },
  { x: "40%", size: 20, sway: "2.9vw", swayDuration: "7.4s", turn: "4.8s", fall: "24s", delay: "-13s", tone: "gold", variant: "olive" },
  { x: "49%", size: 16, sway: "2vw", swayDuration: "6.1s", turn: "4.4s", fall: "18s", delay: "-8s", tone: "olive", variant: "eucalyptus" },
  { x: "58%", size: 23, sway: "3.4vw", swayDuration: "6.6s", turn: "5.1s", fall: "26s", delay: "-19s", tone: "sage", variant: "olive" },
  { x: "67%", size: 18, sway: "2.5vw", swayDuration: "5.9s", turn: "4.5s", fall: "20s", delay: "-3s", tone: "gold", variant: "eucalyptus" },
  { x: "76%", size: 25, sway: "3.3vw", swayDuration: "7.1s", turn: "4.9s", fall: "24s", delay: "-14s", tone: "olive", variant: "olive" },
  { x: "84%", size: 17, sway: "2.1vw", swayDuration: "6.3s", turn: "4.3s", fall: "19s", delay: "-11s", tone: "sage", variant: "eucalyptus" },
  { x: "91%", size: 21, sway: "2.8vw", swayDuration: "6.9s", turn: "5.3s", fall: "22s", delay: "-5s", tone: "gold", variant: "olive" },
  { x: "18%", size: 15, sway: "1.9vw", swayDuration: "5.6s", turn: "4.7s", fall: "17s", delay: "-17s", tone: "olive", variant: "eucalyptus" },
  { x: "53%", size: 19, sway: "2.6vw", swayDuration: "6.7s", turn: "5s", fall: "22s", delay: "-21s", tone: "sage", variant: "olive" },
  { x: "72%", size: 16, sway: "2vw", swayDuration: "6s", turn: "4.6s", fall: "18s", delay: "-9s", tone: "gold", variant: "eucalyptus" },
];

function BotanicalLeafSvg({
  size,
  tone,
  variant,
}: {
  size: number;
  tone: LeafSlot["tone"];
  variant: LeafSlot["variant"];
}) {
  const stroke =
    tone === "gold" ? "var(--gold)" : tone === "olive" ? "var(--bs-burgundy)" : "var(--bs-sprig)";

  if (variant === "eucalyptus") {
    return (
      <svg
        className="bs-lf-svg"
        viewBox="0 0 28 38"
        width={size}
        height={(size * 38) / 28}
        aria-hidden="true"
      >
        <path
          d="M14 3 C21 8 24 16 22 24 C20.5 30 17 33 14 34 C11 33 7.5 30 6 24 C4 16 7 8 14 3 Z"
          fill={stroke}
          fillOpacity="0.16"
          stroke={stroke}
          strokeWidth="0.95"
          strokeLinejoin="round"
        />
        <path
          d="M14 5 V37 M14 13 L19 10.5 M14 19 L9 16.5 M14 25 L19.5 22.5 M14 29 L9.5 27"
          fill="none"
          stroke={stroke}
          strokeWidth="0.7"
          strokeOpacity="0.75"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      className="bs-lf-svg"
      viewBox="0 0 24 40"
      width={size}
      height={(size * 40) / 24}
      aria-hidden="true"
    >
      <path
        d="M12 2 C18 9 20 19 18 28 C16.5 33 14 35.5 12 36 C10 35.5 7.5 33 6 28 C4 19 6 9 12 2 Z"
        fill={stroke}
        fillOpacity="0.18"
        stroke={stroke}
        strokeWidth="0.95"
        strokeLinejoin="round"
      />
      <path
        d="M12 4 V39 M12 12 L16.2 9.5 M12 18 L7.8 15.5 M12 24 L16.2 21.5 M12 29 L8.2 27"
        fill="none"
        stroke={stroke}
        strokeWidth="0.65"
        strokeOpacity="0.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

type SeedSlot = {
  x: string;
  size: number;
  dx: string;
  rise: string;
  swayDuration: string;
  delay: string;
  tone: "sage" | "olive" | "gold";
};

/* Delicate line-engraved dandelion seeds drifting upward on a gentle breeze. */
const SEED_SLOTS: SeedSlot[] = [
  { x: "6%", size: 22, dx: "12vw", rise: "24s", swayDuration: "6.2s", delay: "-2s", tone: "sage" },
  { x: "16%", size: 17, dx: "9vw", rise: "29s", swayDuration: "7.4s", delay: "-11s", tone: "gold" },
  { x: "27%", size: 24, dx: "14vw", rise: "22s", swayDuration: "5.8s", delay: "-6s", tone: "olive" },
  { x: "38%", size: 18, dx: "10vw", rise: "27s", swayDuration: "6.9s", delay: "-16s", tone: "sage" },
  { x: "49%", size: 21, dx: "11vw", rise: "25s", swayDuration: "6.5s", delay: "-4s", tone: "gold" },
  { x: "60%", size: 16, dx: "8vw", rise: "31s", swayDuration: "7.6s", delay: "-19s", tone: "olive" },
  { x: "71%", size: 23, dx: "13vw", rise: "23s", swayDuration: "6s", delay: "-9s", tone: "sage" },
  { x: "82%", size: 18, dx: "10vw", rise: "28s", swayDuration: "7.1s", delay: "-14s", tone: "gold" },
  { x: "90%", size: 20, dx: "9vw", rise: "26s", swayDuration: "6.7s", delay: "-21s", tone: "olive" },
  { x: "22%", size: 15, dx: "8vw", rise: "30s", swayDuration: "7.3s", delay: "-18s", tone: "gold" },
  { x: "55%", size: 19, dx: "11vw", rise: "25s", swayDuration: "6.4s", delay: "-12s", tone: "sage" },
  { x: "77%", size: 16, dx: "9vw", rise: "29s", swayDuration: "7.2s", delay: "-23s", tone: "olive" },
];

function DandelionSeedSvg({ size, tone }: { size: number; tone: SeedSlot["tone"] }) {
  const stroke =
    tone === "gold" ? "var(--gold)" : tone === "olive" ? "var(--bs-burgundy)" : "var(--bs-sprig)";

  return (
    <svg
      className="bs-sd-svg"
      viewBox="0 0 28 36"
      width={size}
      height={(size * 36) / 28}
      aria-hidden="true"
    >
      {/* Pappus crown filaments */}
      <g stroke={stroke} strokeWidth="0.7" strokeLinecap="round" opacity="0.88">
        <line x1="14" y1="15" x2="14" y2="3.5" />
        <line x1="14" y1="15" x2="8.5" y2="5" />
        <line x1="14" y1="15" x2="19.5" y2="5" />
        <line x1="14" y1="15" x2="4.5" y2="8.5" />
        <line x1="14" y1="15" x2="23.5" y2="8.5" />
        <line x1="14" y1="15" x2="3" y2="13.5" />
        <line x1="14" y1="15" x2="25" y2="13.5" />
      </g>
      {/* Tiny filament tips */}
      <g fill={stroke} opacity="0.72">
        <circle cx="14" cy="3.5" r="0.85" />
        <circle cx="8.5" cy="5" r="0.8" />
        <circle cx="19.5" cy="5" r="0.8" />
        <circle cx="4.5" cy="8.5" r="0.75" />
        <circle cx="23.5" cy="8.5" r="0.75" />
        <circle cx="3" cy="13.5" r="0.7" />
        <circle cx="25" cy="13.5" r="0.7" />
      </g>
      {/* Slender stalk & tapered seed kernel */}
      <line x1="14" y1="15" x2="14" y2="28" stroke={stroke} strokeWidth="0.75" strokeLinecap="round" />
      <path
        d="M14 27.5 C15.6 29.5 15.4 33 14 34.8 C12.6 33 12.4 29.5 14 27.5 Z"
        fill={stroke}
        fillOpacity="0.45"
        stroke={stroke}
        strokeWidth="0.75"
      />
    </svg>
  );
}

function LeavesField() {
  return (
    <>
      {LEAF_SLOTS.map((slot, index) => (
        <span
          key={`bs-lf-${index}`}
          className="bs-lf"
          style={
            {
              left: slot.x,
              ["--sw" as string]: slot.sway,
              ["--tn" as string]: slot.turn,
              animationDuration: slot.fall,
              animationDelay: slot.delay,
            } as CSSProperties
          }
        >
          <span
            className="bs-lf-sway"
            style={{ animationDuration: slot.swayDuration, animationDelay: slot.delay } as CSSProperties}
          >
            <BotanicalLeafSvg size={slot.size} tone={slot.tone} variant={slot.variant} />
          </span>
        </span>
      ))}
    </>
  );
}

function SeedsField() {
  return (
    <>
      {SEED_SLOTS.map((slot, index) => (
        <span
          key={`bs-sd-${index}`}
          className="bs-sd"
          style={
            {
              left: slot.x,
              ["--dx" as string]: slot.dx,
              animationDuration: slot.rise,
              animationDelay: slot.delay,
            } as CSSProperties
          }
        >
          <span
            className="bs-sd-sway"
            style={{ animationDuration: slot.swayDuration, animationDelay: slot.delay } as CSSProperties}
          >
            <DandelionSeedSvg size={slot.size} tone={slot.tone} />
          </span>
        </span>
      ))}
    </>
  );
}

export default function BotanicalAmbiance({ effect }: { effect: AmbianceEffect }) {
  if (effect === "none") return null;

  return (
    <div className="bs-ambiance" aria-hidden="true">
      {effect === "blossom-seeds" ? <SeedsField /> : <LeavesField />}
    </div>
  );
}
