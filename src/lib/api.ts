import { authFetch } from "@/lib/auth-fetch";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "customer" | "admin";
  isAdmin: boolean;
  emailVerified?: boolean;
  hasPassword?: boolean;
};

export type Category = {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  imageUrl: string;
};

export type InvitationSong = {
  id: string;
  title: string;
  url: string;
  publicId?: string;
  durationMs: number;
  isActive: boolean;
};

export type UserInvitationSong = {
  id: string;
  userId: string;
  workId: string;
  title: string;
  url: string;
  publicId?: string;
  durationMs: number;
};

export const MAX_USER_SONG_BYTES = 15 * 1024 * 1024;

export function toUserSongSelectionId(id: string) {
  return `user:${id}`;
}

export type TemplateContent = {
  [key: string]: unknown;
  bismillah?: string;
  hostLabel?: string;
  hostNames?: string;
  introLine?: string;
  groomName?: string;
  brideName?: string;
  brideParentsLabel?: string;
  brideParents?: string;
  presenceLine?: string;
  weekday?: string;
  day?: string;
  monthYear?: string;
  time?: string;
  venueLabel?: string;
  venueName?: string;
  venueHall?: string;
  venueCity?: string;
  contactPhone?: string;
  mapsUrl?: string;
  hashtag?: string;
  blessing?: string;
  inviteLine?: string;
  footer?: string;
  shareText?: string;
  /** Owner-edited WhatsApp message; empty means it is built from the invitation details. */
  shareMessage?: string;
  /** "false" hides the corner Share button; empty/true keeps it visible. */
  shareEnabled?: string;
  envelopeTagline?: string;
  skipLabel?: string;
  openHint?: string;
  bismillahTranslation?: string;
  mashallahBadge?: string;
  headlinePrefix?: string;
  familyLine?: string;
  houseName?: string;
  eventDateIso?: string;
  eventEndIso?: string;
  countdownHeading?: string;
  countdownLiveLabel?: string;
  countdownSubtitle?: string;
  /** classic | ornate | rings | ribbon | minimal */
  countdownLayout?: string;
  /** classic | stacked | compact | split */
  heroLayout?: string;
  /** petals | stars | butterflies | sparkles | hearts | none */
  ambianceEffect?: string;
  /** Library or user song id, or empty / "none" for silence. */
  selectedSongId?: string;
  selectedSongTitle?: string;
  selectedSongUrl?: string;
  /** zigzag | editorial | rail | botanical | modern */
  programLayout?: string;
  programEyebrow?: string;
  programTitle?: string;
  programIntro?: string;
  programItems?: ProgramItem[];
  galleryEyebrow?: string;
  galleryTitle?: string;
  galleryIntro?: string;
  galleryCtaLabel?: string;
  /** Royal/wedding gallery layout id */
  galleryLayout?: string;
  galleryItems?: GalleryItem[];
  viewPhotoLabel?: string;
  locationEyebrow?: string;
  locationTitle?: string;
  locationIntro?: string;
  /** split | palace | folio | cards | compact */
  /** portrait | atlas | pane | pill */
  locationLayout?: string;
  destinationLabel?: string;
  addressFull?: string;
  addressShort?: string;
  googleMapsUrl?: string;
  copyAddressLabel?: string;
  hamdalah?: string;
  closingBlessing?: string;
  closingPresence?: string;
  replayLabel?: string;
  craftedBy?: string;
  addToCalendarLabel?: string;
  getDirectionsLabel?: string;
  calendarModalTitle?: string;
  calendarModalDesc?: string;
  googleCalendarLabel?: string;
  icsCalendarLabel?: string;
  dressCode?: string;
  dressColors?: string;
  dressPaletteLabel?: string;
  heroScript?: string;
  heroSideNote?: string;
  heroCtaLabel?: string;
  coupleTagline?: string;
  storySideNote?: string;
  storyScriptNote?: string;
  galleryLead?: string;
  galleryScript?: string;
  gallerySideNote?: string;
  eventsLead?: string;
  storyTitle?: string;
  storyText?: string;
  meetCoupleTitle?: string;
  meetCoupleIntro?: string;
  /** classic | oval | framed | stacked | cards */
  meetCoupleLayout?: string;
  groomLabel?: string;
  groomBio?: string;
  groomDetail?: string;
  brideLabel?: string;
  brideBio?: string;
  brideDetail?: string;
  loveStoryTitle?: string;
  loveStoryIntro?: string;
  /** journey | magazine | cards | path | album */
  loveStoryLayout?: string;
  loveStoryItems?: LoveStoryItem[];
  amenityOneLabel?: string;
  amenityOneDetail?: string;
  amenityTwoLabel?: string;
  amenityTwoDetail?: string;
  amenityThreeLabel?: string;
  amenityThreeDetail?: string;
  footerLayout?: string;
  storyLayout?: string;
  quoteLayout?: string;
  /** Section ids enabled for this invitation (template-specific catalog). */
  enabledSections?: string[];
};

