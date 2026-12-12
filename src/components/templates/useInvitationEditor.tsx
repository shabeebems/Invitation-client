"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import EditableField from "@/components/templates/EditableField";
import InvitationEditChrome from "@/components/templates/InvitationEditChrome";
import SavedChangesModal from "@/components/templates/shared/SavedChangesModal";
import {
  canEditWork,
  invitationApiBase,
  invitationDoneHref,
  isInvitationLive,
  withImageUrl,
  type AdminUser,
  type GalleryItem,
  type ImageSlot,
  type InvitationTemplate,
  type LoveStoryItem,
  type ProgramItem,
  type TemplateContent,
} from "@/lib/api";
import { authFetch } from "@/lib/auth-fetch";
import { markNavigationStart } from "@/lib/navigation-busy";
import {
  GALLERY_ITEM_MAX,
  LOVE_STORY_ITEM_MAX,
  MAX_GALLERY_ITEMS,
  MAX_LOVE_STORY_ITEMS,
  MAX_PROGRAM_ITEMS,
  PROGRAM_ITEM_MAX,
  clampText,
  maxForContentField,
} from "@/lib/content-limits";
import { eventDateError, partsFromEventDate, toEventDateIso } from "@/lib/event-date";
import { prepareImageForUpload } from "@/lib/prepare-image-upload";
import { loadSession } from "@/lib/session";
import {
  resolveEnabledSections,
  sectionsForFamily,
  toggleSection,
  type TemplateSectionFamily,
} from "@/lib/template-sections";
import { ambianceEffectsForFamily } from "@/lib/template-ambiance";
import { isShareEnabled } from "@/lib/share-message";

function clampContent(content: TemplateContent): TemplateContent {
  const next: TemplateContent = { ...content };

  (Object.keys(next) as (keyof TemplateContent)[]).forEach((key) => {
    if (
      key === "programItems" ||
      key === "galleryItems" ||
      key === "loveStoryItems" ||
      key === "enabledSections"
    ) {
      return;
    }
    const value = next[key];
    if (typeof value === "string") {
      next[key] = clampText(value, maxForContentField(key));
    }
  });

  if (Array.isArray(next.programItems)) {
    next.programItems = next.programItems.slice(0, MAX_PROGRAM_ITEMS).map((item) => ({
      time: clampText(item.time || "", PROGRAM_ITEM_MAX.time),
      title: clampText(item.title || "", PROGRAM_ITEM_MAX.title),
      description: clampText(item.description || "", PROGRAM_ITEM_MAX.description),
      ...(item.url ? { url: item.url } : {}),
      ...(item.publicId ? { publicId: item.publicId } : {}),
    }));
  }

  if (Array.isArray(next.galleryItems)) {
    next.galleryItems = next.galleryItems.slice(0, MAX_GALLERY_ITEMS).map((item) => ({
      eyebrow: clampText(item.eyebrow || "", GALLERY_ITEM_MAX.eyebrow),
      title: clampText(item.title || "", GALLERY_ITEM_MAX.title),
      caption: clampText(item.caption || "", GALLERY_ITEM_MAX.caption),
      url: item.url || "",
      publicId: item.publicId || "",
    }));
  }

  if (Array.isArray(next.loveStoryItems)) {
    next.loveStoryItems = next.loveStoryItems.slice(0, MAX_LOVE_STORY_ITEMS).map((item) => ({
      icon: item.icon || "",
      date: clampText(item.date || "", LOVE_STORY_ITEM_MAX.date),
      place: clampText(item.place || "", LOVE_STORY_ITEM_MAX.place),
      title: clampText(item.title || "", LOVE_STORY_ITEM_MAX.title),
      url: item.url || "",
      publicId: item.publicId || "",
    }));
  }

  if (Array.isArray(next.enabledSections)) {
    next.enabledSections = next.enabledSections
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 32);
  }

  return next;
}

type ContentTextKey = Exclude<
  keyof TemplateContent,
  "programItems" | "galleryItems" | "loveStoryItems" | "enabledSections"
>;

/** Derived from eventDateIso via the date picker — never typed inline. */
const EVENT_DATE_DISPLAY_KEYS = new Set<ContentTextKey>(["weekday", "day", "monthYear", "time"]);

const emptyGalleryItem = (): GalleryItem => ({
  eyebrow: "Moment",
  title: "New photo",
  caption: "Add a short caption",
  url: "",
  publicId: "",
});

type SaveImage = {
  file: File;
  slot?: ImageSlot;
  galleryIndex?: number;
  loveStoryIndex?: number;
  programIndex?: number;
};

const emptyLoveStoryItem = (): LoveStoryItem => ({
  icon: "",
  date: "Date",
  place: "Place",
  title: "New chapter",
  url: "",
  publicId: "",
});

