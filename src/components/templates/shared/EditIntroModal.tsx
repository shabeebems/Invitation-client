"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";

/** Shown every time before edit mode unlocks, so users know they can click to edit. */
export default function EditIntroModal({ onContinue }: { onContinue: () => void }) {
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Enter" || event.key === "Escape") {
        onContinue();
      }
    }

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onContinue]);

  return createPortal(
    <div className="fixed inset-0 z-[13000] flex items-end justify-center bg-black/55 p-3 backdrop-blur-[2px] sm:items-center sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-intro-title"
        className="w-full max-w-md rounded-2xl bg-[#fffdf8] p-5 font-sans text-[#1c1712] normal-case tracking-normal shadow-[0_24px_60px_-20px_rgba(0,0,0,0.6)] sm:p-6"
      >
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#f3ebe0] text-[#7a5c2e]">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true">
            <path
              d="M4 20h4.2L18.8 9.4a2.1 2.1 0 0 0 0-3L17.6 5.2a2.1 2.1 0 0 0-3 0L4 15.8V20Z"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <path d="m13.8 6.4 3.8 3.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        </div>

        <h2 id="edit-intro-title" className="text-center text-lg font-semibold">
          Click anywhere to edit
        </h2>
        <p className="mt-2 text-center text-[14px] leading-6 text-[#6b6560]">
          Your invitation is live under your fingertips. Click any name, date, line of text, or photo to
          personalize it instantly — then shape the look from the bar below with themes, sections,
          effects, and music.
        </p>

        <button
          type="button"
          onClick={onContinue}
          className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-full bg-[#1c1712] px-5 text-[14px] font-semibold text-[#fff8ef] transition-opacity hover:opacity-90"
        >
          Start creating
        </button>
      </div>
    </div>,
    document.body
  );
}