export type ProgramItem = {
  time: string;
  title: string;
  description: string;
  url?: string;
  publicId?: string;
};

export type GalleryItem = {
  eyebrow: string;
  title: string;
  caption: string;
  url: string;
  publicId?: string;
};

export type LoveStoryItem = {
  icon: string;
  date: string;
  place: string;
  title: string;
  url?: string;
  publicId?: string;
};

export type InvitationTheme = {
  id: string;
  title: string;
  templateId: string;
};

export type TemplateImage = {
  slot: string;
  url: string;
  publicId?: string;
};

export function imageUrl(images: TemplateImage[] | undefined, slot: string) {
  return images?.find((image) => image.slot === slot)?.url || "";
}

export function withImageUrl(
  images: TemplateImage[] | undefined,
  slot: string,
  url: string
): TemplateImage[] {
  const next = [...(images || [])];
  const index = next.findIndex((image) => image.slot === slot);

  if (index >= 0) {
    next[index] = { ...next[index], url };
  } else {
    next.push({ slot, url });
  }

  return next;
}

export type ImageSlot =
  | "hero"
  | "heroAlt"
  | "couple"
  | "storyFeature"
  | "countdown"
  | "program"
  | "gallery"
  | "groom"
  | "bride"
  | "loveStory"
  | "envelope"
  | "story"
  | "venue"
  | "parentsLeft"
  | "parentsRight"
  | ListingImageSlot;

/** Catalog card photos (5:4) — set by admins, never copied into invitations. */
export type ListingImageSlot = "listingFront" | "listingBack";

export type PendingImage = {
  file: File;
  slot: ImageSlot;
  galleryIndex?: number;
  loveStoryIndex?: number;
  programIndex?: number;
};

export function rememberPendingImage(current: PendingImage[], next: PendingImage): PendingImage[] {
  return [
    ...current.filter((item) => {
      if (next.slot === "gallery") {
        return !(item.slot === "gallery" && item.galleryIndex === next.galleryIndex);
      }
      if (next.slot === "program") {
        return !(item.slot === "program" && item.programIndex === next.programIndex);
      }
      if (next.slot === "loveStory") {
        return !(item.slot === "loveStory" && item.loveStoryIndex === next.loveStoryIndex);
      }
      return item.slot !== next.slot;
    }),
    next,
  ];
}

export type InvitationSource = "template" | "work";

