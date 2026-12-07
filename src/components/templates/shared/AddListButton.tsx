"use client";

import "@/components/templates/shared/add-list-button.css";

function listAddLabel(label: string, count: number, max: number): string {
  return `${label} (${count}/${max})`;
}

/**
 * Shared list-add control: shows current/max count and disables at the limit.
 * Keeps each template's button look via `className`.
 */
export default function AddListButton({
  className = "",
  label,
  count,
  max,
  onClick,
}: {
  className?: string;
  label: string;
  count: number;
  max: number;
  onClick: () => void;
}) {
  const atMax = count >= max;
  const text = listAddLabel(label, count, max);

  return (
    <button
      type="button"
      className={`invite-add-list ${className}`.trim()}
      onClick={onClick}
      disabled={atMax}
      aria-label={text}
    >
      {text}
    </button>
  );
}
