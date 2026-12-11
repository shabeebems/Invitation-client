"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";

/**
 * Shown when the user starts a template they already have as an unpaid draft.
 */
export default function ExistingDraftModal({
  invitationName,
  onContinue,
  onCreateNew,
}: {
  invitationName: string;
  onContinue: () => void;
  onCreateNew: () => void;
}) {
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onCreateNew();
      }
    }

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onCreateNew]);

  return createPortal(
    <div
      className="fixed inset-0 z-[13000] flex items-end justify-center bg-black/55 p-3 backdrop-blur-[2px] sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onCreateNew();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="existing-draft-title"
        className="w-full max-w-md rounded-2xl bg-[#fffdf8] p-5 font-sans text-[#1c1712] normal-case tracking-normal shadow-[0_24px_60px_-20px_rgba(0,0,0,0.6)] sm:p-6"
      >
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#f3ebe0] text-[#7a5c2e]">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true">
            <path
              d="M7 4.5h7.2L19 9.3V19a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 6 19V6A1.5 1.5 0 0 1 7.5 4.5"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <path d="M14 4.5V9h4.8" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M9 13h6M9 16.5h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        </div>

        <h2 id="existing-draft-title" className="text-center text-lg font-semibold">
          You already have a draft
        </h2>
        <p className="mt-2 text-center text-[14px] leading-6 text-[#6b6560]">
          <span className="font-semibold text-[#1c1712]">{invitationName}</span> is still unfinished and
          not published. Continue editing it, or start a fresh invitation from this template.
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onContinue}
            className="inline-flex h-11 items-center justify-center rounded-full bg-[#1c1712] px-5 text-[14px] font-semibold text-[#fff8ef] transition-opacity hover:opacity-90"
          >
            Continue draft
          </button>
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex h-11 items-center justify-center rounded-full border border-[#ddd1bb] bg-transparent px-5 text-[14px] font-medium text-[#1c1712] transition-colors hover:bg-[#f4eee4]"
          >
            Create new invitation
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