export type InvitationTemplate = {
  id: string;
  slug: string;
  name: string;
  description: string;
  isActive: boolean;
  /** Home-page listing rank; lower numbers appear first. */
  sortOrder?: number;
  /** Template list price in rupees. */
  actualPrice?: number;
  /** Template offer price in rupees. */
  offerPrice?: number;
  /** Work payment state — source of truth for Live vs Draft. */
  paymentStatus?: "unpaid" | "paid";
  /** Whole rupees charged when this work was published. */
  paidAmount?: number | null;
  isPublished?: boolean;
  publishedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
  source?: InvitationSource;
  images: TemplateImage[];
  categoryId: string;
  categoryName: string;
  templateId?: string;
  templateName?: string;
  templateSlug?: string;
  userId?: string;
  selectedThemeId: string;
  selectedThemeTitle: string;
  themes: InvitationTheme[];
  content: TemplateContent;
};

/** Owner or admin may open the work editor; everyone else should get a not-found experience. */
export function canEditWork(
  work: Pick<InvitationTemplate, "userId">,
  user: Pick<AdminUser, "id" | "role" | "isAdmin"> | null | undefined
) {
  if (!user) {
    return false;
  }

  if (user.role === "admin" || user.isAdmin) {
    return true;
  }

  return Boolean(work.userId && work.userId === user.id);
}

export function invitationApiBase(template: Pick<InvitationTemplate, "slug" | "source">) {
  const kind = template.source === "work" ? "works" : "templates";
  return `${API_URL}/api/${kind}/${template.slug}`;
}

export async function saveInvitationTheme(
  invitation: Pick<InvitationTemplate, "slug" | "source">,
  selectedThemeId: string
): Promise<{ selectedThemeId: string; themes?: InvitationTheme[] }> {
  const response = await authFetch(`${invitationApiBase(invitation)}/theme`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ selectedThemeId }),
  });
  const data = (await response.json()) as {
    success?: boolean;
    message?: string;
    template?: Pick<InvitationTemplate, "selectedThemeId" | "themes">;
    work?: Pick<InvitationTemplate, "selectedThemeId" | "themes">;
  };

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Could not change theme");
  }

  const saved = data.template || data.work;
  return { selectedThemeId: saved?.selectedThemeId || selectedThemeId, themes: saved?.themes };
}

export async function saveTemplatePricing(
  slug: string,
  pricing: { actualPrice: number; offerPrice: number }
): Promise<Pick<InvitationTemplate, "actualPrice" | "offerPrice">> {
  const response = await authFetch(`${API_URL}/api/templates/${slug}/pricing`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(pricing),
  });
  const data = (await response.json()) as {
    success?: boolean;
    message?: string;
    template?: Pick<InvitationTemplate, "actualPrice" | "offerPrice">;
  };

  if (!response.ok || !data.success || !data.template) {
    throw new Error(data.message || "Could not save pricing");
  }

  return { actualPrice: data.template.actualPrice, offerPrice: data.template.offerPrice };
}

export async function saveTemplateOrder(
  slug: string,
  sortOrder: number
): Promise<Pick<InvitationTemplate, "sortOrder">> {
  const response = await authFetch(`${API_URL}/api/templates/${slug}/order`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sortOrder }),
  });
  const data = (await response.json()) as {
    success?: boolean;
    message?: string;
    template?: Pick<InvitationTemplate, "sortOrder">;
  };

  if (!response.ok || !data.success || !data.template) {
    throw new Error(data.message || "Could not save order");
  }

  return { sortOrder: data.template.sortOrder };
}

export async function uploadTemplateListingImage(
  slug: string,
  slot: ListingImageSlot,
  file: File
): Promise<TemplateImage[]> {
  const body = new FormData();
  body.append("image", file);
  body.append("imageSlot", slot);

  const response = await authFetch(`${API_URL}/api/templates/${slug}`, {
    method: "PUT",
    body,
  });
  const data = (await response.json()) as {
    success?: boolean;
    message?: string;
    template?: Pick<InvitationTemplate, "images">;
  };

  if (!response.ok || !data.success || !data.template) {
    throw new Error(data.message || "Could not upload listing photo");
  }

  return data.template.images || [];
}

export function invitationDoneHref(
  template: Pick<InvitationTemplate, "source">,
  role?: AdminUser["role"]
) {
  if (template.source === "work") {
    return role === "admin" ? "/admin/works" : "/user/invitations";
  }

  return "/admin/templates";
}

