"use client";

import { useRef, type CSSProperties, type InputHTMLAttributes } from "react";
import { eventDateRangeHint, maxDatetimeLocal, minDatetimeLocal } from "@/lib/event-date";

/** Small explanation of why some dates are disabled in the picker. */
export function EventDateHint({
  createdAt,
  className,
  style,
}: {
  createdAt?: string | null;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <small
      className={className ?? "event-date-hint"}
      style={{
        display: "block",
        marginTop: 6,
        fontSize: "0.72rem",
        lineHeight: 1.4,
        letterSpacing: "normal",
        textTransform: "none",
        fontWeight: 400,
        opacity: 0.8,
        textAlign: "center",
        ...style,
      }}
    >
      {eventDateRangeHint(createdAt)}
    </small>
  );
}

/** Open the native datetime picker when supported. */
export function openNativeDatePicker(input: HTMLInputElement | null) {
  if (!input) {
    return;
  }

  try {
    if (typeof input.showPicker === "function") {
      void input.showPicker();
      return;
    }
  } catch {
    // Fall through when the browser blocks showPicker.
  }

  input.focus();
  input.click();
}

type DatePickerInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "value" | "onChange" | "min" | "max"
> & {
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  /** Invitation createdAt — caps the picker at createdAt + 6 months. */
  createdAt?: string | null;
  /** Show the "why are some dates disabled" hint under the input (default true). */
  hint?: boolean;
};

/** datetime-local that only changes via the calendar UI — keyboard typing is blocked. */
export default function DatePickerInput({
  value,
  onChange,
  min,
  max,
  createdAt,
  hint = true,
  className,
  onClick,
  ...rest
}: DatePickerInputProps) {
  const ref = useRef<HTMLInputElement>(null);

  return (
    <>
    <input
      {...rest}
      ref={ref}
      type="datetime-local"
      className={className}
      min={min ?? minDatetimeLocal()}
      max={max ?? maxDatetimeLocal(createdAt)}
      value={value}
      inputMode="none"
      autoComplete="off"
      onKeyDown={(event) => event.preventDefault()}
      onPaste={(event) => event.preventDefault()}
      onBeforeInput={(event) => event.preventDefault()}
      onClick={(event) => {
        onClick?.(event);
        openNativeDatePicker(ref.current);
      }}
      onChange={(event) => onChange(event.target.value)}
    />
    {hint ? <EventDateHint createdAt={createdAt} /> : null}
    </>
  );
}
