"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createWork,
  fetchWorks,
  invitationEditHref,
  isInvitationLive,
  type InvitationTemplate,
  type TemplateContent,
} from "@/lib/api";
import { cormorant } from "@/lib/fonts";
import {
  eventDateError,
  eventDateRangeHint,
  formatEventDateDisplay,
  maxDatetimeLocal,
  minDatetimeLocal,
  partsFromEventDate,
} from "@/lib/event-date";
import { markNavigationStart } from "@/lib/navigation-busy";
import { maxForContentField } from "@/lib/content-limits";
import ExistingDraftModal from "@/components/landing/ExistingDraftModal";
import BrandLoader from "@/components/brand/BrandLoader";

type DetailField = {
  key: keyof TemplateContent;
  label: string;
  required?: boolean;
  type?: "text" | "datetime-local" | "tel";
  readOnly?: boolean;
  hint?: string;
  placeholder?: string;
};

const PHONE_FIELD: DetailField = {
  key: "contactPhone",
  label: "Mobile number",
  type: "tel",
  required: true,
  placeholder: "e.g. +91 98765 43210",
};

function isValidPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  return /^\+?[\d\s()-]+$/.test(value) && digits.length >= 7 && digits.length <= 15;
}

const WEEKDAY_FIELD: DetailField = {
  key: "weekday",
  label: "Weekday",
  readOnly: true,
  placeholder: "Filled from the date",
};

const DATE_FIELD: DetailField = {
  key: "eventDateIso",
  label: "Event date and time",
  type: "datetime-local",
  required: true,
};

function detailFieldsFor(categoryName: string): DetailField[] {
  if (/house\s*warm/i.test(categoryName)) {
    return [
      { key: "hostNames", label: "Host names", required: true, placeholder: "e.g. Rahul & Priya" },
      { key: "houseName", label: "House name", required: true, placeholder: "e.g. Sandalwood Terrace" },
      DATE_FIELD,
      WEEKDAY_FIELD,
      { key: "addressFull", label: "Full address", placeholder: "House, street and area" },
      { key: "venueCity", label: "City", placeholder: "e.g. Kozhikode" },
      {
        key: "mapsUrl",
        label: "Map link",
        placeholder: "Paste a Google Maps link",
      },
      PHONE_FIELD,
    ];
  }

  if (/wedding|nikah|engag/i.test(categoryName)) {
    return [
      { key: "groomName", label: "Groom name", required: true, placeholder: "Enter groom's name" },
      { key: "brideName", label: "Bride name", required: true, placeholder: "Enter bride's name" },
      DATE_FIELD,
      WEEKDAY_FIELD,
      { key: "venueName", label: "Venue", required: true, placeholder: "e.g. Grand Palace Hall" },
      { key: "venueCity", label: "City", placeholder: "e.g. Kozhikode" },
      {
        key: "mapsUrl",
        label: "Map link",
        placeholder: "Paste a Google Maps link",
      },
      PHONE_FIELD,
    ];
  }

  return [
    { key: "hostNames", label: "Host / celebrant names", required: true, placeholder: "Enter names" },
    DATE_FIELD,
    WEEKDAY_FIELD,
    { key: "venueName", label: "Venue", required: true, placeholder: "e.g. Grand Palace Hall" },
    { key: "venueCity", label: "City", placeholder: "e.g. Kozhikode" },
    {
      key: "mapsUrl",
      label: "Map link",
      placeholder: "Paste a Google Maps link",
    },
    PHONE_FIELD,
  ];
}

const inputClass =
  "mt-1.5 h-10 w-full rounded-md border border-[#ddd1bb] bg-[#fffdf8] px-3 text-sm text-[#173a2c] outline-none transition-[border-color,box-shadow] placeholder:text-[#b7b9b1] focus:border-[#173a2c] focus:shadow-[0_0_0_3px_rgba(23,58,44,0.1)]";