export function invitationPreviewHref(
  template: Pick<InvitationTemplate, "slug" | "source">,
  role?: AdminUser["role"]
) {
  if (template.source === "work") {
    return `/${template.slug}`;
  }

  if (role === "admin") {
    return `/admin/templates/${template.slug}`;
  }

  return `/preview/${template.slug}`;
}

export function invitationEditHref(
  template: Pick<InvitationTemplate, "slug" | "source">,
  role?: AdminUser["role"]
) {
  if (template.source === "work") {
    return role === "admin" ? `/admin/works/${template.slug}/edit` : `/user/works/${template.slug}/edit`;
  }

  return `${invitationPreviewHref(template, role)}/edit`;
}

export function invitationLiveHref(template: Pick<InvitationTemplate, "slug">) {
  return `/${template.slug}`;
}

/** Guest-facing live link is valid only after payment. */
export function isInvitationLive(
  work: Pick<InvitationTemplate, "paymentStatus" | "isPublished" | "source">
) {
  if (work.source === "template") {
    return false;
  }

  if (work.paymentStatus === "paid") {
    return true;
  }

  if (work.paymentStatus === "unpaid") {
    return false;
  }

  // Legacy rows before paymentStatus was exposed.
  return work.isPublished === true;
}

export function invitationTitle(template: InvitationTemplate) {
  return (
    template.content.hostNames ||
    [template.content.groomName, template.content.brideName].filter(Boolean).join(" & ") ||
    template.name
  );
}

/** Public catalog/preview reads; keep short so admin edits show up soon. */
const PUBLIC_REVALIDATE_SECONDS = 60;
/** Cap SSR waits so a down API cannot hold Suspense streams open until abort. */
const SERVER_FETCH_TIMEOUT_MS = 8_000;

type FetchFreshness = {
  /** Skip the Data Cache (admin / editor reads that must be current). */
  fresh?: boolean;
  revalidate?: number;
  /** Send auth cookies (needed for unpaid draft works). */
  credentials?: RequestCredentials;
};

type ListFetchOptions = FetchFreshness & {
  credentials?: RequestCredentials;
};

function fetchCacheInit(options: FetchFreshness = {}) {
  if (options.fresh || options.credentials) {
    return { cache: "no-store" as const };
  }

  return { next: { revalidate: options.revalidate ?? PUBLIC_REVALIDATE_SECONDS } };
}

function serverFetchSignal(): AbortSignal | undefined {
  if (typeof window !== "undefined") {
    return undefined;
  }

  return AbortSignal.timeout(SERVER_FETCH_TIMEOUT_MS);
}

/** Forward auth cookies on the server; browsers use credentials: include. */
async function authCookieHeader(): Promise<HeadersInit> {
  if (typeof window !== "undefined") {
    return {};
  }

  try {
    const { cookies } = await import("next/headers");
    const store = await cookies();
    const header = store
      .getAll()
      .map((cookie) => `${cookie.name}=${cookie.value}`)
      .join("; ");
    return header ? { Cookie: header } : {};
  } catch {
    return {};
  }
}

async function readInvitationOnce(
  url: string,
  key: "template" | "work",
  options: FetchFreshness = {}
): Promise<InvitationTemplate | null> {
  const headers = options.credentials ? await authCookieHeader() : {};
  const fetcher = options.credentials ? authFetch : fetch;
  const response = await fetcher(url, {
    ...fetchCacheInit(options),
    signal: serverFetchSignal(),
    ...(options.credentials ? { credentials: options.credentials, headers } : {}),
  });

  if (!response.ok) {
    return null;
  }

  const data = (await response.json()) as {
    success?: boolean;
    template?: InvitationTemplate;
    work?: InvitationTemplate;
  };

  const invitation = key === "work" ? data.work || data.template : data.template;
  return data.success && invitation ? invitation : null;
}

