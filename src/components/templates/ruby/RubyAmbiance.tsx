"use client";

import type { CSSProperties } from "react";
import type { AmbianceEffect } from "@/lib/template-ambiance";

/* -------------------------------------------------------------------------- */
/*  Marigold & Gold-Foil Petals                                               */
/* -------------------------------------------------------------------------- */

type PetalSlot = {
  x: string;
  size: number;
  sway: string;
  swayDuration: string;
  flip: string;
  fall: string;
  delay: string;
  tone: "gold" | "foil" | "ruby";
};

const PETAL_SLOTS: PetalSlot[] = [
  { x: "4%", size: 15, sway: "3.2vw", swayDuration: "5.4s", flip: "3.6s", fall: "20s", delay: "-2s", tone: "gold" },
  { x: "10%", size: 11, sway: "2.1vw", swayDuration: "6.2s", flip: "4.1s", fall: "17s", delay: "-9s", tone: "foil" },
  { x: "16%", size: 17, sway: "3.5vw", swayDuration: "5.8s", flip: "3.2s", fall: "23s", delay: "-14s", tone: "ruby" },
  { x: "23%", size: 12, sway: "2.4vw", swayDuration: "4.9s", flip: "4.5s", fall: "19s", delay: "-5s", tone: "gold" },
  { x: "29%", size: 15, sway: "3vw", swayDuration: "6.6s", flip: "3.8s", fall: "22s", delay: "-12s", tone: "foil" },
  { x: "36%", size: 10, sway: "1.9vw", swayDuration: "5.5s", flip: "3.4s", fall: "16s", delay: "-7s", tone: "ruby" },
  { x: "42%", size: 16, sway: "3.4vw", swayDuration: "6s", flip: "4.3s", fall: "24s", delay: "-18s", tone: "gold" },
  { x: "49%", size: 13, sway: "2.6vw", swayDuration: "5.1s", flip: "3.7s", fall: "20s", delay: "-3s", tone: "foil" },
  { x: "55%", size: 18, sway: "3.6vw", swayDuration: "6.5s", flip: "4s", fall: "25s", delay: "-15s", tone: "gold" },
  { x: "62%", size: 11, sway: "2vw", swayDuration: "5.3s", flip: "3.1s", fall: "18s", delay: "-10s", tone: "ruby" },
  { x: "68%", size: 14, sway: "2.8vw", swayDuration: "6.1s", flip: "4.4s", fall: "21s", delay: "-1s", tone: "foil" },
  { x: "74%", size: 16, sway: "3.2vw", swayDuration: "5.7s", flip: "3.5s", fall: "23s", delay: "-16s", tone: "gold" },
  { x: "80%", size: 12, sway: "2.2vw", swayDuration: "4.8s", flip: "4.1s", fall: "17s", delay: "-6s", tone: "ruby" },
  { x: "86%", size: 15, sway: "3vw", swayDuration: "6.4s", flip: "3.8s", fall: "22s", delay: "-11s", tone: "gold" },
  { x: "92%", size: 10, sway: "1.9vw", swayDuration: "5.2s", flip: "4.2s", fall: "19s", delay: "-4s", tone: "foil" },
  { x: "96%", size: 13, sway: "2.5vw", swayDuration: "6s", flip: "3.3s", fall: "23s", delay: "-19s", tone: "gold" },
  { x: "20%", size: 9, sway: "1.7vw", swayDuration: "4.7s", flip: "4.6s", fall: "15s", delay: "-8s", tone: "foil" },
  { x: "59%", size: 9, sway: "1.8vw", swayDuration: "5s", flip: "3.6s", fall: "16s", delay: "-13s", tone: "ruby" },
];

function MarigoldPetalSvg({ id, size, tone }: { id: number; size: number; tone: PetalSlot["tone"] }) {
  const gradId = `rb-pt-g-${id}`;
  const c1 = tone === "foil" ? "var(--rb-foil-b)" : tone === "ruby" ? "var(--rb-gl)" : "var(--rb-foil-a)";
  const c2 = tone === "foil" ? "var(--rb-gold)" : tone === "ruby" ? "var(--maroon-soft)" : "var(--rb-gold)";
  const c3 = tone === "ruby" ? "var(--maroon)" : "var(--rb-foil-a)";

  return (
    <svg className="rb-pt-petal" viewBox="0 0 24 30" width={size} height={(size * 30) / 24} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" style={{ stopColor: c1, stopOpacity: 0.96 }} />
          <stop offset="58%" style={{ stopColor: c2, stopOpacity: 0.9 }} />
          <stop offset="100%" style={{ stopColor: c3, stopOpacity: 0.75 }} />
        </linearGradient>
      </defs>
      <path
        fill={`url(#${gradId})`}
        d="M12 1 C18.2 5.8 23 13 21 21 C19.4 27 15 29.5 12 29 C9 29.5 4.6 27 3 21 C1 13 5.8 5.8 12 1 Z"
      />
      <path
        fill="none"
        stroke="var(--rb-gl)"
        strokeOpacity="0.45"
        strokeWidth="0.7"
        strokeLinecap="round"
        d="M12 5 C12.5 12 12.4 20 12 27"
      />
    </svg>
  );
}

