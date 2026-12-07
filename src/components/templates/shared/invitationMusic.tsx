"use client";

/**
 * Shared invitation music.
 * - prepare arms a track (silent until start)
 * - startInvitationMusic() on opening click
 * - playInvitationMusicSelection() when picking a song in the editor
 * - Music on/off button is the only mute control
 */

import { useEffect, useState } from "react";

type MusicState = {
  started: boolean;
  wantedOn: boolean;
};

type Listener = (state: MusicState) => void;

let audio: HTMLAudioElement | null = null;
let currentUrl = "";
let started = false;
let wantedOn = true;
let visibilityBound = false;
const listeners = new Set<Listener>();

function snapshot(): MusicState {
  return { started, wantedOn };
}

function emit() {
  const state = snapshot();
  for (const listener of listeners) {
    listener(state);
  }
}

function bindAudio(next: HTMLAudioElement) {
  next.loop = true;
  next.preload = "auto";
  next.addEventListener("play", emit);
  next.addEventListener("pause", emit);
}

function ensureVisibilityGuard() {
  if (visibilityBound || typeof document === "undefined") return;
  visibilityBound = true;

  document.addEventListener("visibilitychange", () => {
    if (!audio || !currentUrl || !started) return;
    if (document.visibilityState === "hidden") {
      if (!audio.paused) audio.pause();
      return;
    }
    if (wantedOn && audio.paused) {
      void audio.play().catch(() => emit());
    }
  });
}

function subscribe(listener: Listener) {
  ensureVisibilityGuard();
  listeners.add(listener);
  listener(snapshot());
  return () => {
    listeners.delete(listener);
  };
}

function clearAudio() {
  if (!audio) return;
  audio.pause();
  audio.removeAttribute("src");
  audio.load();
  audio = null;
}

/** Arm a song without playing (unless music already started). */
function prepareInvitationMusic(next: { url: string; title?: string } | null) {
  ensureVisibilityGuard();
  const nextUrl = (next?.url || "").trim();

  if (!nextUrl) {
    clearAudio();
    currentUrl = "";
    started = false;
    wantedOn = true;
    emit();
    return;
  }

  if (!audio || currentUrl !== nextUrl) {
    clearAudio();
    audio = new Audio(nextUrl);
    bindAudio(audio);
    currentUrl = nextUrl;
  }

  if (started && wantedOn) {
    void audio.play().catch(() => emit());
  } else {
    emit();
  }
}

function stopInvitationMusic() {
  clearAudio();
  currentUrl = "";
  started = false;
  wantedOn = true;
  emit();
}

async function toggleInvitationMusic() {
  if (!audio || !currentUrl || !started) return;

  if (wantedOn) {
    wantedOn = false;
    audio.pause();
    emit();
    return;
  }

  wantedOn = true;
  try {
    await audio.play();
  } catch {
    /* autoplay / gesture restrictions */
  }
  emit();
}

/** Editor Music panel: arm + start (or switch) from the click. */
export function playInvitationMusicSelection(
  song: { url: string; title?: string } | null
) {
  if (!song?.url) {
    prepareInvitationMusic(null);
    return;
  }
  wantedOn = true;
  prepareInvitationMusic({ url: song.url, title: song.title });
  startInvitationMusic();
}

/** Call from every template opening click. */
export function startInvitationMusic() {
  ensureVisibilityGuard();
  started = true;

  if (!audio || !currentUrl) {
    emit();
    return;
  }

  if (!wantedOn) {
    emit();
    return;
  }

  try {
    audio.currentTime = 0;
  } catch {
    /* ignore seek errors on fresh media */
  }

  void audio.play().then(() => emit()).catch(() => emit());
}

/** Shared Music on/off control — appears after opening starts music. */
export default function InvitationMusicPlayer({
  url,
  title,
}: {
  url?: string;
  title?: string;
}) {
  const [state, setState] = useState<MusicState>(snapshot);
  const src = (url || "").trim();

  useEffect(() => subscribe(setState), []);

  useEffect(() => {
    return () => {
      stopInvitationMusic();
    };
  }, []);

  useEffect(() => {
    if (!src) {
      prepareInvitationMusic(null);
      return;
    }
    prepareInvitationMusic({ url: src, title });
  }, [src, title]);

  if (!src || !state.started) {
    return null;
  }

  return (
    <button
      type="button"
      className="inv-music-btn fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] z-[10080] inline-flex h-11 items-center gap-2 rounded-full border border-white/30 bg-black/55 px-3.5 text-[12px] font-semibold tracking-[0.04em] text-[#fff8ef] shadow-lg backdrop-blur-md"
      onClick={(event) => {
        event.stopPropagation();
        void toggleInvitationMusic();
      }}
      aria-label={state.wantedOn ? `Turn off ${title || "music"}` : `Turn on ${title || "music"}`}
      aria-pressed={state.wantedOn}
    >
      <span aria-hidden="true">{state.wantedOn ? "♪" : "♫"}</span>
      <span>{state.wantedOn ? "Music on" : "Music off"}</span>
    </button>
  );
}
