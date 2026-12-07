"use client";

import { useEffect, useRef, useState } from "react";
import "./add-item-modal.css";

export type FieldDef =
  | { type: "text"; key: string; label: string; placeholder?: string; required?: boolean }
  | { type: "textarea"; key: string; label: string; placeholder?: string; required?: boolean }
  | { type: "time"; key: string; label: string; required?: boolean }
  | { type: "date"; key: string; label: string; required?: boolean }
  | { type: "year"; key: string; label: string; required?: boolean }
  | { type: "image"; key: string; label: string; optional?: boolean };

export type AddItemModalConfig = {
  title: string;
  submitLabel?: string;
  fields: FieldDef[];
};

type FormValues = Record<string, string>;

export type AddItemResult = {
  values: FormValues;
  imageFile?: File;
};

const YEAR_OPTIONS: string[] = (() => {
  const current = new Date().getFullYear();
  const years: string[] = [];
  for (let y = current + 2; y >= current - 80; y--) years.push(String(y));
  return years;
})();

const TIME_OPTIONS: string[] = (() => {
  const options: string[] = [];
  for (const period of ["AM", "PM"] as const) {
    for (let h = 0; h < 12; h++) {
      const hour = h === 0 ? 12 : h;
      for (let m = 0; m < 60; m += 15) {
        options.push(`${hour}:${String(m).padStart(2, "0")} ${period}`);
      }
    }
  }
  return options;
})();

function OptionsSelect({
  id,
  value,
  ariaLabel,
  placeholder,
  options,
  onChange,
  inputRef,
}: {
  id: string;
  value: string;
  ariaLabel: string;
  placeholder: string;
  options: string[];
  onChange: (next: string) => void;
  inputRef?: (el: HTMLSelectElement | null) => void;
}) {
  return (
    <select
      id={id}
      className="aim-input aim-select"
      aria-label={ariaLabel}
      value={value}
      ref={inputRef}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

function RequiredMark() {
  return (
    <span className="aim-required" aria-hidden="true">
      *
    </span>
  );
}

export default function AddItemModal({
  open,
  config,
  onCancel,
  onSubmit,
}: {
  open: boolean;
  config: AddItemModalConfig;
  onCancel: () => void;
  onSubmit: (result: AddItemResult) => void | Promise<void>;
}) {
  const [values, setValues] = useState<FormValues>({});
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const firstInputRef = useRef<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setValues({});
    setImageFile(null);
    setImagePreview("");
    setSubmitting(false);
    setError("");
    const timer = window.setTimeout(() => firstInputRef.current?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  if (!open) return null;

  function blockOutside(e: React.SyntheticEvent) {
    e.preventDefault();
    e.stopPropagation();
  }

  function stopBubble(e: React.SyntheticEvent) {
    e.stopPropagation();
  }

  function handleValue(key: string, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    for (const f of config.fields) {
      if (f.type === "image") {
        if (!f.optional && !imageFile) {
          setError(`Please add a "${f.label}"`);
          return;
        }
        continue;
      }
      if (f.required !== false && !(values[f.key] || "").trim()) {
        setError(`Please fill in "${f.label}"`);
        return;
      }
    }

    setSubmitting(true);
    try {
      await onSubmit({ values, imageFile: imageFile ?? undefined });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  let firstInputAssigned = false;

  return (
    <div
      className="aim-backdrop"
      role="presentation"
      onClick={blockOutside}
      onPointerDown={blockOutside}
    >
      <div
        className="aim-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={config.title}
        onClick={stopBubble}
        onPointerDown={stopBubble}
      >
        <div className="aim-header">
          <h2 className="aim-title">{config.title}</h2>
          <button type="button" className="aim-close" onClick={onCancel} aria-label="Close">
            ✕
          </button>
        </div>

        <form className="aim-form" onSubmit={handleSubmit}>
          {config.fields.map((field) => {
            if (field.type === "image") {
              const required = !field.optional;
              return (
                <div key={field.key} className="aim-field">
                  <label className="aim-label">
                    {field.label}
                    {required ? <RequiredMark /> : null}
                  </label>
                  {imagePreview ? (
                    <div className="aim-img-preview">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imagePreview} alt="Preview" />
                      <button
                        type="button"
                        className="aim-img-remove"
                        onClick={() => {
                          URL.revokeObjectURL(imagePreview);
                          setImagePreview("");
                          setImageFile(null);
                          if (fileInputRef.current) fileInputRef.current.value = "";
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <label className="aim-file-label">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="aim-file-input"
                        onChange={handleImageChange}
                      />
                      <span className="aim-file-btn">Choose Photo</span>
                    </label>
                  )}
                </div>
              );
            }

            const isFirst = !firstInputAssigned;
            firstInputAssigned = true;
            const required = field.required !== false;
            const label = (
              <label className="aim-label" htmlFor={`aim-${field.key}`}>
                {field.label}
                {required ? <RequiredMark /> : null}
              </label>
            );
            const bindFirst = isFirst
              ? (el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null) => {
                  firstInputRef.current = el;
                }
              : undefined;

            if (field.type === "textarea") {
              return (
                <div key={field.key} className="aim-field">
                  {label}
                  <textarea
                    id={`aim-${field.key}`}
                    className="aim-textarea"
                    placeholder={field.placeholder}
                    value={values[field.key] || ""}
                    rows={3}
                    ref={bindFirst}
                    onChange={(e) => handleValue(field.key, e.target.value)}
                  />
                </div>
              );
            }

            if (field.type === "time") {
              return (
                <div key={field.key} className="aim-field">
                  {label}
                  <OptionsSelect
                    id={`aim-${field.key}`}
                    value={values[field.key] || ""}
                    ariaLabel={field.label}
                    placeholder="Select time"
                    options={TIME_OPTIONS}
                    onChange={(next) => handleValue(field.key, next)}
                    inputRef={bindFirst}
                  />
                </div>
              );
            }

            if (field.type === "year") {
              return (
                <div key={field.key} className="aim-field">
                  {label}
                  <OptionsSelect
                    id={`aim-${field.key}`}
                    value={values[field.key] || ""}
                    ariaLabel={field.label}
                    placeholder="Select year"
                    options={YEAR_OPTIONS}
                    onChange={(next) => handleValue(field.key, next)}
                    inputRef={bindFirst}
                  />
                </div>
              );
            }

            if (field.type === "date") {
              return (
                <div key={field.key} className="aim-field">
                  {label}
                  <input
                    id={`aim-${field.key}`}
                    type="date"
                    className="aim-input aim-date"
                    value={values[field.key] || ""}
                    ref={bindFirst}
                    onChange={(e) => handleValue(field.key, e.target.value)}
                  />
                </div>
              );
            }

            return (
              <div key={field.key} className="aim-field">
                {label}
                <input
                  id={`aim-${field.key}`}
                  type="text"
                  className="aim-input"
                  placeholder={field.placeholder}
                  value={values[field.key] || ""}
                  ref={bindFirst}
                  onChange={(e) => handleValue(field.key, e.target.value)}
                />
              </div>
            );
          })}

          {error ? <p className="aim-error">{error}</p> : null}

          <div className="aim-actions">
            <button type="button" className="aim-btn-cancel" onClick={onCancel} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="aim-btn-submit" disabled={submitting}>
              {submitting ? "Adding…" : config.submitLabel || "Add"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
