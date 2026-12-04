import type { Session, SessionSlot } from "@/lib/types";
import { sessions } from "@/content/sessions";

export function getUpcomingSessions(
  programmeSlug?: string,
  now: Date = new Date()
): Session[] {
  const today = now.toISOString().slice(0, 10);
  return sessions
    .filter((s) => s.published && sessionEarliestDate(s) >= today)
    .filter((s) => (programmeSlug ? s.programme === programmeSlug : true))
    .sort((a, b) => sessionEarliestDate(a).localeCompare(sessionEarliestDate(b)));
}

// Canonical slot list: use `slots` when present, else synthesise one from the
// legacy flat fields. Used everywhere the UI needs per-slot rendering.
export function getSlots(s: Session): SessionSlot[] {
  if (s.slots && s.slots.length > 0) return s.slots;
  return [{
    dateStart: s.dateStart,
    dateEnd: s.dateEnd,
    timeStart: s.timeStart,
    timeEnd: s.timeEnd,
    mode: s.mode,
  }];
}

// Earliest slot's dateStart — the value used for sorting and "upcoming"
// filtering. Multi-slot sessions use the first calendar slot.
export function sessionEarliestDate(s: Session): string {
  const slots = getSlots(s);
  return slots.reduce((min, slot) => slot.dateStart < min ? slot.dateStart : min, slots[0].dateStart);
}

// Latest slot's dateEnd — useful for the calendar's "still-running" shading.
export function sessionLatestDate(s: Session): string {
  const slots = getSlots(s);
  return slots.reduce((max, slot) => slot.dateEnd > max ? slot.dateEnd : max, slots[0].dateEnd);
}

export function formatHKDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00+08:00`);
  return d.toLocaleDateString("en-HK", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Hong_Kong",
  });
}

export function formatHKDateRange(start: string, end: string): string {
  if (start === end) return formatHKDate(start);
  const a = new Date(`${start}T00:00:00+08:00`);
  const b = new Date(`${end}T00:00:00+08:00`);
  const sameMonth = a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();
  if (sameMonth) {
    const month = a.toLocaleDateString("en-HK", { month: "short", timeZone: "Asia/Hong_Kong" });
    const year = a.toLocaleDateString("en-HK", { year: "numeric", timeZone: "Asia/Hong_Kong" });
    return `${a.getDate()}–${b.getDate()} ${month} ${year}`;
  }
  return `${formatHKDate(start)} – ${formatHKDate(end)}`;
}

// Short date like "12 Dec 2026" (no weekday) — matches the Part 3 table.
export function formatHKDateShort(iso: string): string {
  const d = new Date(`${iso}T00:00:00+08:00`);
  return d.toLocaleDateString("en-HK", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Hong_Kong",
  });
}

// Short range like "19 – 20 Dec 2026" or "30 – 31 Jan 2027". Uses an en-dash
// with spaces for legibility, matching the mockup copy exactly.
export function formatHKDateShortRange(start: string, end: string): string {
  if (start === end) return formatHKDateShort(start);
  const a = new Date(`${start}T00:00:00+08:00`);
  const b = new Date(`${end}T00:00:00+08:00`);
  const sameMonth = a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();
  if (sameMonth) {
    const month = a.toLocaleDateString("en-HK", { month: "short", timeZone: "Asia/Hong_Kong" });
    const year = a.toLocaleDateString("en-HK", { year: "numeric", timeZone: "Asia/Hong_Kong" });
    return `${a.getDate()} – ${b.getDate()} ${month} ${year}`;
  }
  return `${formatHKDateShort(start)} – ${formatHKDateShort(end)}`;
}

// "10:00 am – 12:00 pm". The mockups use lower-case am/pm; we match.
export function formatTimeRange(timeStart: string, timeEnd: string): string {
  return `${formatTime(timeStart)} – ${formatTime(timeEnd)}`;
}

function formatTime(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return hhmm;
  const period = h < 12 ? "am" : "pm";
  const twelve = ((h + 11) % 12) + 1;
  const mm = m === 0 ? "" : `:${String(m).padStart(2, "0")}`;
  return `${twelve}${mm} ${period}`;
}

// Location label: explicit venue wins; else derive from the first slot's
// mode (virtual ⇒ "Online (Zoom)", on-site ⇒ "Hong Kong"). Hong Kong is the
// default on-site city for every published session in this project.
export function sessionLocation(s: Session): string {
  if (s.venue && s.venue.trim()) return s.venue.trim();
  const slot = getSlots(s)[0];
  return slot.mode === "virtual" ? "Online (Zoom)" : "Hong Kong";
}

// Participants label: explicit text wins; else from the legacy numeric field.
export function sessionParticipants(s: Session): string {
  if (s.participantsText && s.participantsText.trim()) return s.participantsText.trim();
  return typeof s.participants === "number" ? `${s.participants} seats` : s.participants;
}

// The fee pill. Returns null when the session has no fee set (brief §5:
// "A session with no fee shows no fee pill."). Returns kind="free" when the
// text is "Free" — that triggers the rose pill; everything else uses the
// gold-outline pill with the paid text.
export function sessionFeePill(s: Session): { kind: "free" | "paid"; text: string } | null {
  const raw = (s.feeText ?? "").trim();
  if (raw) {
    const isFree = raw.toLowerCase() === "free";
    return isFree ? { kind: "free", text: "Free" } : { kind: "paid", text: raw };
  }
  if (typeof s.feeHKD === "number" && s.feeHKD > 0) {
    return { kind: "paid", text: `HK$ ${s.feeHKD.toLocaleString("en-HK")}` };
  }
  return null;
}

// Event label: an explicit `event` string overrides; otherwise the caller's
// `programmeFullName` (looked up from content/programmes.ts) is used.
export function sessionEvent(s: Session, programmeFullName: string): string {
  if (s.event && s.event.trim()) return s.event.trim();
  return programmeFullName;
}
