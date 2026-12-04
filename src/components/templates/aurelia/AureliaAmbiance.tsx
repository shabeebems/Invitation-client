"use client";

import type { CSSProperties } from "react";
import type { AmbianceEffect } from "@/lib/template-ambiance";

/* -------------------------------------------------------------------------- */
/*  Butterflies                                                               */
/* -------------------------------------------------------------------------- */

type ButterflySlot = {
  cx: string;
  cy: string;
  rx: string;
  ry: string;
  delay: string;
  duration: string;
  flap: string;
  size: number;
  reverse?: boolean;
  tone: "champ" | "rose" | "ivory";
};

const BUTTERFLY_SLOTS: ButterflySlot[] = [
  { cx: "20%", cy: "26%", rx: "19vw", ry: "14vh", delay: "0s", duration: "22s", flap: "0.24s", size: 32, tone: "champ" },
  { cx: "72%", cy: "20%", rx: "17vw", ry: "13vh", delay: "-4.5s", duration: "19s", flap: "0.21s", size: 26, reverse: true, tone: "rose" },
  { cx: "48%", cy: "52%", rx: "28vw", ry: "18vh", delay: "-9s", duration: "27s", flap: "0.26s", size: 34, tone: "ivory" },
  { cx: "80%", cy: "60%", rx: "15vw", ry: "16vh", delay: "-2.2s", duration: "21s", flap: "0.2s", size: 24, reverse: true, tone: "champ" },
  { cx: "16%", cy: "68%", rx: "21vw", ry: "12vh", delay: "-12s", duration: "25s", flap: "0.25s", size: 29, tone: "rose" },
  { cx: "56%", cy: "36%", rx: "14vw", ry: "20vh", delay: "-6.8s", duration: "18s", flap: "0.19s", size: 22, reverse: true, tone: "champ" },
  { cx: "34%", cy: "78%", rx: "23vw", ry: "11vh", delay: "-15s", duration: "23s", flap: "0.23s", size: 28, tone: "ivory" },
  { cx: "86%", cy: "38%", rx: "11vw", ry: "15vh", delay: "-8.4s", duration: "20s", flap: "0.22s", size: 25, reverse: true, tone: "rose" },
  { cx: "38%", cy: "16%", rx: "24vw", ry: "10vh", delay: "-17.5s", duration: "24s", flap: "0.24s", size: 23, tone: "champ" },
  { cx: "64%", cy: "74%", rx: "16vw", ry: "14vh", delay: "-11.2s", duration: "17s", flap: "0.21s", size: 30, reverse: true, tone: "ivory" },
  { cx: "28%", cy: "44%", rx: "15vw", ry: "17vh", delay: "-3.6s", duration: "26s", flap: "0.25s", size: 21, tone: "rose" },
];

