import type { HomeIntent } from "@/lib/types";

// The five "ways in" on the home page. TASSO line and Family Constellation
// line are pending from EKAA (§9); with `line` unset the tile falls back to
// label-only per the brief, no placeholder text.
export const homeIntents: HomeIntent[] = [
  {
    slug: "decode",
    label: "DECODE",
    line: "I want to learn the science of the subconscious for self-healing.",
    href: "/decode",
    tint: "rose",
    order: 1,
  },
  {
    slug: "hypnotherapy",
    label: "HYPNOTHERAPY",
    line: "I want to train as a therapist and build a career in healing.",
    href: "/hypnotherapy",
    tint: "plum",
    order: 2,
  },
  {
    slug: "tasso",
    label: "TASSO",
    href: "/tasso",
    tint: "cream",
    order: 3,
  },
  {
    slug: "family-constellation",
    label: "FAMILY CONSTELLATION",
    href: "/workshops/family-constellation",
    tint: "rose",
    order: 4,
  },
  {
    slug: "workshops",
    label: "WORKSHOPS",
    line: "I want to heal through a retreat experience.",
    href: "/workshops",
    tint: "plum",
    order: 5,
  },
];
