import type { HomeIntent } from "@/lib/types";

// The five "ways in" on the home page. P3 §4.1 provides the two lines for
// TASSO and Family Constellation that were previously flagged pending —
// Part 4 §4 explicitly says "either give them the one-line copy from P3
// §4.1 or drop them from the row". They are noted here with a comment so
// EKAA can approve / revise during their review; the HomeStarts row drops
// an intent whose `line` is empty rather than showing a labelled row with
// no sentence.
//
// `mark` is intentionally unset on every intent until the graphic
// designer delivers the `start-{slug}.png` files specced in
// `docs/DESIGN_ASSETS.md`. When one lands, set `mark` to the file path
// and the ring picks it up — no component change needed.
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
    // Awaiting EKAA approval (P3 §7).
    line: "I want to train in Transpersonal Regression Therapy.",
    href: "/tasso",
    tint: "cream",
    order: 3,
  },
  {
    slug: "family-constellation",
    label: "FAMILY CONSTELLATION",
    // Awaiting EKAA approval (P3 §7).
    line: "I want to understand and heal the patterns that run in my family.",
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