/** Seed chapters used when loveStoryItems is empty on first add. */
const LOVE_STORY_SEED: LoveStoryItem[] = [
  { icon: "", date: "", place: "", title: "How we met", url: "", publicId: "" },
  { icon: "", date: "", place: "", title: "First conversation", url: "", publicId: "" },
  { icon: "", date: "", place: "", title: "First date", url: "", publicId: "" },
  { icon: "", date: "", place: "", title: "The proposal", url: "", publicId: "" },
  { icon: "", date: "", place: "", title: "Engagement day", url: "", publicId: "" },
  { icon: "", date: "", place: "", title: "Wedding announcement", url: "", publicId: "" },
];

function draftUsesUrl(draft: InvitationTemplate, url: string): boolean {
  if (draft.images?.some((image) => image.url === url)) {
    return true;
  }
  if (draft.content.galleryItems?.some((item) => item.url === url)) {
    return true;
  }
  if (draft.content.programItems?.some((item) => item.url === url)) {
    return true;
  }
  if (draft.content.loveStoryItems?.some((item) => item.url === url)) {
    return true;
  }
  return false;
}

function collectBlobUrls(draft: InvitationTemplate): string[] {
  const urls = [
    ...(draft.images || []).map((image) => image.url),
    ...(draft.content.galleryItems || []).map((item) => item.url),
    ...(draft.content.programItems || []).map((item) => item.url || ""),
    ...(draft.content.loveStoryItems || []).map((item) => item.url || ""),
  ];
  return urls.filter((url) => url.startsWith("blob:"));
}

function withoutBlobUrl<T extends { url?: string }>(item: T): T {
  const url = item.url || "";
  return url.startsWith("blob:") ? { ...item, url: "" } : item;
}

/** Never persist ephemeral blob: preview URLs into Mongo. */
function contentForApi(content: TemplateContent): TemplateContent {
  return {
    ...content,
    galleryItems: content.galleryItems?.map(withoutBlobUrl),
    programItems: content.programItems?.map(withoutBlobUrl),
    loveStoryItems: content.loveStoryItems?.map(withoutBlobUrl),
  };
}

