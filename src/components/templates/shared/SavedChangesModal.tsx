"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";

export default function SavedChangesModal({
  destinationLabel,
  saving = false,
  saveError = "",
  onKeepEditing,
  onConfirmLeave,
}: {
  destinationLabel: string;
  saving?: boolean;
  saveError?: string;
  onKeepEditing: () => void;
  onConfirmLeave: () => void;
}) {
  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onKeepEditing();
      }
    }

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [onKeepEditing]);

  const title = saving
    ? "Saving your changes…"
    : saveError
      ? "Could not finish saving"
      : "Your changes are saved";

  const body = saving
    ? "Please wait a moment. Your edits are being stored."
    : saveError
      ? saveError
      : `Everything you edited is stored. Open ${destinationLabel} anytime to review this invitation.`;

  return createPortal(
    <div
      className="fixed inset-0 z-[13000] flex items-end justify-center bg-black/55 p-3 backdrop-blur-[2px] sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onKeepEditing();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="saved-changes-title"
        className="w-full max-w-md rounded-2xl bg-[#fffdf8] p-5 font-sans text-[#1c1712] normal-case tracking-normal shadow-[0_24px_60px_-20px_rgba(0,0,0,0.6)] sm:p-6"
      >
        <div
          className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full ${
            saveError ? "bg-[#fdecea] text-[#b42318]" : "bg-[#e8f5e9] text-[#1b7a45]"
          }`}
        >
          {saving ? (
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
          ) : (
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" />
              <path
                d="m8.2 12.2 2.6 2.6 5-5.2"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </div>

        <h2 id="saved-changes-title" className="text-center text-lg font-semibold">
          {title}
        </h2>
        <p className="mt-2 text-center text-[14px] leading-6 text-[#6b6560]">{body}</p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onConfirmLeave}
            disabled={saving}
            className="inline-flex h-11 items-center justify-center rounded-full bg-[#1c1712] px-5 text-[14px] font-semibold text-[#fff8ef] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Go to {destinationLabel}
          </button>
          <button
            type="button"
            onClick={onKeepEditing}
            className="inline-flex h-11 items-center justify-center rounded-full border border-[#ddd1bb] bg-transparent px-5 text-[14px] font-medium text-[#1c1712] transition-colors hover:bg-[#f4eee4]"
          >
            Keep editing
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
