import type { ProgrammeFamily } from "@/lib/types";

// Only Hypnotherapy is published for Hong Kong at launch. DECODE and TASSO
// reuse this template when their family content is ready.
export const programmeFamilies: ProgrammeFamily[] = [
  {
    slug: "hypnotherapy",
    name: "Integrated Clinical Hypnotherapy",
    navLabel: "Hypnotherapy",
    headline: "Integrated Clinical Hypnotherapy",
    lead: "A 26-day career path to become a certified clinical hypnotherapist in Hong Kong. Five levels, each complete in itself, taking you from your first hypnotherapy course to professional certification.",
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
];
