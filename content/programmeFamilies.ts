import type { ProgrammeFamily } from "@/lib/types";

// Each family drives a family page (/hypnotherapy, /decode, /tasso) and
// supplies the breadcrumb label used by its programmes' detail pages.
// Born Again is a single-programme "family" purely so its detail page at
// /born-again can live outside /hypnotherapy/[slug] without special cases.
//
// Kaivalya's two-path structure:
//
//   BECOME A THERAPIST (path: "professional", certifies: true)
//     - Integrated Clinical Hypnotherapy (Levels 1-5) — main focus
//     - TASSO Post Graduate Diploma — international certification
//     - Born Again — advanced inner-child certification. Taken after
//       Hypnotherapy, or after TASSO.
//
//   HEAL YOURSELF (path: "self-healing", certifies: false)
//     - DECODE (Levels 1-4 + the specialisations)
//     - Workshops — grouped here on /programmes for display but NOT modelled
//       as a family; they live in content/workshops.ts.
//
// `order` sorts WITHIN each path, not across all four families.
// Array-declaration order stays [hypno, decode, tasso, born-again] so any
// legacy iteration that walks the array (schedule dropdown, sitemap)
// produces the same sequence it did before the two-path split.
export const programmeFamilies: ProgrammeFamily[] = [
  {
    slug: "hypnotherapy",
    name: "Integrated Clinical Hypnotherapy",
    navLabel: "Hypnotherapy",
    headline: "Integrated Clinical Hypnotherapy",
    lead:
      "A 26-day career path to become a certified clinical hypnotherapist in Hong Kong. Five levels, each complete in itself, taking you from your first hypnotherapy course to professional certification.",
    keywords: [
      "Hypnotherapy course in Hong Kong",
      "Clinical hypnotherapy training",
      "Regression therapy",
      "Past life regression",
      "Inner child healing",
      "Become a hypnotherapist",
    ],
    noteTitle: "The healing sessions between levels",
    noteBody:
      "The five-level curriculum is designed not only to equip you as a professional but to ensure you experience personal growth throughout. Between each level you attend a one-to-one session with a trained therapist from our panel, to uncover and resolve blind spots that could hold back your growth as a therapist and as a person.",
    path: "professional",
    certifies: true,
    order: 1,
    published: true,
  },
  {
    slug: "decode",
    name: "DECODE",
    navLabel: "DECODE",
    headline: "DECODE",
    lead: "Discover the DECODE journey—from Level 1 to Level 4.",
    keywords: [
      "DECODE course in Hong Kong",
      "Subconscious reprogramming",
      "Theory of Mind",
      "Self-hypnosis",
      "Emotional management",
    ],
    noteTitle: "",
    noteBody: "",
    path: "self-healing",
    certifies: false,
    order: 1,
    published: true,
  },
  {
    slug: "tasso",
    // Full name carries the diploma qualifier Kaivalya asked for. navLabel
    // stays short so the header/drawer stay compact.
    name: "TASSO — Post Graduate Diploma",
    navLabel: "TASSO",
    headline: "TASSO",
    // The ~18-month cadence is framed as a reason to enquire now rather
    // than as a limitation. No specific next-intake date is asserted —
    // EKAA has not supplied one.
    lead:
      "A Post Graduate Diploma in Transpersonal Regression Therapy, offered in association with the Tasso Institute, Netherlands. Each full certification cohort runs roughly once every 18 months in Hong Kong — if this is your path, now is the time to register your interest.",
    keywords: [
      "Transpersonal regression therapy",
      "TASSO International",
      "Past life regression",
      "Karmic patterns",
      "Soul work",
    ],
    noteTitle: "",
    noteBody: "",
    path: "professional",
    certifies: true,
    order: 2,
    published: true,
  },
  {
    // Born Again belongs to the Integrated Clinical Hypnotherapy group
    // for display, but is its own family so /born-again can live outside
    // /hypnotherapy/[slug]. Can be taken after Hypnotherapy OR after
    // TASSO — that cross-path relationship is documented here and
    // surfaced by the TASSO landing today; no structural field exists
    // for it yet (deliberately — this restructure keeps to path +
    // certifies only, per brief).
    slug: "born-again",
    name: "Born Again",
    navLabel: "Born Again",
    headline: "Born Again",
    lead: "Advanced Certificate Course for Inner Child Healing.",
    keywords: ["Inner child healing", "Advanced certificate"],
    noteTitle: "",
    noteBody: "",
    path: "professional",
    certifies: true,
    order: 3,
    published: true,
  },
];
