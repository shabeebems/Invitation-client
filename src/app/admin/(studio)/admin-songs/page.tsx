"use client";

import { useEffect, useMemo, useState } from "react";
import { API_URL, fetchSongs, type InvitationSong } from "@/lib/api";
import { authFetch } from "@/lib/auth-fetch";
import { EmptyState, PageHeader, Panel, PrimaryButton, StatusNote } from "@/components/admin/ui";

function formatDuration(ms: number) {
  if (!ms || ms < 1000) return "—";
  const total = Math.round(ms / 1000);
  const minutes = Math.floor(total / 60);
  const seconds = String(total % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export default function SongsPage() {
  const [songs, setSongs] = useState<InvitationSong[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [mode, setMode] = useState<"closed" | "add" | "edit">("closed");
  const [editing, setEditing] = useState<InvitationSong | null>(null);
  const [title, setTitle] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [audioFile, setAudioFile] = useState<File | null>(null);

  const activeCount = useMemo(() => songs.filter((song) => song.isActive).length, [songs]);

  async function loadSongs() {
    try {
      setSongs(await fetchSongs({ credentials: "include" }));
      setError("");
    } catch {
      setError("Could not load songs.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadSongs();
  }, []);

  function openAdd() {
    setEditing(null);
    setTitle("");
    setIsActive(true);
    setAudioFile(null);
    setFormError("");
    setMode("add");
  }

  function openEdit(song: InvitationSong) {
    setEditing(song);
    setTitle(song.title);
    setIsActive(song.isActive);
    setAudioFile(null);
    setFormError("");
    setMode("edit");
  }

  async function saveSong() {
    const trimmed = title.trim();
    if (!trimmed) {
      setFormError("Title is required");
      return;
    }
    if (mode === "add" && !audioFile) {
      setFormError("Audio file is required");
      return;
    }

    setSaving(true);
    setFormError("");

    try {
      const formData = new FormData();
      formData.append("title", trimmed);
      formData.append("isActive", String(isActive));
      if (audioFile) {
        formData.append("audio", audioFile);
      }

      const isEdit = mode === "edit" && editing;
      const response = await authFetch(
        isEdit ? `${API_URL}/api/admin-songs/${editing.id}` : `${API_URL}/api/admin-songs`,
        {
          method: isEdit ? "PUT" : "POST",
          body: formData,
        }
      );
      const data = (await response.json()) as { success?: boolean; message?: string };
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Save failed");
      }

      setMode("closed");
      setEditing(null);
      setAudioFile(null);
      await loadSongs();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save song");
    } finally {
      setSaving(false);
    }
  }

  async function deleteSong(song: InvitationSong) {
    if (!window.confirm(`Delete “${song.title}”? This removes it from the Music list.`)) {
      return;
    }

    try {
      const response = await authFetch(`${API_URL}/api/admin-songs/${song.id}`, {
        method: "DELETE",
      });
      const data = (await response.json()) as { success?: boolean; message?: string };
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Delete failed");
      }
      await loadSongs();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete song");
    }
  }

  return (
    <section>
      <PageHeader
        eyebrow="Catalog"
        title="Music"
        description="Upload songs once. They appear in the Music panel on every template."
        meta={`${activeCount} active`}
        action={<PrimaryButton onClick={openAdd}>Add song</PrimaryButton>}
      />

      {loading ? (
        <StatusNote tone="muted">Loading songs…</StatusNote>
      ) : error ? (
        <StatusNote tone="error">{error}</StatusNote>
      ) : songs.length === 0 ? (
        <EmptyState title="No songs yet" body="Add an MP3 or M4A track to offer music on invitations." />
      ) : (
        <div className="flex flex-col gap-3">
          {songs.map((song) => (
            <Panel key={song.id} className="flex flex-wrap items-center gap-3 px-4 py-4 sm:gap-4 sm:px-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#111827] text-white">
                ♪
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#111827]">{song.title}</p>
                <p className="mt-0.5 text-xs text-zinc-500">
                  {formatDuration(song.durationMs)} · {song.isActive ? "Active" : "Hidden"}
                </p>
              </div>
              <audio controls preload="none" src={song.url} className="h-8 max-w-[220px]" />
              <button
                type="button"
                className="rounded-xl px-3 py-2 text-sm font-semibold text-[#111827] hover:bg-[#f4f5f7]"
                onClick={() => openEdit(song)}
              >
                Edit
              </button>
              <button
                type="button"
                className="rounded-xl px-3 py-2 text-sm font-semibold text-[#b42318] hover:bg-[#fdecea]"
                onClick={() => void deleteSong(song)}
              >
                Delete
              </button>
            </Panel>
          ))}
        </div>
      )}

      {mode !== "closed" ? (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/40 p-3 sm:items-center">
          <Panel className="w-full max-w-md p-5">
            <h2 className="text-lg font-semibold text-[#111827]">
              {mode === "add" ? "Add song" : "Edit song"}
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              This song will be available in every template Music panel.
            </p>

            <label className="mt-4 block text-sm font-medium text-[#111827]">
              Title
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#e6e8ec] px-3 py-2.5 text-sm outline-none focus:border-[#111827]"
                placeholder="e.g. Soft Piano Welcome"
              />
            </label>

            <label className="mt-3 block text-sm font-medium text-[#111827]">
              Audio file {mode === "edit" ? "(optional replace)" : ""}
              <input
                type="file"
                accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg"
                className="mt-1.5 block w-full text-sm"
                onChange={(event) => setAudioFile(event.target.files?.[0] || null)}
              />
            </label>

            <label className="mt-3 flex items-center gap-2 text-sm text-[#111827]">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(event) => setIsActive(event.target.checked)}
              />
              Active in Music lists
            </label>

            {formError ? <p className="mt-3 text-sm text-[#b42318]">{formError}</p> : null}

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-zinc-600 hover:bg-[#f4f5f7]"
                onClick={() => setMode("closed")}
                disabled={saving}
              >
                Cancel
              </button>
              <PrimaryButton onClick={() => void saveSong()} disabled={saving}>
                {saving ? "Saving…" : "Save song"}
              </PrimaryButton>
            </div>
          </Panel>
        </div>
      ) : null}
    </section>
  );
}
