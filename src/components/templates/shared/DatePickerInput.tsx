"use client";

import { useRef, type InputHTMLAttributes } from "react";
import { minDatetimeLocal } from "@/lib/event-date";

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
  "type" | "value" | "onChange" | "min"
> & {
  value: string;
  onChange: (value: string) => void;
  min?: string;
};

/** datetime-local that only changes via the calendar UI — keyboard typing is blocked. */
export default function DatePickerInput({
  value,
  onChange,
  min,
  className,
  onClick,
  ...rest
}: DatePickerInputProps) {
  const ref = useRef<HTMLInputElement>(null);

  return (
    <input
      {...rest}
      ref={ref}
      type="datetime-local"
      className={className}
      min={min ?? minDatetimeLocal()}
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
  );
}
