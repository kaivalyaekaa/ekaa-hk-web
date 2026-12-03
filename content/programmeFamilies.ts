import type { ProgrammeFamily } from "@/lib/types";

// Each family drives a family page (/hypnotherapy, /decode, /tasso) and
// supplies the breadcrumb label used by its programmes' detail pages.
// Born Again is a single-programme "family" purely so its detail page at
// /born-again can live outside /hypnotherapy/[slug] without special cases.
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
    order: 2,
    published: true,
  },
  {
    slug: "tasso",
    name: "TASSO",
    navLabel: "TASSO",
    headline: "TASSO",
    lead: "A six-module path in Transpersonal Regression Therapy, offered in association with the Tasso Institute, Netherlands.",
    keywords: [
      "Transpersonal regression therapy",
      "TASSO International",
      "Past life regression",
      "Karmic patterns",
      "Soul work",
    ],
    noteTitle: "",
    noteBody: "",
    order: 3,
    published: true,
  },
  {
    slug: "born-again",
    name: "Born Again",
    navLabel: "Born Again",
    headline: "Born Again",
    lead: "Advanced Certificate Course for Inner Child Healing.",
    keywords: ["Inner child healing", "Advanced certificate"],
    noteTitle: "",
    noteBody: "",
    order: 4,
    published: true,
  },
];
