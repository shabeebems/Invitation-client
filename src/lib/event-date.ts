/** Shared event-date helpers for invite editors and forms. */

export const EVENT_DATE_MAX_MONTHS = 6;

export const EVENT_DATE_TOO_SOON_MESSAGE =
  "Event date must be after today. The earliest you can choose is tomorrow.";

export const EVENT_DATE_TOO_LATE_MESSAGE =
  "Event date must be within 6 months of when this invitation was created.";

export type EventDateOptions = {
  now?: Date;
  /** Invitation createdAt — the 6-month window starts from this day. Defaults to now. */
  createdAt?: Date | string | null;
};

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function toLocalDateKey(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function resolveCreatedAt(createdAt: EventDateOptions["createdAt"], now: Date) {
  if (!createdAt) {
    return now;
  }

  const date = createdAt instanceof Date ? createdAt : new Date(createdAt);
  return Number.isNaN(date.getTime()) ? now : date;
}

/** Local calendar date key for the earliest allowed event day (tomorrow). */
export function earliestEventDateKey(now = new Date()) {
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return toLocalDateKey(tomorrow);
}

/** Last calendar day allowed: createdAt + 6 months. */
export function latestEventDateKey(createdAt: Date | string | null | undefined = new Date()) {
  const base = resolveCreatedAt(createdAt, new Date());
  const latest = new Date(base.getFullYear(), base.getMonth() + EVENT_DATE_MAX_MONTHS, base.getDate());
  return toLocalDateKey(latest);
}

/** `datetime-local` min value: start of tomorrow. */
export function minDatetimeLocal(now = new Date()) {
  return `${earliestEventDateKey(now)}T00:00`;
}

/** `datetime-local` max value: end of the last allowed day from createdAt. */
export function maxDatetimeLocal(createdAt: Date | string | null | undefined = new Date()) {
  return `${latestEventDateKey(createdAt)}T23:59`;
}

/** True when the chosen calendar day is tomorrow or later and within 6 months of createdAt. */
export function isEventDateAllowed(value: string, options: EventDateOptions = {}) {
  if (!value) {
    return false;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return false;
  }

  const now = options.now ?? new Date();
  const createdAt = resolveCreatedAt(options.createdAt, now);
  const key = toLocalDateKey(date);

  return key >= earliestEventDateKey(now) && key <= latestEventDateKey(createdAt);
}

function formatDateKey(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Short, friendly explanation of which dates can be picked and why. */
export function eventDateRangeHint(
  createdAt?: Date | string | null,
  now: Date = new Date()
) {
  const to = formatDateKey(latestEventDateKey(resolveCreatedAt(createdAt, now)));
  return `Choose a date within ${EVENT_DATE_MAX_MONTHS} months (up to ${to})`;
}

/** Human message when a date fails the window; empty when allowed. */
export function eventDateError(value: string, options: EventDateOptions = {}) {
  if (!value) {
    return EVENT_DATE_TOO_SOON_MESSAGE;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return EVENT_DATE_TOO_SOON_MESSAGE;
  }

  const now = options.now ?? new Date();
  const createdAt = resolveCreatedAt(options.createdAt, now);
  const key = toLocalDateKey(date);

  if (key < earliestEventDateKey(now)) {
    return EVENT_DATE_TOO_SOON_MESSAGE;
  }

  if (key > latestEventDateKey(createdAt)) {
    return `${EVENT_DATE_TOO_LATE_MESSAGE} Please choose a date on or before ${formatDateKey(
      latestEventDateKey(createdAt)
    )}.`;
  }

  return "";
}

export function toDatetimeLocal(iso?: string) {
  if (!iso) {
    return "";
  }

  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(
    date.getMinutes()
  )}`;
}

function formatClock(date: Date) {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const h12 = hours % 12 || 12;
  const ampm = hours >= 12 ? "PM" : "AM";
  return `${String(h12).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${ampm}`;
}

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/** Visible form label, e.g. `10 Jan 2027, 07:41 PM`. */
export function formatEventDateDisplay(value: string) {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const month = SHORT_MONTHS[date.getMonth()];
  return `${date.getDate()} ${month} ${date.getFullYear()}, ${formatClock(date)}`;
}

export type EventDateParts = {
  weekday: string;
  day: string;
  monthYear: string;
  time: string;
};

export function partsFromEventDate(value: string, categoryName = "wedding"): EventDateParts {
  if (!value) {
    return { weekday: "", day: "", monthYear: "", time: "" };
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return { weekday: "", day: "", monthYear: "", time: "" };
  }

  const clock = formatClock(date);
  const house = /house/i.test(categoryName);
  const wedding = /wedding|nikah|engag|royal/i.test(categoryName) || !categoryName;

  return {
    weekday: date.toLocaleDateString("en-US", { weekday: "long" }),
    day: String(date.getDate()),
    monthYear: date.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
    time: house ? `${clock} onwards` : wedding ? `At ${clock}` : clock,
  };
}

/** Normalize datetime-local or ISO input to a stored ISO string. */
export function toEventDateIso(value: string) {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toISOString();
}
