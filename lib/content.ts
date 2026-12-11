import { programmes } from "@/content/programmes";
import { programmeFamilies } from "@/content/programmeFamilies";
import { sessions } from "@/content/sessions";
import { trainers } from "@/content/trainers";
import { testimonials } from "@/content/testimonials";
import { glimpses } from "@/content/glimpses";
import { homeIntents } from "@/content/homeIntents";
import { siteSettings } from "@/content/siteSettings";
import type { PageEntry, Programme, ProgrammeFamily, ProgrammeFamilySlug, ProgrammeKind, Session, Testimonial } from "@/lib/types";
import { programmeId } from "@/lib/programmes";

// Strip a trailing " | EKAA Hong Kong" or " — EKAA Hong Kong" from
// legacy seoTitle strings. app/layout.tsx owns the title template now,
// so the suffix must land exactly once; baking it into content made
// every detail page render "Level 1 ... | EKAA Hong Kong | EKAA Hong
// Kong" in document.title.
export function stripSiteSuffix(title: string): string {
  return title.replace(/\s*[|—–-]\s*EKAA Hong Kong\s*$/, "");
}

export function getFamily(slug: ProgrammeFamilySlug): ProgrammeFamily | undefined {
  return programmeFamilies.find((f) => f.slug === slug && f.published);
}

export function getProgrammesInFamily(slug: ProgrammeFamilySlug): Programme[] {
  return programmes
    .filter((p) => p.published && p.family === slug)
    .sort((a, b) => a.order - b.order);
}

// Family-page grid view: filters by kind so each visual group pulls just its
// members. Hypnotherapy renders only 'level'; DECODE renders three sections
// (level / awareness / masterclass); TASSO renders 'level' (its 6 modules).
export function getProgrammesForFamilyGrid(
  slug: ProgrammeFamilySlug,
  kind: ProgrammeKind = "level"
): Programme[] {
  return getProgrammesInFamily(slug).filter((p) => (p.kind ?? "level") === kind);
}

// Slugs are only unique within a family (hypnotherapy/level-1 and
// decode/level-1 both exist). Scope every lookup so one route can't accidentally
// render another's programme.
export function getProgramme(slug: string, family?: ProgrammeFamilySlug): Programme | undefined {
  return programmes.find(
    (p) => p.slug === slug && p.published && (!family || p.family === family)
  );
}

// `programmeId` here is the composite `"<family>/<slug>"`, not a bare slug.
// Callers should build it via `programmeId(programme)` from @/lib/programmes.
// Passing a bare slug will not match (two Level 1s otherwise look identical).
export function getSessionsForProgramme(programmeId: string): Session[] {
  return sessions
    .filter((s) => s.published && s.programme === programmeId)
    .sort((a, b) => a.dateStart.localeCompare(b.dateStart));
}

// Sum of durationDays for every published 'level' programme in the family —
// drives the opening-band "N days" fact. Non-level kinds (awareness,
// masterclass, extra) don't count toward the career path total.
export function familyTotalDays(slug: ProgrammeFamilySlug): number {
  return getProgrammesForFamilyGrid(slug, "level").reduce((n, p) => n + p.durationDays, 0);
}

export function getTestimonialsForHome(): Testimonial[] {
  return testimonials.filter((t) => t.showOnHome);
}

export function getTestimonialsForFamily(slug: ProgrammeFamilySlug): Testimonial[] {
  // Testimonials may key off either the family slug or a composite programme
  // id ("family/slug"). Match either so existing content continues to work.
  const programmeIds = new Set(getProgrammesInFamily(slug).map(programmeId));
  return testimonials.filter((t) => t.programme === slug || programmeIds.has(t.programme));
}

export function getPage(key: string): PageEntry | undefined {
  return siteSettings.pages[key];
}

export function isPagePublished(key: string): boolean {
  return Boolean(siteSettings.pages[key]?.published);
}

export function getPublishedPagesByGroup(group: PageEntry["group"]): PageEntry[] {
  return Object.values(siteSettings.pages).filter((p) => p.group === group && p.published);
}

export { programmes, programmeFamilies, sessions, trainers, testimonials, glimpses, homeIntents, siteSettings };
