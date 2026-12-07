"use client";

import { useEffect, useRef, useState } from "react";
import "./add-item-modal.css";

// ─── Field config ────────────────────────────────────────────────────────────

export type FieldDef =
  | { type: "text"; key: string; label: string; placeholder?: string; required?: boolean }
  | { type: "textarea"; key: string; label: string; placeholder?: string; required?: boolean }
  | { type: "image"; key: string; label: string; optional?: boolean };

export type AddItemModalConfig = {
  /** Title shown at the top of the modal */
  title: string;
  /** Label on the submit button */
  submitLabel?: string;
  /** Field definitions in display order */
  fields: FieldDef[];
};

// ─── Types ───────────────────────────────────────────────────────────────────

type FormValues = Record<string, string>;

export type AddItemResult = {
  values: FormValues;
  imageFile?: File;
};

// ─── Component ───────────────────────────────────────────────────────────────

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
  const [imagePreview, setImagePreview] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const firstInputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset form whenever modal opens
  useEffect(() => {
    if (open) {
      setValues({});
      setImageFile(null);
      setImagePreview("");
      setSubmitting(false);
      setError("");
      setTimeout(() => {
        if (firstInputRef.current) firstInputRef.current.focus();
      }, 60);
    }
  }, [open]);

  // Cleanup preview URL
  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  if (!open) return null;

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

    // Validate required text fields
    for (const f of config.fields) {
      if (f.type !== "image" && f.required !== false) {
        const v = (values[f.key] || "").trim();
        if (!v) {
          setError(`Please fill in "${f.label}"`);
          return;
        }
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
    <div className="aim-backdrop" onClick={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="aim-sheet" role="dialog" aria-modal="true" aria-label={config.title}>
        <div className="aim-header">
          <h2 className="aim-title">{config.title}</h2>
          <button type="button" className="aim-close" onClick={onCancel} aria-label="Close">
            ✕
          </button>
        </div>

        <form className="aim-form" onSubmit={handleSubmit}>
          {config.fields.map((field) => {
            if (field.type === "image") {
              return (
                <div key={field.key} className="aim-field">
                  <label className="aim-label">
                    {field.label}
                    {field.optional && <span className="aim-optional"> (optional)</span>}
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
                      <span className="aim-file-btn">📷 Choose Photo</span>
                    </label>
                  )}
                </div>
              );
            }

            const isFirst = !firstInputAssigned;
            firstInputAssigned = true;

            if (field.type === "textarea") {
              return (
                <div key={field.key} className="aim-field">
                  <label className="aim-label" htmlFor={`aim-${field.key}`}>
                    {field.label}
                  </label>
                  <textarea
                    id={`aim-${field.key}`}
                    className="aim-textarea"
                    placeholder={field.placeholder}
                    value={values[field.key] || ""}
                    rows={3}
                    ref={isFirst ? (el) => { firstInputRef.current = el; } : undefined}
                    onChange={(e) => handleValue(field.key, e.target.value)}
                  />
                </div>
              );
            }

            return (
              <div key={field.key} className="aim-field">
                <label className="aim-label" htmlFor={`aim-${field.key}`}>
                  {field.label}
                </label>
                <input
                  id={`aim-${field.key}`}
                  type="text"
                  className="aim-input"
                  placeholder={field.placeholder}
                  value={values[field.key] || ""}
                  ref={isFirst ? (el) => { firstInputRef.current = el; } : undefined}
                  onChange={(e) => handleValue(field.key, e.target.value)}
                />
              </div>
            );
          })}

          {error && <p className="aim-error">{error}</p>}

          <div className="aim-actions">
            <button type="button" className="aim-btn-cancel" onClick={onCancel} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="aim-btn-submit" disabled={submitting}>
              {submitting ? "Adding…" : (config.submitLabel || "Add")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