function PetalsField() {
  return (
    <>
      {PETAL_SLOTS.map((slot, index) => (
        <span
          key={`rb-pt-${index}`}
          className="rb-pt"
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
            className="rb-pt-sway"
            style={{ animationDuration: slot.swayDuration, animationDelay: slot.delay } as CSSProperties}
          >
            <MarigoldPetalSvg id={index} size={slot.size} tone={slot.tone} />
          </span>
        </span>
      ))}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  Royal Filigree Lanterns (structured ascending lanterns with warm flames)  */
/* -------------------------------------------------------------------------- */

type LanternSlot = {
  x: string;
  size: number;
  sway: string;
  swayDuration: string;
  rise: string;
  delay: string;
  depth: "near" | "mid" | "far";
};

const LANTERN_SLOTS: LanternSlot[] = [
  { x: "7%", size: 22, sway: "2.2vw", swayDuration: "6.4s", rise: "26s", delay: "-3s", depth: "near" },
  { x: "17%", size: 14, sway: "1.5vw", swayDuration: "7.8s", rise: "35s", delay: "-14s", depth: "far" },
  { x: "28%", size: 18, sway: "1.9vw", swayDuration: "6.9s", rise: "29s", delay: "-8s", depth: "mid" },
  { x: "41%", size: 13, sway: "1.4vw", swayDuration: "8.2s", rise: "37s", delay: "-22s", depth: "far" },
  { x: "53%", size: 21, sway: "2vw", swayDuration: "6.1s", rise: "27s", delay: "-5s", depth: "near" },
  { x: "65%", size: 16, sway: "1.7vw", swayDuration: "7.4s", rise: "32s", delay: "-19s", depth: "mid" },
  { x: "76%", size: 24, sway: "2.3vw", swayDuration: "6.6s", rise: "25s", delay: "-11s", depth: "near" },
  { x: "87%", size: 14, sway: "1.5vw", swayDuration: "8s", rise: "36s", delay: "-26s", depth: "far" },
  { x: "93%", size: 18, sway: "1.9vw", swayDuration: "7.1s", rise: "30s", delay: "-16s", depth: "mid" },
  { x: "13%", size: 17, sway: "1.8vw", swayDuration: "7.2s", rise: "31s", delay: "-24s", depth: "mid" },
  { x: "60%", size: 14, sway: "1.4vw", swayDuration: "8.4s", rise: "38s", delay: "-29s", depth: "far" },
];

function RoyalLanternSvg({ id, size }: { id: number; size: number }) {
  const glowId = `rb-ln-g-${id}`;
  const rimId = `rb-ln-b-${id}`;
  return (
    <svg
      className="rb-ln-svg"
      viewBox="0 0 36 52"
      width={size}
      height={(size * 52) / 36}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="68%" r="58%">
          <stop offset="0%" style={{ stopColor: "#fffdf5", stopOpacity: 0.98 }} />
          <stop offset="32%" style={{ stopColor: "#ffe19c", stopOpacity: 0.85 }} />
          <stop offset="72%" style={{ stopColor: "var(--rb-gold)", stopOpacity: 0.48 }} />
          <stop offset="100%" style={{ stopColor: "var(--rb-foil-a)", stopOpacity: 0.16 }} />
        </radialGradient>
        <linearGradient id={rimId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: "var(--rb-foil-b)", stopOpacity: 0.85 }} />
          <stop offset="100%" style={{ stopColor: "var(--rb-gold)", stopOpacity: 0.55 }} />
        </linearGradient>
      </defs>

      {/* Delicate top finial tip */}
      <circle cx="18" cy="3.5" r="1.1" fill={`url(#${rimId})`} />
      <path d="M14.5 7.5 Q18 4.2 21.5 7.5" fill="none" stroke={`url(#${rimId})`} strokeWidth="0.7" />

      {/* Graceful tapered sky-lantern body */}
      <path
        d="M12.5 8.5 C7.5 14 7.5 26 11.8 36.5 Q18 39 24.2 36.5 C28.5 26 28.5 14 23.5 8.5 Q18 6.5 12.5 8.5 Z"
        fill={`url(#${glowId})`}
        stroke={`url(#${rimId})`}
        strokeWidth="0.7"
      />

      {/* Whisper-thin inner vertical ribs */}
      <path
        d="M15.4 8.2 C13.6 16 13.8 27 15.6 37 M20.6 8.2 C22.4 16 22.2 27 20.4 37"
        fill="none"
        stroke="var(--rb-gl)"
        strokeOpacity="0.32"
        strokeWidth="0.5"
      />

      {/* Warm inner flame core */}
      <ellipse className="rb-ln-flame" cx="18" cy="31" rx="2.4" ry="4.2" fill="#fffdf4" />

      {/* Minimal base rim & fine gold drop */}
      <path d="M12.5 36.8 Q18 39.2 23.5 36.8" fill="none" stroke={`url(#${rimId})`} strokeWidth="0.9" strokeLinecap="round" />
      <line x1="18" y1="38.2" x2="18" y2="46.5" stroke={`url(#${rimId})`} strokeWidth="0.55" strokeOpacity="0.75" />
      <circle cx="18" cy="48" r="1.25" fill="var(--rb-foil-b)" opacity="0.85" />
    </svg>
  );
}

function LanternsField() {
  return (
    <>
      {LANTERN_SLOTS.map((slot, index) => (
        <span
          key={`rb-ln-${index}`}
          className={`rb-ln is-${slot.depth}`}
          style={
            {
              left: slot.x,
              ["--sw" as string]: slot.sway,
              animationDuration: slot.rise,
              animationDelay: slot.delay,
            } as CSSProperties
          }
        >
          <span
            className="rb-ln-sway"
            style={{ animationDuration: slot.swayDuration, animationDelay: slot.delay } as CSSProperties}
          >
            <RoyalLanternSvg id={index} size={slot.size} />
          </span>
        </span>
      ))}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  Gold Embers (minimal rising candlelight motes)                            */
/* -------------------------------------------------------------------------- */

type EmberSlot = {
  x: string;
  size: number;
  drift: string;
  rise: string;
  delay: string;
  pulse: string;
};

const EMBER_SLOTS: EmberSlot[] = [
  { x: "5%", size: 3.5, drift: "2.2vw", rise: "15s", delay: "-1s", pulse: "2.6s" },
  { x: "11%", size: 2.5, drift: "-1.8vw", rise: "19s", delay: "-7s", pulse: "3.1s" },
  { x: "17%", size: 4.5, drift: "2.8vw", rise: "14s", delay: "-11s", pulse: "2.3s" },
  { x: "23%", size: 3, drift: "-2.1vw", rise: "18s", delay: "-4s", pulse: "2.9s" },
  { x: "30%", size: 5, drift: "1.9vw", rise: "16s", delay: "-14s", pulse: "2.5s" },
  { x: "36%", size: 2.5, drift: "-2.5vw", rise: "21s", delay: "-9s", pulse: "3.4s" },
  { x: "43%", size: 4, drift: "2.4vw", rise: "15s", delay: "-2s", pulse: "2.7s" },
  { x: "49%", size: 3, drift: "-1.6vw", rise: "17s", delay: "-12s", pulse: "3s" },
  { x: "56%", size: 4.5, drift: "2.6vw", rise: "14s", delay: "-6s", pulse: "2.4s" },
  { x: "62%", size: 2.5, drift: "-2vw", rise: "20s", delay: "-16s", pulse: "3.2s" },
  { x: "69%", size: 5, drift: "1.8vw", rise: "15s", delay: "-3s", pulse: "2.6s" },
  { x: "75%", size: 3, drift: "-2.4vw", rise: "18s", delay: "-10s", pulse: "2.8s" },
  { x: "82%", size: 4, drift: "2.1vw", rise: "16s", delay: "-8s", pulse: "2.5s" },
  { x: "88%", size: 2.5, drift: "-1.7vw", rise: "22s", delay: "-15s", pulse: "3.3s" },
  { x: "94%", size: 3.5, drift: "-2.2vw", rise: "17s", delay: "-5s", pulse: "2.7s" },
  { x: "26%", size: 2, drift: "1.5vw", rise: "19s", delay: "-17s", pulse: "3.5s" },
  { x: "52%", size: 3.5, drift: "-2vw", rise: "16s", delay: "-13s", pulse: "2.9s" },
  { x: "78%", size: 2.5, drift: "1.7vw", rise: "20s", delay: "-18s", pulse: "3.1s" },
];

function EmbersField() {
  return (
    <>
      {EMBER_SLOTS.map((slot, index) => (
        <span
          key={`rb-em-${index}`}
          className="rb-em"
          style={
            {
              left: slot.x,
              ["--ed" as string]: slot.drift,
              animationDuration: slot.rise,
              animationDelay: slot.delay,
            } as CSSProperties
          }
        >
          <span
            className="rb-em-dot"
            style={
              {
                width: slot.size,
                height: slot.size,
                animationDuration: slot.pulse,
                animationDelay: slot.delay,
              } as CSSProperties
            }
          />
        </span>
      ))}
    </>
  );
}

/* -------------------------------------------------------------------------- */

export default function RubyAmbiance({ effect }: { effect: AmbianceEffect }) {
  if (effect === "none") return null;

  return (
    <div className="rb-ambiance" aria-hidden="true">
      {effect === "diya-lanterns" ? (
        <LanternsField />
      ) : effect === "gold-embers" ? (
        <EmbersField />
      ) : (
        <PetalsField />
      )}
    </div>
  );
}
