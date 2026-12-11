"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import PublishPaymentModal from "@/components/landing/PublishPaymentModal";
import EditIntroModal from "@/components/templates/shared/EditIntroModal";
import type { LayoutOption } from "@/components/templates/shared/LayoutPicker";
import { normalizeLayoutId } from "@/components/templates/shared/LayoutPicker";
import { ROYAL_AMBIANCE_EFFECTS, type AmbianceEffect } from "@/lib/template-ambiance";
import type { SectionDef } from "@/lib/template-sections";
import {
  deleteMyWorkSong,
  fetchMyWorkSong,
  fetchSongs,
  MAX_USER_SONG_BYTES,
  saveInvitationTheme,
  toUserSongSelectionId,
  uploadMyWorkSong,
  type InvitationSong,
  type InvitationSource,
  type InvitationTheme,
  type UserInvitationSong,
} from "@/lib/api";
import { playInvitationMusicSelection } from "@/components/templates/shared/invitationMusic";
import "./shared/edit-dock.css";

export type EditChromeStatus = "idle" | "saving" | "saved" | "error";

type Panel = "theme" | "sections" | "effects" | "music";

function statusLabel(status: EditChromeStatus, statusMessage?: string) {
  if (statusMessage) {
    return statusMessage;
  }
  if (status === "saving") {
    return "Saving…";
  }
  if (status === "saved") {
    return "Saved";
  }
  if (status === "error") {
    return "Not saved";
  }
  return "";
}

function PaletteIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.7-.8 1.7-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.7-1.7h2a4.6 4.6 0 0 0 4.6-4.6C21 6.4 17 3 12 3Z" />
      <circle cx="7.5" cy="11" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="10" cy="7.3" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="14.6" cy="7.3" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

function SectionsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.6" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" />
    </svg>
  );
}

function SparkleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 4.5 11.4 8.6 15.5 10 11.4 11.4 10 15.5 8.6 11.4 4.5 10 8.6 8.6Z" />
      <path d="M17.5 3v3M16 4.5h3M17 15.5v4M15 17.5h4" strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" />
      <path d="m8.4 12.3 2.4 2.4 4.8-5" />
    </svg>
  );
}

function MusicIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M9 18V6.4l10-2.2V16" />
      <circle cx="7" cy="18" r="2.4" />
      <circle cx="17" cy="16" r="2.4" />
    </svg>
  );
}

function DockItem({
  icon,
  label,
  meta,
  active,
  primary,
  disabled,
  onClick,
  href,
}: {
  icon: ReactNode;
  label: string;
  meta?: string;
  active?: boolean;
  primary?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  href?: string;
}) {
  const className = `ed-item${active ? " is-active" : ""}${primary ? " is-primary" : ""}`;
  const content = (
    <>
      <span className="ed-item-icon">{icon}</span>
      <span className="ed-item-label">{label}</span>
      {meta ? <span className="ed-item-meta">{meta}</span> : null}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={className}
      onClick={onClick}
      disabled={disabled}
      aria-expanded={primary ? undefined : active}
    >
      {content}
    </button>
  );
}