function EventDateField({
  label,
  required,
  value,
  onChange,
}: {
  label: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  function openPicker() {
    const input = inputRef.current;
    if (!input) {
      return;
    }

    try {
      if (typeof input.showPicker === "function") {
        void input.showPicker();
        return;
      }
    } catch {
      // Fall through when the browser blocks showPicker outside a direct gesture.
    }

    input.focus();
    input.click();
  }

  return (
    <span className="relative mt-1.5 block">
      <button
        type="button"
        className={`${inputClass} mt-0 flex w-full cursor-pointer items-center text-left ${
          value ? "text-[#173a2c]" : "text-[#b7b9b1]"
        }`}
        onClick={openPicker}
        aria-label={label}
      >
        {formatEventDateDisplay(value) || "Choose date and time"}
      </button>
      <input
        ref={inputRef}
        required={required}
        type="datetime-local"
        min={minDatetimeLocal()}
        max={maxDatetimeLocal()}
        value={value}
        inputMode="none"
        autoComplete="off"
        onKeyDown={(event) => event.preventDefault()}
        onPaste={(event) => event.preventDefault()}
        onBeforeInput={(event) => event.preventDefault()}
        onChange={(event) => onChange(event.target.value)}
        tabIndex={-1}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
      />
      <span className="mt-1 block text-[11px] font-normal leading-tight text-[#8d8f87]">
        {eventDateRangeHint()}
      </span>
    </span>
  );
}

function newestDraftFirst(a: InvitationTemplate, b: InvitationTemplate) {
  const aTime = Date.parse(a.updatedAt || a.createdAt || "") || 0;
  const bTime = Date.parse(b.updatedAt || b.createdAt || "") || 0;
  return bTime - aTime;
}

export default function UseTemplateForm({ template }: { template: InvitationTemplate }) {
  const router = useRouter();
  const categoryName = template.categoryName || "";
  const fields = useMemo(() => detailFieldsFor(categoryName), [categoryName]);
  const [name, setName] = useState("");
  const [details, setDetails] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [checkingDrafts, setCheckingDrafts] = useState(true);
  const [existingDraft, setExistingDraft] = useState<InvitationTemplate | null>(null);
  const [useExistingPrompt, setUseExistingPrompt] = useState(false);

  useEffect(() => {
    let cancelled = false;

    void fetchWorks({ credentials: "include" })
      .then((works) => {
        if (cancelled) {
          return;
        }

        const draft =
          works
            .filter((work) => work.templateId === template.id && !isInvitationLive(work))
            .sort(newestDraftFirst)[0] || null;

        setExistingDraft(draft);
        setUseExistingPrompt(Boolean(draft));
        setCheckingDrafts(false);
      })
      .catch(() => {
        if (!cancelled) {
          setCheckingDrafts(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [template.id]);

  function continueExistingDraft() {
    if (!existingDraft) {
      return;
    }

    markNavigationStart();
    router.push(invitationEditHref(existingDraft, "customer"));
  }

  function setEventDate(value: string) {
    if (value) {
      const dateError = eventDateError(value);
      if (dateError) {
        setError(dateError);
        return;
      }
    }

    setError("");
    const derived = partsFromEventDate(value, categoryName);
    setDetails((current) => ({
      ...current,
      eventDateIso: value,
      weekday: derived.weekday,
    }));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();

    if (submitting) {
      return;
    }

    if (!name.trim()) {
      setError("Invitation title is required");
      return;
    }

    for (const field of fields) {
      if (field.required && !String(details[field.key] || "").trim()) {
        setError(`${field.label} is required`);
        return;
      }
    }

    if (details.eventDateIso) {
      const dateError = eventDateError(details.eventDateIso);
      if (dateError) {
        setError(dateError);
        return;
      }
    }

    if (!isValidPhone(String(details.contactPhone || "").trim())) {
      setError("Enter a valid mobile number");
      return;
    }

    setError("");
    setSubmitting(true);

    const payload: Record<string, string> = {};

    for (const field of fields) {
      if (field.readOnly) {
        continue;
      }

      const value = String(details[field.key] || "").trim();
      if (!value) {
        continue;
      }

      payload[field.key] =
        field.type === "datetime-local" && value && !value.endsWith("Z")
          ? new Date(value).toISOString()
          : value;
    }

    const derived = partsFromEventDate(details.eventDateIso || "", categoryName);
    if (derived.weekday) {
      payload.weekday = derived.weekday;
      payload.day = derived.day;
      payload.monthYear = derived.monthYear;
      payload.time = derived.time;
    }

    try {
      const work = await createWork({
        name: name.trim(),
        categoryId: template.categoryId,
        templateId: template.id,
        selectedThemeId: template.selectedThemeId,
        details: payload,
      });

      markNavigationStart();
      router.push(invitationEditHref(work, "customer"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create invitation");
      setSubmitting(false);
    }
  }

  if (checkingDrafts) {
    return <BrandLoader variant="inline" label="Checking invitations" />;
  }

  return (
    <form onSubmit={(event) => void onSubmit(event)} noValidate>
      {useExistingPrompt && existingDraft ? (
        <ExistingDraftModal
          invitationName={existingDraft.name || template.name}
          onContinue={continueExistingDraft}
          onCreateNew={() => setUseExistingPrompt(false)}
        />
      ) : null}

      <p className="text-xs font-medium text-[#8d8f87]">
        Step 1 of 2 · {template.categoryName || "Invitation"}
      </p>
      <h1 className={`${cormorant.className} mt-1.5 text-[2.1rem] leading-tight font-semibold text-[#173a2c]`}>
        A few details first
      </h1>
      <p className="mt-2 text-sm leading-6 text-[#686d65]">
        These go onto <span className="font-semibold text-[#173a2c]">{template.name}</span>. Next, you can edit
        every detail and publish when ready.
      </p>

      <div className="mt-7 border-t border-[#e5dac7] pt-6">
        <label className="block text-[13px] font-medium text-[#3a4a40]">
          Invitation title<span className="text-[#8a2c33]"> *</span>
          <input
            required
            maxLength={80}
            value={name}
            onChange={(event) => setName(event.target.value.slice(0, 80))}
            className={inputClass}
            placeholder="Give this invitation a name"
            disabled={submitting}
          />
        </label>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {fields.map((field) => (
            <label
              key={field.key}
              className={`block text-[13px] font-medium text-[#3a4a40] ${
                field.key === "addressFull" || field.key === "mapsUrl" ? "sm:col-span-2" : ""
              }`}
            >
              <span className="flex items-baseline justify-between gap-2">
                <span>
                  {field.label}
                  {field.required ? <span className="text-[#8a2c33]"> *</span> : null}
                </span>
                {field.hint ? <span className="text-[11px] font-normal text-[#8d8f87]">{field.hint}</span> : null}
              </span>
              {field.type === "datetime-local" ? (
                <EventDateField
                  label={field.label}
                  required={field.required}
                  value={details[field.key] || ""}
                  onChange={setEventDate}
                />
              ) : (
                <input
                  required={field.required}
                  readOnly={field.readOnly}
                  disabled={submitting}
                  type={field.type || "text"}
                  inputMode={field.type === "tel" ? "tel" : undefined}
                  autoComplete={field.type === "tel" ? "tel" : undefined}
                  maxLength={maxForContentField(field.key)}
                  placeholder={field.placeholder}
                  value={details[field.key] || ""}
                  onChange={(event) => {
                    const max = maxForContentField(field.key);
                    setDetails((current) => ({
                      ...current,
                      [field.key]: event.target.value.slice(0, max),
                    }));
                  }}
                  className={`${inputClass} ${
                    field.readOnly
                      ? "cursor-default border-[#e5dac7] bg-[#efe8da] text-[#686d65] focus:border-[#e5dac7] focus:shadow-none"
                      : ""
                  }`}
                />
              )}
            </label>
          ))}
        </div>

        {error ? (
          <p className="mt-4 text-[13px] text-[#8a2c33]" role="alert">
            {error}
          </p>
        ) : null}
      </div>

      <div className="mt-7 flex flex-col-reverse gap-4 border-t border-[#e5dac7] pt-5 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/#templates"
          className="text-center text-[13px] font-semibold text-[#686d65] underline-offset-4 hover:text-[#173a2c] hover:underline sm:text-left"
        >
          Back to templates
        </Link>
        <button
          type="submit"
          disabled={submitting}
          className="h-10 rounded-md bg-[#173a2c] px-5 text-[13px] font-semibold text-[#fbf6ea] transition-colors hover:bg-[#245440] disabled:cursor-wait disabled:opacity-70"
        >
          {submitting ? "Creating…" : "Continue to editor"}
        </button>
      </div>
    </form>
  );
}
