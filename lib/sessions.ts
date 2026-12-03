import type { Session } from "@/lib/types";
import { sessions } from "@/content/sessions";

export function getUpcomingSessions(
  programmeSlug?: string,
  now: Date = new Date()
): Session[] {
  const today = now.toISOString().slice(0, 10);
  return sessions
    .filter((s) => s.published && s.dateStart >= today)
    .filter((s) => (programmeSlug ? s.programme === programmeSlug : true))
    .sort((a, b) => a.dateStart.localeCompare(b.dateStart));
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
