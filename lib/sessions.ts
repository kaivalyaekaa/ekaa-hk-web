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

// Family-level filter — any session whose programme slug is in the given set.
// Used by programme landings (Hypnotherapy / DECODE / TASSO / Workshops)
// to surface all sessions across their member programmes.
export function getUpcomingSessionsByProgrammeSlugs(
  programmeSlugs: string[],
  now: Date = new Date()
): Session[] {
  const today = now.toISOString().slice(0, 10);
  const slugSet = new Set(programmeSlugs);
  return sessions
    .filter((s) => s.published && slugSet.has(s.programme) && sessionEarliestDate(s) >= today)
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

// Pure date formatters live in lib/dates.ts so the test harness can import
// them directly under `node --experimental-strip-types`. Re-export them
// here so existing call sites don't have to change their import path.
export {
  formatHKDate,
  formatHKDateRange,
  formatHKDateShort,
  formatHKDateShortRange,
  formatTimeRange,
} from "./dates";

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