export default function InvitationEditChrome({
  editing,
  previewing,
  status,
  statusMessage = "",
  publishing,
  canPublish,
  doneHref,
  onDone,
  invitationName,
  slug,
  templateId,
  selectedThemeId,
  themes,
  source = "template",
  payOpen,
  onEnterPreview,
  onBackToEdit,
  onOpenPay,
  onClosePay,
  onConfirmPay,
  onThemeChange,
  ambianceEffect,
  onAmbianceEffectChange,
  ambianceEffects = ROYAL_AMBIANCE_EFFECTS,
  sectionCatalog,
  enabledSections,
  onSectionToggle,
  shareEnabled = true,
  onShareEnabledChange,
  selectedSongId = "",
  onSongChange,
  workId = "",
}: {
  editing: boolean;
  previewing: boolean;
  status: EditChromeStatus;
  statusMessage?: string;
  publishing: boolean;
  canPublish: boolean;
  doneHref: string;
  onDone?: () => void | Promise<void>;
  invitationName: string;
  slug: string;
  templateId?: string;
  selectedThemeId: string;
  themes: InvitationTheme[];
  source?: InvitationSource;
  payOpen: boolean;
  onEnterPreview: () => void;
  onBackToEdit: () => void;
  onOpenPay: () => void;
  onClosePay: () => void;
  onConfirmPay: (orderId?: string) => Promise<string | undefined | void> | string | undefined | void;
  onThemeChange: (selectedThemeId: string, themes: InvitationTheme[]) => void;
  ambianceEffect?: string;
  onAmbianceEffectChange?: (effect: AmbianceEffect) => void;
  ambianceEffects?: LayoutOption<AmbianceEffect>[];
  sectionCatalog?: SectionDef[];
  enabledSections?: string[];
  onSectionToggle?: (sectionId: string, on: boolean) => void;
  shareEnabled?: boolean;
  onShareEnabledChange?: (on: boolean) => void;
  selectedSongId?: string;
  onSongChange?: (song: { id: string; title: string; url: string } | null) => void;
  workId?: string;
}) {
  const [panel, setPanel] = useState<Panel | null>(null);
  const [themeSaving, setThemeSaving] = useState(false);
  const [themeError, setThemeError] = useState("");
  const [songs, setSongs] = useState<InvitationSong[]>([]);
  const [songsLoading, setSongsLoading] = useState(false);
  const [songsError, setSongsError] = useState("");
  const [songsLoaded, setSongsLoaded] = useState(false);
  const [userSong, setUserSong] = useState<UserInvitationSong | null>(null);
  const [userSongLoading, setUserSongLoading] = useState(false);
  const [userSongBusy, setUserSongBusy] = useState(false);
  const [userSongError, setUserSongError] = useState("");
  const [userSongLoaded, setUserSongLoaded] = useState(false);
  const [editReady, setEditReady] = useState(false);
  const userSongInputRef = useRef<HTMLInputElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);

  const effectFallback = ambianceEffects[0]?.id ?? "none";
  const effectValue = normalizeLayoutId(ambianceEffect, ambianceEffects, effectFallback);
  const showThemes = themes.length > 0;
  const showSections =
    Boolean(sectionCatalog?.length) && Boolean(onSectionToggle) && Array.isArray(enabledSections);
  const showEffects = Boolean(onAmbianceEffectChange);
  const showMusic = Boolean(onSongChange);
  const canUploadSong = source === "work" && Boolean(workId);
  const songValue = !selectedSongId || selectedSongId === "none" ? "none" : selectedSongId;
  const userSongValue = userSong ? toUserSongSelectionId(userSong.id) : "";
  const saveState = statusLabel(status, statusMessage);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("has-ed-dock", editing && editReady);
    root.classList.toggle("has-ed-preview", previewing);
    return () => {
      root.classList.remove("has-ed-dock", "has-ed-preview");
    };
  }, [editing, editReady, previewing]);

  useEffect(() => {
    if (editing) {
      setEditReady(false);
    }
  }, [editing]);

  const startEditing = useCallback(() => {
    setEditReady(true);
  }, []);

  useEffect(() => {
    if (panel !== "music" || !showMusic || songsLoaded) {
      return;
    }

    let cancelled = false;
    setSongsLoading(true);
    setSongsError("");
    void fetchSongs({ credentials: "include" })
      .then((list) => {
        if (cancelled) return;
        setSongs(list.filter((song) => song.isActive));
        setSongsLoaded(true);
      })
      .catch(() => {
        if (cancelled) return;
        setSongsError("Could not load songs");
        setSongsLoaded(true);
      })
      .finally(() => {
        if (!cancelled) {
          setSongsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [panel, showMusic, songsLoaded]);

  useEffect(() => {
    if (panel !== "music" || !showMusic || !canUploadSong || userSongLoaded) {
      return;
    }

    let cancelled = false;
    setUserSongLoading(true);
    setUserSongError("");
    void fetchMyWorkSong(workId)
      .then((song) => {
        if (cancelled) return;
        setUserSong(song);
        setUserSongLoaded(true);
      })
      .catch(() => {
        if (cancelled) return;
        setUserSongError("Could not load your song");
        setUserSongLoaded(true);
      })
      .finally(() => {
        if (!cancelled) {
          setUserSongLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [panel, showMusic, canUploadSong, userSongLoaded, workId]);

  async function handleUserSongFile(file: File | null) {
    if (!file || !workId || !canUploadSong) return;

    if (file.size > MAX_USER_SONG_BYTES) {
      setUserSongError("Song must be under 15MB");
      return;
    }

    setUserSongBusy(true);
    setUserSongError("");
    try {
      const song = await uploadMyWorkSong({ workId, file });
      setUserSong(song);
      const selectionId = toUserSongSelectionId(song.id);
      playInvitationMusicSelection({ url: song.url, title: song.title });
      onSongChange?.({ id: selectionId, title: song.title, url: song.url });
    } catch (err) {
      setUserSongError(err instanceof Error ? err.message : "Could not upload song");
    } finally {
      setUserSongBusy(false);
      if (userSongInputRef.current) {
        userSongInputRef.current.value = "";
      }
    }
  }

  async function handleRemoveUserSong() {
    if (!userSong) return;
    setUserSongBusy(true);
    setUserSongError("");
    try {
      await deleteMyWorkSong(userSong.id);
      if (songValue === toUserSongSelectionId(userSong.id)) {
        playInvitationMusicSelection(null);
        onSongChange?.(null);
      }
      setUserSong(null);
    } catch (err) {
      setUserSongError(err instanceof Error ? err.message : "Could not remove song");
    } finally {
      setUserSongBusy(false);
    }
  }

  useEffect(() => {
    if (!panel) {
      return;
    }

    function onPointer(event: MouseEvent) {
      if (!dockRef.current?.contains(event.target as Node)) {
        setPanel(null);
      }
    }

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setPanel(null);
      }
    }

    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [panel]);

  function toggle(next: Panel) {
    setPanel((current) => (current === next ? null : next));
  }

  async function selectTheme(themeId: string) {
    if (themeId === selectedThemeId) {
      return;
    }

    setThemeSaving(true);
    setThemeError("");

    try {
      const saved = await saveInvitationTheme({ slug, source }, themeId);
      onThemeChange(saved.selectedThemeId, saved.themes || themes);
    } catch (error) {
      setThemeError(error instanceof Error ? error.message : "Could not change theme");
    } finally {
      setThemeSaving(false);
    }
  }

  return (
    <>
      {editing && !editReady ? <EditIntroModal onContinue={startEditing} /> : null}

      {editing && editReady ? (
        <div ref={dockRef} className="ed-root ed-dock" role="toolbar" aria-label="Edit invitation">
          {panel === "theme" ? (
            <div className="ed-panel" role="dialog" aria-label="Theme">
              <p className="ed-panel-title">Theme</p>
              {themes.map((theme) => {
                const selected = theme.id === selectedThemeId;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    className={`ed-option${selected ? " is-selected" : ""}`}
                    disabled={themeSaving}
                    onClick={() => void selectTheme(theme.id)}
                    aria-pressed={selected}
                  >
                    <span>{theme.title}</span>
                    <span className="ed-option-mark" aria-hidden="true" />
                  </button>
                );
              })}
              {themeError ? <p className="ed-panel-error">{themeError}</p> : null}
            </div>
          ) : null}

          {panel === "sections" && showSections ? (
            <div className="ed-panel" role="dialog" aria-label="Sections">
              <p className="ed-panel-title">Sections</p>
              {sectionCatalog!.map((section) => {
                const on = enabledSections!.includes(section.id);
                return (
                  <label key={section.id} className={`ed-option ed-option--check${section.required ? " is-locked" : ""}`}>
                    <span>
                      {section.label}
                      {section.required ? <span className="ed-option-note">Required</span> : null}
                    </span>
                    <input
                      type="checkbox"
                      checked={on}
                      disabled={Boolean(section.required)}
                      onChange={(event) => onSectionToggle!(section.id, event.target.checked)}
                    />
                    <span className="ed-switch" aria-hidden="true" />
                  </label>
                );
              })}
              {onShareEnabledChange ? (
                <>
                  <p className="ed-panel-subtitle">Extras</p>
                  <label className="ed-option ed-option--check ed-option--share">
                    <span>
                      Corner Share button
                      <span className="ed-option-note">WhatsApp button on the corner</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={shareEnabled}
                      onChange={(event) => onShareEnabledChange(event.target.checked)}
                    />
                    <span className="ed-switch" aria-hidden="true" />
                  </label>
                  <p className="ed-panel-hint">
                    Turns the floating Share button on or off for guests. Off hides it from the invitation.
                  </p>
                </>
              ) : null}
            </div>
          ) : null}

          {panel === "effects" && showEffects ? (
            <div className="ed-panel" role="dialog" aria-label="Effects">
              <p className="ed-panel-title">Background effect</p>
              {ambianceEffects.map((effect) => {
                const selected = effect.id === effectValue;
                return (
                  <button
                    key={effect.id}
                    type="button"
                    className={`ed-option${selected ? " is-selected" : ""}`}
                    onClick={() =>
                      onAmbianceEffectChange?.(normalizeLayoutId(effect.id, ambianceEffects, effectFallback))
                    }
                    aria-pressed={selected}
                  >
                    <span>{effect.label}</span>
                    <span className="ed-option-mark" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          ) : null}

          {panel === "music" && showMusic ? (
            <div className="ed-panel" role="dialog" aria-label="Music">
              <p className="ed-panel-title">Music</p>
              <button
                type="button"
                className={`ed-option${songValue === "none" ? " is-selected" : ""}`}
                onClick={() => {
                  playInvitationMusicSelection(null);
                  onSongChange?.(null);
                }}
                aria-pressed={songValue === "none"}
              >
                <span>None</span>
                <span className="ed-option-mark" aria-hidden="true" />
              </button>

              {canUploadSong ? (
                <>
                  {userSongLoading ? <p className="ed-panel-error">Loading your song…</p> : null}
                  {userSongError ? <p className="ed-panel-error">{userSongError}</p> : null}
                  {userSong ? (
                    <button
                      type="button"
                      className={`ed-option${songValue === userSongValue ? " is-selected" : ""}`}
                      onClick={() => {
                        playInvitationMusicSelection({
                          url: userSong.url,
                          title: userSong.title,
                        });
                        onSongChange?.({
                          id: toUserSongSelectionId(userSong.id),
                          title: userSong.title,
                          url: userSong.url,
                        });
                      }}
                      aria-pressed={songValue === userSongValue}
                      disabled={userSongBusy}
                    >
                      <span>{userSong.title}</span>
                      <span className="ed-option-mark" aria-hidden="true" />
                    </button>
                  ) : null}
                  <input
                    ref={userSongInputRef}
                    type="file"
                    accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg"
                    className="ed-file-input"
                    onChange={(event) => {
                      void handleUserSongFile(event.target.files?.[0] || null);
                    }}
                  />
                  <div className="ed-music-actions">
                    <button
                      type="button"
                      className="ed-music-action"
                      disabled={userSongBusy}
                      onClick={() => userSongInputRef.current?.click()}
                    >
                      {userSongBusy ? "Uploading…" : userSong ? "Replace song" : "Upload song"}
                    </button>
                    {userSong ? (
                      <button
                        type="button"
                        className="ed-music-action is-danger"
                        disabled={userSongBusy}
                        onClick={() => void handleRemoveUserSong()}
                      >
                        Remove
                      </button>
                    ) : null}
                  </div>
                </>
              ) : null}

              <p className="ed-panel-title">Library</p>
              {songsLoading ? <p className="ed-panel-error">Loading songs…</p> : null}
              {songsError ? <p className="ed-panel-error">{songsError}</p> : null}
              {!songsLoading && !songsError && songs.length === 0 ? (
                <p className="ed-panel-error">No library songs yet.</p>
              ) : null}
              {songs.map((song) => {
                const selected = song.id === songValue;
                return (
                  <button
                    key={song.id}
                    type="button"
                    className={`ed-option${selected ? " is-selected" : ""}`}
                    onClick={() => {
                      playInvitationMusicSelection({
                        url: song.url,
                        title: song.title,
                      });
                      onSongChange?.({ id: song.id, title: song.title, url: song.url });
                    }}
                    aria-pressed={selected}
                  >
                    <span>{song.title}</span>
                    <span className="ed-option-mark" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          ) : null}

          <div className="ed-bar">
            {showThemes ? (
              <DockItem
                icon={<PaletteIcon />}
                label="Theme"
                active={panel === "theme"}
                onClick={() => toggle("theme")}
              />
            ) : null}
            {showSections ? (
              <DockItem
                icon={<SectionsIcon />}
                label="Sections"
                meta={`${enabledSections!.length}/${sectionCatalog!.length}`}
                active={panel === "sections"}
                onClick={() => toggle("sections")}
              />
            ) : null}
            {showEffects ? (
              <DockItem
                icon={<SparkleIcon />}
                label="Effects"
                active={panel === "effects"}
                onClick={() => toggle("effects")}
              />
            ) : null}
            {showMusic ? (
              <DockItem
                icon={<MusicIcon />}
                label="Music"
                active={panel === "music"}
                onClick={() => toggle("music")}
              />
            ) : null}
            {canPublish ? (
              <DockItem icon={<CheckIcon />} label="Save" meta={saveState} primary onClick={onEnterPreview} />
            ) : onDone ? (
              <DockItem
                icon={<CheckIcon />}
                label={status === "saving" ? "Saving…" : "Done"}
                meta={status === "saving" ? undefined : saveState}
                primary
                disabled={status === "saving"}
                onClick={() => void onDone()}
              />
            ) : (
              <DockItem icon={<CheckIcon />} label="Done" meta={saveState} primary href={doneHref} />
            )}
          </div>
        </div>
      ) : null}

      {previewing ? (
        <>
          <button type="button" onClick={onBackToEdit} className="ed-root ed-back">
            ← Back to edit
          </button>
          <div className="ed-root ed-publish">
            <button type="button" disabled={publishing} onClick={onOpenPay} className="ed-publish-button">
              {publishing ? "Publishing…" : "Publish"}
            </button>
            {status === "error" ? <span className="ed-publish-error">Could not publish</span> : null}
          </div>
        </>
      ) : null}

      <PublishPaymentModal
        open={payOpen}
        templateId={templateId}
        workSlug={source === "work" ? slug : undefined}
        invitationName={invitationName}
        onClose={onClosePay}
        onSuccess={onConfirmPay}
      />
    </>
  );
}