export function useInvitationEditor({
  template,
  editable = false,
  sectionFamily,
}: {
  template: InvitationTemplate;
  editable?: boolean;
  /** Enables section add/remove in the bottom edit bar for this template family. */
  sectionFamily?: TemplateSectionFamily;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState(template);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);
  const [role, setRole] = useState<AdminUser["role"] | undefined>();
  const draftRef = useRef(draft);
  const savesInFlight = useRef<Promise<boolean>[]>([]);
  const lastSaveOk = useRef(true);
  const leaveInFlight = useRef(false);
  const allowBrowserLeave = useRef(false);
  const previewingRef = useRef(previewing);
  const payOpenRef = useRef(payOpen);
  const leaveModalOpenRef = useRef(leaveModalOpen);
  const requestLeaveRef = useRef<() => Promise<void>>(async () => {});
  const editing = editable && !previewing;

  useEffect(() => {
    draftRef.current = draft;
  }, [draft]);

  useEffect(() => {
    previewingRef.current = previewing;
  }, [previewing]);

  useEffect(() => {
    payOpenRef.current = payOpen;
  }, [payOpen]);

  useEffect(() => {
    leaveModalOpenRef.current = leaveModalOpen;
  }, [leaveModalOpen]);

  // Free unused blob previews when leaving the editor.
  useEffect(() => {
    return () => {
      for (const url of collectBlobUrls(draftRef.current)) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  // Intercept browser Back while editing so users get a clear "saved" confirmation.
  // Use history guard + Navigation API together — Chrome alone was unreliable.
  useEffect(() => {
    if (!editable) {
      return;
    }

    let armed = true;
    const guard = { invitationEditGuard: true };

    function rearm() {
      if (!armed || allowBrowserLeave.current) {
        return;
      }
      try {
        window.history.pushState(guard, "", window.location.href);
      } catch {
        // ignore quota / security errors
      }
    }

    function handleBackAttempt() {
      if (allowBrowserLeave.current) {
        return;
      }
      if (leaveModalOpenRef.current) {
        return;
      }
      if (payOpenRef.current) {
        setPayOpen(false);
        return;
      }
      if (previewingRef.current) {
        setPublishing(false);
        setStatus("idle");
        setPreviewing(false);
        setPayOpen(false);
        return;
      }
      void requestLeaveRef.current();
    }

    // Next.js may replaceState after mount — re-arm a few times so Back always hits our guard.
    rearm();
    const timers = [0, 50, 200, 600].map((ms) => window.setTimeout(rearm, ms));

    function onPopState() {
      if (allowBrowserLeave.current) {
        return;
      }
      rearm();
      handleBackAttempt();
    }

    window.addEventListener("popstate", onPopState);

    type NavigationTraverseEvent = Event & {
      navigationType?: string;
      cancelable: boolean;
      preventDefault: () => void;
    };
    type NavigationApi = {
      addEventListener: (type: "navigate", listener: (event: NavigationTraverseEvent) => void) => void;
      removeEventListener: (type: "navigate", listener: (event: NavigationTraverseEvent) => void) => void;
    };
    const navigation = (window as Window & { navigation?: NavigationApi }).navigation;

    function onNavigate(event: NavigationTraverseEvent) {
      if (allowBrowserLeave.current) {
        return;
      }
      if (event.navigationType !== "traverse") {
        return;
      }
      if (event.cancelable) {
        event.preventDefault();
      }
      rearm();
      handleBackAttempt();
    }

    if (navigation && typeof navigation.addEventListener === "function") {
      navigation.addEventListener("navigate", onNavigate);
    }

    return () => {
      armed = false;
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener("popstate", onPopState);
      if (navigation && typeof navigation.removeEventListener === "function") {
        navigation.removeEventListener("navigate", onNavigate);
      }
    };
  }, [editable]);

  useEffect(() => {
    let cancelled = false;

    void loadSession().then((user) => {
      if (cancelled) {
        return;
      }

      setRole(user?.role);

      // Client backup: block non-owners from the work editor UI (API already forbids saves).
      if (editable && template.source === "work" && !canEditWork(template, user)) {
        router.replace(user?.role === "admin" ? "/admin/works" : "/user/invitations");
      }
    });

    return () => {
      cancelled = true;
    };
  }, [editable, router, template.source, template.userId]);

  function applySavedImage(
    current: InvitationTemplate,
    saved: InvitationTemplate,
    image: SaveImage
  ): InvitationTemplate {
    const slot = image.slot || "hero";

    if (slot === "gallery" && image.galleryIndex !== undefined) {
      const items = [...(current.content.galleryItems || [])];
      const savedItem = saved.content.galleryItems?.[image.galleryIndex];
      if (items[image.galleryIndex] && savedItem) {
        items[image.galleryIndex] = {
          ...items[image.galleryIndex],
          url: savedItem.url,
          publicId: savedItem.publicId || "",
        };
      }
      return { ...current, content: { ...current.content, galleryItems: items } };
    }

    if (slot === "loveStory" && image.loveStoryIndex !== undefined) {
      const items = [...(current.content.loveStoryItems || [])];
      const savedItem = saved.content.loveStoryItems?.[image.loveStoryIndex];
      if (items[image.loveStoryIndex] && savedItem) {
        items[image.loveStoryIndex] = {
          ...items[image.loveStoryIndex],
          url: savedItem.url,
          publicId: savedItem.publicId || "",
        };
      }
      return { ...current, content: { ...current.content, loveStoryItems: items } };
    }

    if (slot === "program" && image.programIndex !== undefined) {
      const items = [...(current.content.programItems || [])];
      const savedItem = saved.content.programItems?.[image.programIndex];
      if (items[image.programIndex] && savedItem) {
        items[image.programIndex] = {
          ...items[image.programIndex],
          url: savedItem.url,
          publicId: savedItem.publicId || "",
        };
      }
      return { ...current, content: { ...current.content, programItems: items } };
    }

    const savedImage = saved.images?.find((item) => item.slot === slot);
    if (!savedImage) {
      return current;
    }

    const images = [...(current.images || [])];
    const index = images.findIndex((item) => item.slot === slot);
    if (index >= 0) {
      images[index] = { ...images[index], url: savedImage.url, publicId: savedImage.publicId };
    } else {
      images.push({ slot, url: savedImage.url, publicId: savedImage.publicId });
    }
    return { ...current, images };
  }

  async function persist(nextContent: TemplateContent, image?: SaveImage): Promise<boolean> {
    setStatus("saving");
    setStatusMessage(image ? "Uploading photo…" : "");

    const body = new FormData();
    // Always send content for multipart shape; server ignores it when an image file is present.
    body.append("content", JSON.stringify(contentForApi(clampContent(nextContent))));

    if (image) {
      body.append("imageSlot", image.slot || "hero");
      if (image.slot === "gallery" && image.galleryIndex !== undefined) {
        body.append("galleryIndex", String(image.galleryIndex));
      }
      if (image.slot === "loveStory" && image.loveStoryIndex !== undefined) {
        body.append("loveStoryIndex", String(image.loveStoryIndex));
      }
      if (image.slot === "program" && image.programIndex !== undefined) {
        body.append("programIndex", String(image.programIndex));
      }
      body.append("image", image.file);
    }

    const request = (async () => {
      try {
        const response = await authFetch(invitationApiBase(draftRef.current), {
          method: "PUT",
          body,
        });
        const data = (await response.json()) as {
          success?: boolean;
          message?: string;
          template?: InvitationTemplate;
          work?: InvitationTemplate;
        };

        const saved = data.template || data.work;
        if (!response.ok || !data.success || !saved) {
          const message = data.message || `Save failed (${response.status})`;
          console.error("[persist]", {
            status: response.status,
            message,
            imageSlot: image?.slot,
            galleryIndex: image?.galleryIndex,
            fileType: image?.file?.type,
            fileName: image?.file?.name,
            fileSize: image?.file?.size,
          });
          throw new Error(message);
        }

        setDraft((prev) => {
          const next = image ? applySavedImage(prev, saved, image) : saved;
          draftRef.current = next;
          return next;
        });
        lastSaveOk.current = true;
        setStatus("saved");
        setStatusMessage("");
        return true;
      } catch (error) {
        lastSaveOk.current = false;
        setStatus("error");
        setStatusMessage(error instanceof Error ? error.message : "Could not save");
        return false;
      }
    })();

    savesInFlight.current.push(request);
    const ok = await request;
    savesInFlight.current = savesInFlight.current.filter((item) => item !== request);
    return ok;
  }

  async function flushSaves() {
    if (savesInFlight.current.length === 0) {
      return lastSaveOk.current;
    }
    const results = await Promise.all([...savesInFlight.current]);
    return results.every(Boolean);
  }

  function commit(key: ContentTextKey, value: string) {
    if (EVENT_DATE_DISPLAY_KEYS.has(key)) {
      return;
    }

    const safeValue = clampText(value, maxForContentField(key));
    setDraft((prev) => {
      if ((prev.content[key] || "") === safeValue) {
        return prev;
      }

      const nextContent = { ...prev.content, [key]: safeValue };
      void persist(nextContent);
      return { ...prev, content: nextContent };
    });
  }

  function setShareEnabled(on: boolean) {
    commit("shareEnabled", on ? "true" : "false");
  }

  function commitEventDate(value: string, categoryName = "wedding"): boolean {
    if (!value) {
      return false;
    }

    const dateError = eventDateError(value, { createdAt: draftRef.current.createdAt });
    if (dateError) {
      setStatus("error");
      setStatusMessage(dateError);
      return false;
    }

    const iso = toEventDateIso(value);
    if (!iso) {
      return false;
    }

    const parts = partsFromEventDate(value, categoryName);
    setDraft((prev) => {
      const nextContent = {
        ...prev.content,
        eventDateIso: clampText(iso, maxForContentField("eventDateIso")),
        weekday: clampText(parts.weekday, maxForContentField("weekday")),
        day: clampText(parts.day, maxForContentField("day")),
        monthYear: clampText(parts.monthYear, maxForContentField("monthYear")),
        time: clampText(parts.time, maxForContentField("time")),
      };
      void persist(nextContent);
      return { ...prev, content: nextContent };
    });
    return true;
  }

  function releasePreviewIfUnused(...urls: string[]) {
    const draft = draftRef.current;
    for (const url of urls) {
      if (url.startsWith("blob:") && !draftUsesUrl(draft, url)) {
        URL.revokeObjectURL(url);
      }
    }
  }

  function changeImage(rawFile: File, slot: ImageSlot = "hero") {
    const previousImages = draftRef.current.images;
    const previousUrl = previousImages?.find((image) => image.slot === slot)?.url || "";
    lastSaveOk.current = false;
    setStatus("saving");
    setStatusMessage("Uploading photo…");

    void (async () => {
      let preview = "";
      try {
        const file = await prepareImageForUpload(rawFile);
        preview = URL.createObjectURL(file);
        setDraft((prev) => {
          const next = { ...prev, images: withImageUrl(prev.images, slot, preview) };
          draftRef.current = next;
          return next;
        });
        const ok = await persist(draftRef.current.content, { file, slot });
        if (!ok) {
          setDraft((prev) => {
            const next = { ...prev, images: previousImages };
            draftRef.current = next;
            return next;
          });
          if (preview) URL.revokeObjectURL(preview);
          return;
        }
        releasePreviewIfUnused(preview, previousUrl);
      } catch (error) {
        lastSaveOk.current = false;
        setStatus("error");
        setStatusMessage(error instanceof Error ? error.message : "Could not upload photo");
        if (preview) URL.revokeObjectURL(preview);
        setDraft((prev) => {
          const next = { ...prev, images: previousImages };
          draftRef.current = next;
          return next;
        });
      }
    })();
  }

  function leaveDestinationLabel() {
    if (draftRef.current.source === "work") {
      return role === "admin" ? "Works" : "My invitations";
    }
    return "Templates";
  }

  async function requestLeave() {
    if (leaveInFlight.current || leaveModalOpenRef.current) {
      return;
    }
    leaveInFlight.current = true;
    // Open immediately so browser Back always shows feedback, then finish saving.
    setLeaveModalOpen(true);
    setStatus("saving");
    setStatusMessage("Saving…");
    const ok = await flushSaves();
    leaveInFlight.current = false;
    if (!ok) {
      setStatus("error");
      setStatusMessage("Photo not saved — try again");
      return;
    }
    setStatus("saved");
    setStatusMessage("");
  }

  requestLeaveRef.current = requestLeave;

  function confirmLeave() {
    allowBrowserLeave.current = true;
    setLeaveModalOpen(false);
    markNavigationStart();
    router.push(invitationDoneHref(draftRef.current, role));
    router.refresh();
  }

  async function finishEditing() {
    await requestLeave();
  }

  function persistGallery(items: GalleryItem[]) {
    setDraft((prev) => {
      const nextContent = { ...prev.content, galleryItems: items };
      void persist(nextContent);
      return { ...prev, content: nextContent };
    });
  }

  function changeGalleryImage(index: number, rawFile: File) {
    const previousItems = draftRef.current.content.galleryItems || [];
    const previousUrl = previousItems[index]?.url || "";
    lastSaveOk.current = false;
    setStatus("saving");
    setStatusMessage("Uploading photo…");

    void (async () => {
      let preview = "";
      try {
        const file = await prepareImageForUpload(rawFile);
        preview = URL.createObjectURL(file);
        let nextContent: TemplateContent = draftRef.current.content;
        setDraft((prev) => {
          const items = [...(prev.content.galleryItems || [])];
          const item = items[index] || emptyGalleryItem();
          items[index] = { ...item, url: preview };
          nextContent = { ...prev.content, galleryItems: items };
          const next = { ...prev, content: nextContent };
          draftRef.current = next;
          return next;
        });
        const ok = await persist(nextContent, { file, slot: "gallery", galleryIndex: index });
        if (!ok) {
          setDraft((current) => {
            const reverted = {
              ...current,
              content: { ...current.content, galleryItems: previousItems },
            };
            draftRef.current = reverted;
            return reverted;
          });
          if (preview) URL.revokeObjectURL(preview);
          return;
        }
        releasePreviewIfUnused(preview, previousUrl);
      } catch (error) {
        lastSaveOk.current = false;
        setStatus("error");
        setStatusMessage(error instanceof Error ? error.message : "Could not upload photo");
        if (preview) URL.revokeObjectURL(preview);
      }
    })();
  }

  function commitGalleryItem(index: number, key: keyof Pick<GalleryItem, "eyebrow" | "title" | "caption">, value: string) {
    const current = [...(draft.content.galleryItems || [])];
    if (!current[index]) {
      current[index] = emptyGalleryItem();
    }
    current[index] = { ...current[index], [key]: clampText(value, GALLERY_ITEM_MAX[key]) };
    persistGallery(current);
  }

  /** Add a gallery row from the add-item modal, await save, then upload photo. */
  async function addGalleryItemFromForm(
    values: { eyebrow?: string; title?: string; caption?: string },
    imageFile?: File
  ): Promise<void> {
    const current = [...(draftRef.current.content.galleryItems || [])];
    if (current.length >= MAX_GALLERY_ITEMS) {
      throw new Error("Gallery is full");
    }
    const newIndex = current.length;
    const nextItems = [
      ...current,
      {
        eyebrow: clampText(values.eyebrow || "", GALLERY_ITEM_MAX.eyebrow),
        title: clampText(values.title || "", GALLERY_ITEM_MAX.title),
        caption: clampText(values.caption || "", GALLERY_ITEM_MAX.caption),
        url: "",
        publicId: "",
      },
    ];
    let nextContent: TemplateContent = {
      ...draftRef.current.content,
      galleryItems: nextItems,
    };
    setDraft((prev) => {
      nextContent = { ...prev.content, galleryItems: nextItems };
      const next = { ...prev, content: nextContent };
      draftRef.current = next;
      return next;
    });
    const ok = await persist(nextContent);
    if (!ok) {
      throw new Error("Could not save gallery item");
    }
    if (imageFile) {
      changeGalleryImage(newIndex, imageFile);
    }
  }

  function removeGalleryItem(index: number) {
    persistGallery((draft.content.galleryItems || []).filter((_, itemIndex) => itemIndex !== index));
  }

  function setGalleryLayout(layout: string) {
    setDraft((prev) => {
      const nextContent = { ...prev.content, galleryLayout: layout };
      void persist(nextContent);
      return { ...prev, content: nextContent };
    });
  }

  function setCountdownLayout(layout: string) {
    setDraft((prev) => {
      const nextContent = { ...prev.content, countdownLayout: layout };
      void persist(nextContent);
      return { ...prev, content: nextContent };
    });
  }

  function setHeroLayout(layout: string) {
    setDraft((prev) => {
      const nextContent = { ...prev.content, heroLayout: layout };
      void persist(nextContent);
      return { ...prev, content: nextContent };
    });
  }

  function setProgramLayout(layout: string) {
    setDraft((prev) => {
      const nextContent = { ...prev.content, programLayout: layout };
      void persist(nextContent);
      return { ...prev, content: nextContent };
    });
  }

  function setAmbianceEffect(effect: string) {
    setDraft((prev) => {
      const nextContent = { ...prev.content, ambianceEffect: effect };
      void persist(nextContent);
      return { ...prev, content: nextContent };
    });
  }

  function setSelectedSong(song: { id: string; title: string; url: string } | null) {
    setDraft((prev) => {
      const nextContent = {
        ...prev.content,
        selectedSongId: song?.id || "none",
        selectedSongTitle: song?.title || "",
        selectedSongUrl: song?.url || "",
      };
      void persist(nextContent);
      return { ...prev, content: nextContent };
    });
  }

  function setSectionEnabled(sectionId: string, on: boolean) {
    if (!sectionFamily) return;
    setDraft((prev) => {
      const nextSections = toggleSection(
        sectionFamily,
        prev.content.enabledSections || [],
        sectionId,
        on
      );
      const nextContent = {
        ...prev.content,
        enabledSections: resolveEnabledSections(sectionFamily, nextSections),
      };
      void persist(nextContent);
      return { ...prev, content: nextContent };
    });
  }

  const sectionCatalog = sectionFamily ? sectionsForFamily(sectionFamily) : undefined;
  const enabledSections = sectionFamily
    ? resolveEnabledSections(sectionFamily, draft.content.enabledSections)
    : undefined;

  function setMeetCoupleLayout(layout: string) {
    setDraft((prev) => {
      const nextContent = { ...prev.content, meetCoupleLayout: layout };
      void persist(nextContent);
      return { ...prev, content: nextContent };
    });
  }

  function setLoveStoryLayout(layout: string) {
    setDraft((prev) => {
      const nextContent = { ...prev.content, loveStoryLayout: layout };
      void persist(nextContent);
      return { ...prev, content: nextContent };
    });
  }

  function setLocationLayout(layout: string) {
    setDraft((prev) => {
      const nextContent = { ...prev.content, locationLayout: layout };
      void persist(nextContent);
      return { ...prev, content: nextContent };
    });
  }

  function setFooterLayout(layout: string) {
    setDraft((prev) => {
      const nextContent = { ...prev.content, footerLayout: layout };
      void persist(nextContent);
      return { ...prev, content: nextContent };
    });
  }

  function setStoryLayout(layout: string) {
    setDraft((prev) => {
      const nextContent = { ...prev.content, storyLayout: layout };
      void persist(nextContent);
      return { ...prev, content: nextContent };
    });
  }

  function setDressColors(colors: string[]) {
    commit("dressColors", colors.join(","));
  }

  function setQuoteLayout(layout: string) {
    setDraft((prev) => {
      const nextContent = { ...prev.content, quoteLayout: layout };
      void persist(nextContent);
      return { ...prev, content: nextContent };
    });
  }

  function changeProgramImage(index: number, rawFile: File) {
    const previousItems = draftRef.current.content.programItems || [];
    const previousUrl = previousItems[index]?.url || "";
    lastSaveOk.current = false;
    setStatus("saving");
    setStatusMessage("Uploading photo…");

    void (async () => {
      let preview = "";
      try {
        const file = await prepareImageForUpload(rawFile);
        preview = URL.createObjectURL(file);
        let nextContent: TemplateContent = draftRef.current.content;
        setDraft((prev) => {
          const items = [...(prev.content.programItems || [])];
          if (!items[index]) return prev;
          items[index] = { ...items[index], url: preview };
          nextContent = { ...prev.content, programItems: items };
          const next = { ...prev, content: nextContent };
          draftRef.current = next;
          return next;
        });
        const ok = await persist(nextContent, { file, slot: "program", programIndex: index });
        if (!ok) {
          setDraft((current) => {
            const reverted = {
              ...current,
              content: { ...current.content, programItems: previousItems },
            };
            draftRef.current = reverted;
            return reverted;
          });
          if (preview) URL.revokeObjectURL(preview);
          return;
        }
        releasePreviewIfUnused(preview, previousUrl);
      } catch (error) {
        lastSaveOk.current = false;
        setStatus("error");
        setStatusMessage(error instanceof Error ? error.message : "Could not upload photo");
        if (preview) URL.revokeObjectURL(preview);
      }
    })();
  }

  function commitProgramItem(index: number, key: keyof ProgramItem, value: string) {
    const safeValue = clampText(value, PROGRAM_ITEM_MAX[key]);
    setDraft((prev) => {
      const current = [...(prev.content.programItems || [])].slice(0, MAX_PROGRAM_ITEMS);
      if (!current[index]) {
        current[index] = { time: "", title: "", description: "" };
      }
      current[index] = { ...current[index], [key]: safeValue };
      const nextContent = { ...prev.content, programItems: current };
      void persist(nextContent);
      return { ...prev, content: nextContent };
    });
  }

  function persistLoveStory(items: LoveStoryItem[]) {
    setDraft((prev) => {
      const nextContent = { ...prev.content, loveStoryItems: items };
      void persist(nextContent);
      return { ...prev, content: nextContent };
    });
  }

  function ensureLoveStoryItems(source: LoveStoryItem[] | undefined, minLength: number) {
    const current = [...(source || [])];
    while (current.length < minLength) {
      current.push(emptyLoveStoryItem());
    }
    return current;
  }

  function commitLoveStoryItem(index: number, key: keyof LoveStoryItem, value: string) {
    const max =
      key in LOVE_STORY_ITEM_MAX
        ? LOVE_STORY_ITEM_MAX[key as keyof typeof LOVE_STORY_ITEM_MAX]
        : maxForContentField(key);
    const safeValue = clampText(value, max);
    setDraft((prev) => {
      const current = ensureLoveStoryItems(prev.content.loveStoryItems, index + 1).slice(
        0,
        MAX_LOVE_STORY_ITEMS
      );
      current[index] = { ...current[index], [key]: safeValue };
      const nextContent = { ...prev.content, loveStoryItems: current };
      void persist(nextContent);
      return { ...prev, content: nextContent };
    });
  }

  /** Add a love-story row from the add-item modal, await save, then upload photo. */
  async function addLoveStoryItemFromForm(
    values: { title?: string; date?: string; place?: string; icon?: string },
    imageFile?: File
  ): Promise<void> {
    const current = draftRef.current.content.loveStoryItems?.length
      ? [...draftRef.current.content.loveStoryItems]
      : LOVE_STORY_SEED.map((item) => ({ ...item }));
    if (current.length >= MAX_LOVE_STORY_ITEMS) {
      throw new Error("Story list is full");
    }
    const newIndex = current.length;
    const nextItems = [
      ...current,
      {
        icon: values.icon || "",
        date: values.date || "",
        place: values.place || "",
        title: values.title || "New chapter",
        url: "",
        publicId: "",
      },
    ];
    let nextContent: TemplateContent = {
      ...draftRef.current.content,
      loveStoryItems: nextItems,
    };
    setDraft((prev) => {
      nextContent = { ...prev.content, loveStoryItems: nextItems };
      const next = { ...prev, content: nextContent };
      draftRef.current = next;
      return next;
    });
    const ok = await persist(nextContent);
    if (!ok) {
      throw new Error("Could not save story item");
    }
    if (imageFile) {
      changeLoveStoryImage(newIndex, imageFile);
    }
  }

  function removeLoveStoryItem(index: number) {
    const current = draft.content.loveStoryItems?.length
      ? draft.content.loveStoryItems
      : [];
    persistLoveStory(current.filter((_, itemIndex) => itemIndex !== index));
  }

  function changeLoveStoryImage(index: number, rawFile: File) {
    const previousItems = draftRef.current.content.loveStoryItems || [];
    const previousUrl = previousItems[index]?.url || "";
    lastSaveOk.current = false;
    setStatus("saving");
    setStatusMessage("Uploading photo…");

    void (async () => {
      let preview = "";
      try {
        const file = await prepareImageForUpload(rawFile);
        preview = URL.createObjectURL(file);
        let nextContent: TemplateContent = draftRef.current.content;
        setDraft((prev) => {
          const items = ensureLoveStoryItems(prev.content.loveStoryItems, index + 1);
          items[index] = { ...items[index], url: preview };
          nextContent = { ...prev.content, loveStoryItems: items };
          const next = { ...prev, content: nextContent };
          draftRef.current = next;
          return next;
        });
        const ok = await persist(nextContent, { file, slot: "loveStory", loveStoryIndex: index });
        if (!ok) {
          setDraft((current) => {
            const reverted = {
              ...current,
              content: { ...current.content, loveStoryItems: previousItems },
            };
            draftRef.current = reverted;
            return reverted;
          });
          if (preview) URL.revokeObjectURL(preview);
          return;
        }
        releasePreviewIfUnused(preview, previousUrl);
      } catch (error) {
        lastSaveOk.current = false;
        setStatus("error");
        setStatusMessage(error instanceof Error ? error.message : "Could not upload photo");
        if (preview) URL.revokeObjectURL(preview);
      }
    })();
  }

  async function publish(_orderId?: string) {
    if (publishing) {
      return;
    }

    // Payment modal already marked the work paid via workSlug; finish by flushing + redirect.
    if (draft.source !== "work" || isInvitationLive(draft)) {
      return;
    }

    setPublishing(true);
    setStatus("saving");

    try {
      const ok = await flushSaves();
      if (!ok) {
        throw new Error("Could not save before publishing");
      }

      markNavigationStart();
      router.push(
        role === "admin" ? `/${draft.slug}` : `/user/published/${draft.slug}`
      );
      return draft.slug;
    } catch (err) {
      setStatus("error");
      setPublishing(false);
      throw err;
    }
  }

  const canPublish = draft.source === "work" && !isInvitationLive(draft);

  function field(key: ContentTextKey, className = "", multiline = false) {
    const raw = draft.content[key];
    const isBlank = !raw || typeof raw !== "string" || !raw.trim();
    const defaultValue =
      key === "getDirectionsLabel" && isBlank
        ? "Get Directions →"
        : key === "galleryCtaLabel" && isBlank
          ? "View full gallery"
          : "";
    const value = typeof raw === "string" && raw.trim().length > 0 ? raw : defaultValue;
    const canEdit = editing && !EVENT_DATE_DISPLAY_KEYS.has(key);
    return (
      <EditableField
        value={value}
        editable={canEdit}
        className={className}
        multiline={multiline}
        maxLength={maxForContentField(key)}
        onCommit={(next) => commit(key, next)}
      />
    );
  }

  const themeTitle =
    draft.selectedThemeTitle ||
    draft.themes?.find((theme) => theme.id === draft.selectedThemeId)?.title ||
    "";

  const chrome = (
    <InvitationEditChrome
      editing={editing}
      previewing={previewing}
      status={status}
      statusMessage={statusMessage}
      publishing={publishing}
      canPublish={canPublish}
      doneHref={invitationDoneHref(draft, role)}
      onDone={finishEditing}
      invitationName={draft.name}
      slug={draft.slug}
      templateId={draft.templateId || draft.id}
      selectedThemeId={draft.selectedThemeId}
      themes={draft.themes || []}
      source={draft.source}
      payOpen={payOpen}
      onEnterPreview={() => {
        setStatus("idle");
        setPreviewing(true);
        window.scrollTo({ top: 0 });
      }}
      onBackToEdit={() => {
        setPublishing(false);
        setStatus("idle");
        setPreviewing(false);
        setPayOpen(false);
        window.scrollTo({ top: 0 });
      }}
      onOpenPay={() => {
        setStatus("idle");
        setPayOpen(true);
      }}
      onClosePay={() => {
        if (!publishing) {
          setPayOpen(false);
        }
      }}
      onConfirmPay={publish}
      ambianceEffect={draft.content.ambianceEffect}
      ambianceEffects={
        sectionFamily === "royal" ||
        sectionFamily === "house" ||
        sectionFamily === "velvet" ||
        sectionFamily === "botanical" ||
        sectionFamily === "ruby" ||
        sectionFamily === "aurelia" ||
        sectionFamily === "cream"
          ? ambianceEffectsForFamily(sectionFamily)
          : undefined
      }
      onAmbianceEffectChange={
        sectionFamily === "royal" ||
        sectionFamily === "house" ||
        sectionFamily === "velvet" ||
        sectionFamily === "botanical" ||
        sectionFamily === "ruby" ||
        sectionFamily === "aurelia" ||
        sectionFamily === "cream"
          ? setAmbianceEffect
          : undefined
      }
      sectionCatalog={sectionCatalog}
      enabledSections={enabledSections}
      onSectionToggle={sectionFamily ? setSectionEnabled : undefined}
      shareEnabled={isShareEnabled(draft.content)}
      onShareEnabledChange={setShareEnabled}
      selectedSongId={draft.content.selectedSongId || ""}
      onSongChange={setSelectedSong}
      workId={draft.source === "work" ? draft.id : ""}
      onThemeChange={(selectedThemeId, themes) => {
        setDraft((prev) => {
          const next = {
            ...prev,
            selectedThemeId,
            selectedThemeTitle: themes.find((theme) => theme.id === selectedThemeId)?.title || prev.selectedThemeTitle,
            themes,
          };
          draftRef.current = next;
          return next;
        });
        setStatus("saved");
      }}
    />
  );

  // Portal modal — render outside sealed/opened gates so browser Back always can show it.
  const leaveModal = leaveModalOpen ? (
    <SavedChangesModal
      destinationLabel={leaveDestinationLabel()}
      saving={status === "saving"}
      saveError={status === "error" ? statusMessage || "Photo not saved — try again" : ""}
      onKeepEditing={() => setLeaveModalOpen(false)}
      onConfirmLeave={confirmLeave}
    />
  ) : null;

  return {
    draft,
    setDraft,
    content: draft.content,
    editing,
    previewing,
    payOpen,
    persist,
    field,
    commitText: commit,
    setShareEnabled,
    commitEventDate,
    changeImage,
    changeGalleryImage,
    commitGalleryItem,
    addGalleryItemFromForm,
    removeGalleryItem,
    setGalleryLayout,
    setCountdownLayout,
    setProgramLayout,
    setHeroLayout,
    setAmbianceEffect,
    setMeetCoupleLayout,
    setLoveStoryLayout,
    setLocationLayout,
    setFooterLayout,
    setStoryLayout,
    setQuoteLayout,
    setDressColors,
    commitProgramItem,
    commitLoveStoryItem,
    addLoveStoryItemFromForm,
    removeLoveStoryItem,
    changeLoveStoryImage,
    changeProgramImage,
    themeTitle,
    chrome,
    leaveModal,
  };
}
