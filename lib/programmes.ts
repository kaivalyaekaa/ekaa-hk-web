import type { Programme } from "@/lib/types";
import { programmes } from "@/content/programmes";

// Programme slugs are not unique across families (Hypnotherapy and DECODE
// both have `level-1`..`level-4`). The canonical identity is composite:
// `"<family>/<slug>"`. Use this everywhere a value needs to resolve back to
// exactly one programme: Session.programme, the contact-form dropdown
// value, the ScheduleView Map key, the enquiry-API `programme` parameter,
// and React list keys.
//
// URLs are UNchanged — `/hypnotherapy/level-1` and `/decode/level-1` still
// work as before; the composite id is only for in-code identity.

export function programmeId(p: Programme): string {
  return `${p.family}/${p.slug}`;
}

export function splitProgrammeId(id: string): { family: string; slug: string } | null {
  const i = id.indexOf("/");
  if (i < 0) return null;
  return { family: id.slice(0, i), slug: id.slice(i + 1) };
}

export function findProgrammeById(id: string): Programme | undefined {
  const parts = splitProgrammeId(id);
  if (parts) {
    return programmes.find(
      (p) => p.published && p.family === parts.family && p.slug === parts.slug
    );
  }
  // Legacy bare-slug lookup (returns first match — may be ambiguous across
  // families). Kept only so pre-Part-4 enquiry rows don't throw.
  return programmes.find((p) => p.published && p.slug === id);
}

export function programmeIdsInFamily(familySlug: string): string[] {
  return programmes
    .filter((p) => p.published && p.family === familySlug)
    .map(programmeId);
}
