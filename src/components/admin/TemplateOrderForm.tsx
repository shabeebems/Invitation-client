"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { saveTemplateOrder } from "@/lib/api";

const inputClass =
  "mt-1 h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-900 tabular-nums outline-none focus:border-[#111827]";

export default function TemplateOrderForm({
  slug,
  sortOrder = 0,
}: {
  slug: string;
  sortOrder?: number;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(String(sortOrder));
  const [order, setOrder] = useState(saved);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const dirty = order !== saved;

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const nextOrder = Number(order);

    if (!Number.isInteger(nextOrder) || nextOrder < 0) {
      setNote({ ok: false, text: "Use a whole number of 0 or more." });
      return;
    }

    setSaving(true);
    setNote(null);

    try {
      const result = await saveTemplateOrder(slug, nextOrder);
      const next = String(result.sortOrder ?? nextOrder);
      setSaved(next);
      setOrder(next);
      setNote({ ok: true, text: "Saved" });
      router.refresh();
    } catch (error) {
      setNote({ ok: false, text: error instanceof Error ? error.message : "Could not save order" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-4 border-t border-zinc-100 pt-4" noValidate>
      <p className="text-xs font-semibold tracking-wide text-zinc-400 uppercase">Order</p>
      <p className="mt-1 text-[11px] leading-4 text-zinc-400">Lower numbers show first on the home page.</p>
      <label className="mt-2 block text-xs font-medium text-zinc-500">
        Position
        <input
          type="number"
          inputMode="numeric"
          min={0}
          step={1}
          value={order}
          onChange={(event) => setOrder(event.target.value)}
          className={inputClass}
        />
      </label>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <span className={`min-w-0 flex-1 text-xs ${note?.ok ? "text-emerald-700" : "text-red-600"}`} role="status">
          {note?.text}
        </span>
        <button
          type="submit"
          disabled={saving || !dirty}
          className="shrink-0 rounded-full bg-[#111827] px-4 py-1.5 text-xs font-semibold text-white hover:bg-black disabled:opacity-40"
        >
          {saving ? "Saving…" : "Save order"}
        </button>
      </div>
    </form>
  );
}
