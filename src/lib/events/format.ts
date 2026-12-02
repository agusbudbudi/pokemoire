import type { EventKind, StoreEvent } from "./types";

export const EVENT_KIND: Record<
  EventKind,
  { label: string; art: "cards" | "chest" }
> = {
  tournament: { label: "Turnamen", art: "cards" },
  meetup: { label: "Meetup", art: "cards" },
  promo: { label: "Promo", art: "chest" },
  release: { label: "Lot baru", art: "chest" },
  other: { label: "Event", art: "cards" },
};

const TZ = "Asia/Jakarta";
const dateOnly = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);
const toDate = (s: string) => new Date(dateOnly(s) ? `${s}T00:00:00+07:00` : s);

const fmt = (opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("id-ID", { timeZone: TZ, ...opts });
const dayMonthYear = fmt({ day: "numeric", month: "short", year: "numeric" });
const dayMonth = fmt({ day: "numeric", month: "short" });
const dayOnly = fmt({ day: "numeric" });
const timeFmt = fmt({ hour: "2-digit", minute: "2-digit", hour12: false });
const monthShort = fmt({ month: "short" });

/** Tanggal besar di kartu: { day: "13", month: "DES" } */
export function dateBadge(e: StoreEvent) {
  const d = toDate(e.startDate);
  return {
    day: dayOnly.format(d),
    month: monthShort.format(d).replace(".", "").toUpperCase(),
  };
}

/** "13 Des 2026 · 19.00 WIB", "20 – 31 Des 2026", "28 Des 2026 – 3 Jan 2027" */
export function dateLine(e: StoreEvent): string {
  const s = toDate(e.startDate);
  const withTime = !dateOnly(e.startDate)
    ? ` · ${timeFmt.format(s).replace(":", ".")} WIB`
    : "";
  if (!e.endDate || e.endDate.slice(0, 10) === e.startDate.slice(0, 10)) {
    return `${dayMonthYear.format(s)}${withTime}`;
  }
  const end = toDate(e.endDate);
  const sameYear = s.getFullYear() === end.getFullYear();
  const sameMonth = sameYear && monthShort.format(s) === monthShort.format(end);
  const head = sameMonth
    ? dayOnly.format(s)
    : sameYear
      ? dayMonth.format(s)
      : dayMonthYear.format(s);
  return `${head} – ${dayMonthYear.format(end)}`;
}