async function readInvitation(
  url: string,
  key: "template" | "work",
  options: FetchFreshness = {}
): Promise<InvitationTemplate | null> {
  try {
    return await readInvitationOnce(url, key, options);
  } catch {
    // One retry covers brief API/Mongo blips that otherwise become preview 404s.
    try {
      await new Promise((resolve) => setTimeout(resolve, 250));
      return await readInvitationOnce(url, key, options);
    } catch {
      return null;
    }
  }
}

export function resolveTemplateSlug(slug: string) {
  return slug;
}

async function readList<T>(
  url: string,
  key: "templates" | "categories" | "works" | "songs",
  options: ListFetchOptions = {}
): Promise<T[]> {
  try {
    const headers = options.credentials ? await authCookieHeader() : {};
    const fetcher = options.credentials ? authFetch : fetch;
    const response = await fetcher(url, {
      ...fetchCacheInit({
        fresh: options.fresh || Boolean(options.credentials),
        revalidate: options.revalidate,
      }),
      signal: serverFetchSignal(),
      ...(options.credentials ? { credentials: options.credentials, headers } : {}),
    });
    const data = (await response.json()) as {
      success?: boolean;
      templates?: T[];
      categories?: T[];
      works?: T[];
      songs?: T[];
      message?: string;
    };

    if (!response.ok || !data.success) {
      throw new Error(data.message || `Failed to load ${key}`);
    }

    return (data[key] as T[] | undefined) || [];
  } catch (error) {
    if (options.credentials) {
      throw error;
    }
    return [];
  }
}

export function fetchTemplate(slug: string, options: FetchFreshness = {}) {
  return readInvitation(`${API_URL}/api/templates/${resolveTemplateSlug(slug)}`, "template", options);
}

export function fetchTemplates(options: ListFetchOptions = {}) {
  return readList<InvitationTemplate>(`${API_URL}/api/templates`, "templates", options);
}

export function fetchCategories(options: ListFetchOptions = {}) {
  return readList<Category>(`${API_URL}/api/categories`, "categories", options);
}

export function fetchSongs(options: ListFetchOptions = {}) {
  return readList<InvitationSong>(`${API_URL}/api/admin-songs`, "songs", options);
}

export async function fetchMyWorkSong(workId: string): Promise<UserInvitationSong | null> {
  const response = await authFetch(
    `${API_URL}/api/user-songs/mine?workId=${encodeURIComponent(workId)}`,
    { method: "GET" }
  );
  const data = (await response.json()) as {
    success?: boolean;
    song?: UserInvitationSong | null;
    message?: string;
  };
  if (!response.ok || !data.success) {
    throw new Error(data.message || "Could not load your song");
  }
  return data.song || null;
}

export async function uploadMyWorkSong(input: {
  workId: string;
  file: File;
  title?: string;
}): Promise<UserInvitationSong> {
  const formData = new FormData();
  formData.append("workId", input.workId);
  formData.append("audio", input.file);
  if (input.title?.trim()) {
    formData.append("title", input.title.trim());
  }

  const response = await authFetch(`${API_URL}/api/user-songs`, {
    method: "POST",
    body: formData,
  });
  const data = (await response.json()) as {
    success?: boolean;
    song?: UserInvitationSong;
    message?: string;
  };
  if (!response.ok || !data.success || !data.song) {
    throw new Error(data.message || "Could not upload song");
  }
  return data.song;
}

export async function deleteMyWorkSong(songId: string): Promise<void> {
  const response = await authFetch(`${API_URL}/api/user-songs/${songId}`, {
    method: "DELETE",
  });
  const data = (await response.json()) as { success?: boolean; message?: string };
  if (!response.ok || !data.success) {
    throw new Error(data.message || "Could not delete song");
  }
}