function ButterflySvg({ id, size, tone }: { id: number; size: number; tone: ButterflySlot["tone"] }) {
  const topGrad = `au-bf-t-${id}`;
  const botGrad = `au-bf-b-${id}`;
  const c1 = tone === "rose" ? "var(--au-rose)" : tone === "ivory" ? "var(--au-ivory)" : "var(--au-champ)";
  const c2 = tone === "rose" ? "var(--au-champ)" : tone === "ivory" ? "var(--au-champ)" : "var(--au-ivory)";
  const accent = tone === "rose" ? "var(--au-ivory)" : "var(--au-rose)";

  return (
    <svg
      className="au-bf-mark"
      viewBox="0 0 72 64"
      width={size}
      height={(size * 64) / 72}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={topGrad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" style={{ stopColor: c2, stopOpacity: 0.96 }} />
          <stop offset="65%" style={{ stopColor: c1, stopOpacity: 0.88 }} />
          <stop offset="100%" style={{ stopColor: "var(--au-bronze)", stopOpacity: 0.72 }} />
        </linearGradient>
        <linearGradient id={botGrad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" style={{ stopColor: c1, stopOpacity: 0.86 }} />
          <stop offset="100%" style={{ stopColor: accent, stopOpacity: 0.65 }} />
        </linearGradient>
      </defs>

      {/* Left wing pair */}
      <g className="au-bf-wing is-l">
        <path fill={`url(#${topGrad})`} d="M34 31 C22 10 4 4 3 18 C2 28 12 36 34 32 Z" />
        <path fill={`url(#${botGrad})`} d="M34 33 C22 36 9 42 11 52 C14 59 26 52 34 38 Z" />
        <path
          fill="none"
          stroke="var(--au-ivory)"
          strokeOpacity="0.45"
          strokeWidth="0.7"
          d="M32 30 C22 20 13 15 8 17 M32 31 C22 28 14 28 9 29 M32 35 C23 41 17 45 15 49"
        />
        <circle cx="13" cy="19" r="2" fill={accent} opacity="0.7" />
        <circle cx="19" cy="46" r="1.4" fill="var(--au-ivory)" opacity="0.65" />
      </g>

      {/* Right wing pair */}
      <g className="au-bf-wing is-r">
        <path fill={`url(#${topGrad})`} d="M38 31 C50 10 68 4 69 18 C70 28 60 36 38 32 Z" />
        <path fill={`url(#${botGrad})`} d="M38 33 C50 36 63 42 61 52 C58 59 46 52 38 38 Z" />
        <path
          fill="none"
          stroke="var(--au-ivory)"
          strokeOpacity="0.45"
          strokeWidth="0.7"
          d="M40 30 C50 20 59 15 64 17 M40 31 C50 28 58 28 63 29 M40 35 C49 41 55 45 57 49"
        />
        <circle cx="59" cy="19" r="2" fill={accent} opacity="0.7" />
        <circle cx="53" cy="46" r="1.4" fill="var(--au-ivory)" opacity="0.65" />
      </g>

      {/* Body & antennae */}
      <ellipse cx="36" cy="34" rx="2.1" ry="12" fill="var(--au-champ)" />
      <ellipse cx="36" cy="24" rx="1.6" ry="2.2" fill="var(--au-ivory)" opacity="0.9" />
      <path
        stroke="var(--au-champ)"
        strokeWidth="1.15"
        fill="none"
        strokeLinecap="round"
        d="M34.6 22 C32 14 28 9 25 7 M37.4 22 C40 14 44 9 47 7"
      />
      <circle cx="25" cy="7" r="1.3" fill="var(--au-ivory)" />
      <circle cx="47" cy="7" r="1.3" fill="var(--au-ivory)" />
    </svg>
  );
}

function ButterflyField() {
  return (
    <>
      {BUTTERFLY_SLOTS.map((slot, index) => (
        <span
          key={`au-bf-${index}`}
          className={`au-bf${slot.reverse ? " is-reverse" : ""}`}
          style={
            {
              ["--bx" as string]: slot.cx,
              ["--by" as string]: slot.cy,
              ["--brx" as string]: slot.rx,
              ["--bry" as string]: slot.ry,
              ["--flap" as string]: slot.flap,
              animationDelay: slot.delay,
              animationDuration: slot.duration,
            } as CSSProperties
          }
        >
          <span className="au-bf-trail" />
          <ButterflySvg id={index} size={slot.size} tone={slot.tone} />
        </span>
      ))}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  Rose Petals                                                               */
/* -------------------------------------------------------------------------- */

type PetalSlot = {
  x: string;
  size: number;
  sway: string;
  swayDuration: string;
  flip: string;
  fall: string;
  delay: string;
  tone: "rose" | "champ" | "ivory";
};

/* Soft rose and champagne petals drifting down, swaying and turning in the light. */
const PETAL_SLOTS: PetalSlot[] = [
  { x: "3%", size: 13, sway: "3vw", swayDuration: "5.2s", flip: "3.6s", fall: "21s", delay: "-2s", tone: "rose" },
  { x: "9%", size: 10, sway: "2vw", swayDuration: "6.4s", flip: "4.2s", fall: "17s", delay: "-9s", tone: "champ" },
  { x: "15%", size: 16, sway: "3.5vw", swayDuration: "5.8s", flip: "3.2s", fall: "24s", delay: "-15s", tone: "rose" },
  { x: "22%", size: 11, sway: "2.4vw", swayDuration: "4.9s", flip: "4.6s", fall: "19s", delay: "-5s", tone: "ivory" },
  { x: "28%", size: 14, sway: "3vw", swayDuration: "6.8s", flip: "3.9s", fall: "22s", delay: "-12s", tone: "champ" },
  { x: "35%", size: 9, sway: "1.8vw", swayDuration: "5.5s", flip: "3.4s", fall: "16s", delay: "-7s", tone: "rose" },
  { x: "41%", size: 15, sway: "3.4vw", swayDuration: "6s", flip: "4.4s", fall: "23s", delay: "-18s", tone: "ivory" },
  { x: "48%", size: 12, sway: "2.6vw", swayDuration: "5.1s", flip: "3.7s", fall: "20s", delay: "-3s", tone: "rose" },
  { x: "54%", size: 17, sway: "3.6vw", swayDuration: "6.6s", flip: "4s", fall: "25s", delay: "-14s", tone: "champ" },
  { x: "61%", size: 10, sway: "2vw", swayDuration: "5.4s", flip: "3.1s", fall: "18s", delay: "-10s", tone: "rose" },
  { x: "67%", size: 13, sway: "2.8vw", swayDuration: "6.2s", flip: "4.5s", fall: "21s", delay: "-1s", tone: "ivory" },
  { x: "73%", size: 16, sway: "3.2vw", swayDuration: "5.7s", flip: "3.5s", fall: "24s", delay: "-16s", tone: "rose" },
  { x: "79%", size: 11, sway: "2.2vw", swayDuration: "4.8s", flip: "4.1s", fall: "17s", delay: "-6s", tone: "champ" },
  { x: "85%", size: 14, sway: "3vw", swayDuration: "6.5s", flip: "3.8s", fall: "22s", delay: "-11s", tone: "rose" },
  { x: "91%", size: 9, sway: "1.9vw", swayDuration: "5.3s", flip: "4.3s", fall: "19s", delay: "-4s", tone: "ivory" },
  { x: "97%", size: 12, sway: "2.5vw", swayDuration: "6.1s", flip: "3.3s", fall: "23s", delay: "-19s", tone: "rose" },
  { x: "19%", size: 8, sway: "1.6vw", swayDuration: "4.7s", flip: "4.7s", fall: "15s", delay: "-8s", tone: "champ" },
  { x: "58%", size: 8, sway: "1.7vw", swayDuration: "5s", flip: "3.6s", fall: "16s", delay: "-13s", tone: "ivory" },
];

function PetalSvg({ id, size, tone }: { id: number; size: number; tone: PetalSlot["tone"] }) {
  const gradId = `au-pt-g-${id}`;
  const from = tone === "rose" ? "var(--au-rose)" : tone === "ivory" ? "var(--au-ivory)" : "var(--au-champ)";
  const mid = tone === "rose" ? "var(--au-champ)" : tone === "ivory" ? "var(--au-rose)" : "var(--au-ivory)";

  return (
    <svg className="au-pt-petal" viewBox="0 0 24 30" width={size} height={(size * 30) / 24} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" style={{ stopColor: mid, stopOpacity: 0.95 }} />
          <stop offset="55%" style={{ stopColor: from, stopOpacity: 0.9 }} />
          <stop offset="100%" style={{ stopColor: "var(--au-bronze)", stopOpacity: 0.7 }} />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${gradId})`}
        d="M12 1 C18 6 23 13 21 21 C19.5 27 15 29.5 12 29 C9 29.5 4.5 27 3 21 C1 13 6 6 12 1 Z"
      />
      <path
        fill="none"
        stroke="var(--au-ivory)"
        strokeOpacity="0.4"
        strokeWidth="0.7"
        strokeLinecap="round"
        d="M12 5 C12.6 12 12.4 20 12 27"
      />
    </svg>
  );
}

function PetalField() {
  return (
    <>
      {PETAL_SLOTS.map((slot, index) => (
        <span
          key={`au-pt-${index}`}
          className="au-pt"
          style={
            {
              left: slot.x,
              ["--sw" as string]: slot.sway,
              ["--fl" as string]: slot.flip,
              animationDuration: slot.fall,
              animationDelay: slot.delay,
            } as CSSProperties
          }
        >
          <span
            className="au-pt-sway"
            style={{ animationDuration: slot.swayDuration, animationDelay: slot.delay } as CSSProperties}
          >
            <PetalSvg id={index} size={slot.size} tone={slot.tone} />
          </span>
        </span>
      ))}
    </>
  );
}

/* -------------------------------------------------------------------------- */

export default function AureliaAmbiance({ effect }: { effect: AmbianceEffect }) {
  if (effect === "none") return null;

  return (
    <div className="au-ambiance" aria-hidden="true">
      {effect === "rose-petals" ? <PetalField /> : <ButterflyField />}
    </div>
  );
}
