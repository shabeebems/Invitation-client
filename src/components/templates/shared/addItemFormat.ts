const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTHS_UPPER = MONTHS_LONG.map((m) => m.toUpperCase());
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function parseIsoDate(isoDate: string): { y: number; m: number; d: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return null;
  return { y: Number(match[1]), m: Number(match[2]), d: Number(match[3]) };
}

/** "2027-11-20" + "4:00 PM" → "20 Nov 2027, Friday • 4:00 PM" */
export function formatDateTimeLabel(isoDate: string, clock = ""): string {
  const parsed = parseIsoDate(isoDate);
  if (!parsed) return [isoDate, clock].filter(Boolean).join(" • ");
  const date = new Date(parsed.y, parsed.m - 1, parsed.d);
  const label = `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}, ${WEEKDAYS[date.getDay()]}`;
  return clock.trim() ? `${label} • ${clock.trim()}` : label;
}

/** "2021-03-05" → "5 Mar 2021" */
export function formatShortDate(isoDate: string): string {
  const parsed = parseIsoDate(isoDate);
  if (!parsed) return isoDate;
  return `${parsed.d} ${MONTHS_SHORT[parsed.m - 1]} ${parsed.y}`;
}

/** "2019-03-12" → "March 2019" */
export function formatMonthYear(isoDate: string): string {
  const parsed = parseIsoDate(isoDate);
  if (!parsed) return isoDate;
  return `${MONTHS_LONG[parsed.m - 1]} ${parsed.y}`;
}

/** "2027-02-14" → "14|FEBRUARY" */
export function formatDayMonthPipe(isoDate: string): string {
  const parsed = parseIsoDate(isoDate);
  if (!parsed) return isoDate;
  return `${parsed.d}|${MONTHS_UPPER[parsed.m - 1]}`;
}
