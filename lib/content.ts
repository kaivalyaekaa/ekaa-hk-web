import { programmes } from "@/content/programmes";
import { programmeFamilies } from "@/content/programmeFamilies";
import { sessions } from "@/content/sessions";
import { trainers } from "@/content/trainers";
import { testimonials } from "@/content/testimonials";
import { glimpses } from "@/content/glimpses";
import { homeIntents } from "@/content/homeIntents";
import { siteSettings } from "@/content/siteSettings";
import type { Programme, ProgrammeFamily, ProgrammeFamilySlug, Session, Testimonial } from "@/lib/types";

export function getFamily(slug: ProgrammeFamilySlug): ProgrammeFamily | undefined {
  return programmeFamilies.find((f) => f.slug === slug && f.published);
}

export function getProgrammesInFamily(slug: ProgrammeFamilySlug): Programme[] {
  return programmes
    .filter((p) => p.published && p.family === slug)
    .sort((a, b) => a.order - b.order);
}

export function getProgramme(slug: string): Programme | undefined {
  return programmes.find((p) => p.slug === slug && p.published);
}

export function getSessionsForProgramme(programmeSlug: string): Session[] {
  return sessions
    .filter((s) => s.published && s.programme === programmeSlug)
    .sort((a, b) => a.dateStart.localeCompare(b.dateStart));
}

export function familyTotalDays(slug: ProgrammeFamilySlug): number {
  return getProgrammesInFamily(slug).reduce((n, p) => n + p.durationDays, 0);
}

export function getTestimonialsForHome(): Testimonial[] {
  return testimonials.filter((t) => t.showOnHome);
}

export function getTestimonialsForFamily(slug: ProgrammeFamilySlug): Testimonial[] {
  const programmeSlugs = new Set(getProgrammesInFamily(slug).map((p) => p.slug));
  return testimonials.filter((t) => t.programme === slug || programmeSlugs.has(t.programme));
}

export { programmes, programmeFamilies, sessions, trainers, testimonials, glimpses, homeIntents, siteSettings };