export function fetchWorks(options: ListFetchOptions = {}) {
  return readList<InvitationTemplate>(`${API_URL}/api/works`, "works", {
    credentials: options.credentials || "include",
    fresh: true,
  });
}

export type StudioUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "customer" | "admin";
  emailVerified: boolean;
  createdAt?: string;
};

export async function fetchCurrentUser(): Promise<AdminUser | null> {
  try {
    const headers = await authCookieHeader();
    const response = await fetch(`${API_URL}/api/auth/me`, {
      cache: "no-store",
      credentials: "include",
      headers,
    });

    if (!response.ok) {
      return null;
    }

    const data = (await response.json()) as { user?: AdminUser | null };
    return data.user || null;
  } catch {
    return null;
  }
}

export async function fetchUsers(): Promise<StudioUser[]> {
  const response = await authFetch(`${API_URL}/api/users`, {
    cache: "no-store",
  });
  const data = (await response.json()) as {
    success?: boolean;
    users?: StudioUser[];
    message?: string;
  };

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Failed to load users");
  }

  return data.users || [];
}

export function fetchWork(slug: string, options: FetchFreshness = {}) {
  // Pass credentials: "include" for unpaid draft access (owner/admin editors).
  // Public live pages omit it so anonymous guests only receive paid works.
  return readInvitation(`${API_URL}/api/works/${slug}`, "work", options);
}

export async function createWork(body: Record<string, unknown>) {
  const response = await authFetch(`${API_URL}/api/works`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await response.json()) as {
    success?: boolean;
    message?: string;
    work?: InvitationTemplate;
  };

  if (!response.ok || !data.success || !data.work) {
    throw new Error(data.message || "Could not create work");
  }

  return data.work;
}

export async function updateWork(
  slug: string,
  content: TemplateContent,
  image?: PendingImage
) {
  const body = new FormData();
  body.append("content", JSON.stringify(content));

  if (image) {
    body.append("image", image.file);
    body.append("imageSlot", image.slot);
    if (image.galleryIndex !== undefined) {
      body.append("galleryIndex", String(image.galleryIndex));
    }
    if (image.loveStoryIndex !== undefined) {
      body.append("loveStoryIndex", String(image.loveStoryIndex));
    }
    if (image.programIndex !== undefined) {
      body.append("programIndex", String(image.programIndex));
    }
  }

  const response = await authFetch(`${API_URL}/api/works/${slug}`, {
    method: "PUT",
    body,
  });
  const data = (await response.json()) as {
    success?: boolean;
    message?: string;
    work?: InvitationTemplate;
  };

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Could not save invitation");
  }

  return data.work;
}

export interface PaymentOrder {
  orderId: string;
  orderNumber: string;
  gatewayOrderId: string;
  amount: number;
  displayAmount: string;
  actualDisplayAmount?: string;
  currency: string;
  keyId: string;
  isMock: boolean;
  alreadyPaid?: boolean;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  notes?: Record<string, string>;
}

export interface PaymentVerifyResult {
  success: boolean;
  status: string;
  orderNumber: string;
  workSlug?: string;
  publishedUrl?: string;
}

export async function createPaymentOrder(input: {
  templateId: string;
  workSlug?: string;
  draftName?: string;
}): Promise<PaymentOrder> {
  const response = await authFetch(`${API_URL}/api/payments/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = (await response.json()) as {
    success?: boolean;
    message?: string;
    order?: PaymentOrder;
  };
  if (!response.ok || !data.success || !data.order) {
    throw new Error(data.message || "Failed to create payment order");
  }
  return data.order;
}

export async function verifyPayment(input: {
  orderId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): Promise<PaymentVerifyResult> {
  const response = await authFetch(`${API_URL}/api/payments/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  const data = (await response.json()) as {
    success?: boolean;
    message?: string;
    result?: PaymentVerifyResult;
  };
  if (!response.ok || !data.success || !data.result) {
    throw new Error(data.message || "Payment verification failed");
  }
  return data.result;
}
