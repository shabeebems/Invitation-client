"use client";

import type { AmbianceEffect } from "@/lib/template-ambiance";

/* Soft Dust — warm ivory/gold motes drifting upward */
const dustSlots = [
  { left: "6%", size: 3, delay: "0s", duration: "14s", drift: "18px" },
  { left: "14%", size: 2, delay: "2.2s", duration: "16s", drift: "-22px" },
  { left: "22%", size: 4, delay: "0.8s", duration: "12s", drift: "28px" },
  { left: "31%", size: 2.5, delay: "4.1s", duration: "15s", drift: "-14px" },
  { left: "40%", size: 3, delay: "1.5s", duration: "18s", drift: "20px" },
  { left: "48%", size: 2, delay: "5.4s", duration: "13s", drift: "-26px" },
  { left: "56%", size: 3.5, delay: "3.2s", duration: "17s", drift: "12px" },
  { left: "64%", size: 2, delay: "6.8s", duration: "14s", drift: "-18px" },
  { left: "72%", size: 4, delay: "1.1s", duration: "16s", drift: "24px" },
  { left: "80%", size: 2.5, delay: "4.7s", duration: "15s", drift: "-20px" },
  { left: "88%", size: 3, delay: "2.9s", duration: "13s", drift: "16px" },
  { left: "94%", size: 2, delay: "7.3s", duration: "18s", drift: "-12px" },
  { left: "10%", size: 2, delay: "8.1s", duration: "15s", drift: "22px" },
  { left: "38%", size: 3, delay: "9.2s", duration: "14s", drift: "-24px" },
  { left: "68%", size: 2.5, delay: "5.9s", duration: "16s", drift: "14px" },
  { left: "84%", size: 3, delay: "10.4s", duration: "12s", drift: "-16px" },
];

/* Garden Drift — soft botanical leaves floating down */
const leafSlots = [
  { left: "4%", delay: "0.4s", duration: "16s", sway: "36px", spin: "280deg", size: 16 },
  { left: "16%", delay: "2.8s", duration: "14s", sway: "-42px", spin: "360deg", size: 13 },
  { left: "28%", delay: "1.2s", duration: "18s", sway: "28px", spin: "220deg", size: 18 },
  { left: "42%", delay: "4.6s", duration: "15s", sway: "-34px", spin: "400deg", size: 14 },
  { left: "54%", delay: "0.9s", duration: "17s", sway: "48px", spin: "310deg", size: 15 },
  { left: "66%", delay: "3.5s", duration: "13s", sway: "-26px", spin: "250deg", size: 12 },
  { left: "78%", delay: "5.8s", duration: "16s", sway: "32px", spin: "380deg", size: 17 },
  { left: "90%", delay: "2.1s", duration: "14s", sway: "-38px", spin: "290deg", size: 13 },
  { left: "10%", delay: "7.2s", duration: "19s", sway: "22px", spin: "340deg", size: 14 },
  { left: "48%", delay: "6.4s", duration: "15s", sway: "-30px", spin: "260deg", size: 16 },
];

const leafFills = [
  "color-mix(in srgb, var(--ce-sage) 72%, var(--ce-gold))",
  "color-mix(in srgb, var(--ce-sage) 58%, var(--ce-brown))",
  "color-mix(in srgb, var(--ce-gold) 45%, var(--ce-sage))",
  "color-mix(in srgb, var(--ce-rose) 40%, var(--ce-sage))",
  "color-mix(in srgb, var(--ce-sage) 80%, #fff)",
];

function LeafMark({ fill, size }: { fill: string; size: number }) {
  return (
    <svg viewBox="0 0 24 32" width={size} height={(size * 32) / 24} aria-hidden="true">
      <path
        fill={fill}
        opacity="0.78"
        d="M12 1.5 C18 7 22 14 20 22 C18.5 27 14 30.5 12 30.5 C10 30.5 5.5 27 4 22 C2 14 6 7 12 1.5 Z"
      />
      <path
        fill="none"
        stroke="color-mix(in srgb, var(--ce-brown) 35%, transparent)"
        strokeWidth="0.8"
        d="M12 4.5 C12 12 12 20 12 28"
      />
    </svg>
  );
}

function SoftDustEffect() {
  return (
    <>
      {dustSlots.map((slot, index) => (
        <span
          key={`ce-dust-${index}`}
          className="ce-fx-dust"
          style={{
            left: slot.left,
            width: slot.size,
            height: slot.size,
            animationDelay: slot.delay,
            animationDuration: slot.duration,
            ["--drift" as string]: slot.drift,
          }}
        />
      ))}
    </>
  );
}

function GardenDriftEffect() {
  return (
    <>
      {leafSlots.map((slot, index) => (
        <span
          key={`ce-leaf-${index}`}
          className="ce-fx-leaf"
          style={{
            left: slot.left,
            animationDelay: slot.delay,
            animationDuration: slot.duration,
            ["--sway" as string]: slot.sway,
            ["--spin" as string]: slot.spin,
          }}
        >
          <LeafMark fill={leafFills[index % leafFills.length]} size={slot.size} />
        </span>
      ))}
    </>
  );
}

export default function CreamAmbiance({ effect }: { effect: AmbianceEffect }) {
  if (effect === "none") return null;

  return (
    <div className="ce-ambiance" aria-hidden="true">
      {effect === "dust" ? <SoftDustEffect /> : null}
      {effect === "leaves" ? <GardenDriftEffect /> : null}
    </div>
  );
}
