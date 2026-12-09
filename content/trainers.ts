import type { Trainer } from "@/lib/types";

// EKAA-certified trainers teaching in Hong Kong.
//
// One entry at launch: Yuvraj M Kapadia, EKAA's Master Trainer and
// Therapist for Hong Kong. Verbatim from ekaaindia.com/ekaa-trainer,
// trimmed to what Hong Kong ships:
//
//   - `phone` omitted: his source number is +91 9820036116; Indian
//     numbers must not carry over to the HK site (BUILD_BRIEF_PART4 §1).
//     No HK number exists yet.
//   - `bio` omitted: his full biography is in content/about.ts and
//     renders on /about; the trainers page links to it instead of
//     duplicating.
//   - `levels` drops "6" from his source string ("1, 2, 3, 4, 5 & 6 &
//     DECODE Trainer & Tasso Trainer & Master Trainer"). Hong Kong ships
//     Hypnotherapy Levels 1-5 + TTP; Level 6 was removed from Born Again
//     in Part 5 §3.2. Flagged — restore the "Level 6" chip if EKAA
//     confirms HK will run that advanced level.
//
// `photo` is a base stem under /assets/media/; the page builds the final
// src from `-900.jpg` and lets Next's optimizer scale down.
export const trainers: Trainer[] = [
  {
    id: "yuvraj-m-kapadia",
    name: "Yuvraj M Kapadia",
    subtitle: "Master Trainer & Therapist, Hong Kong",
    photo: "yuvraj-kapadia",
    levels: [
      "Hypnotherapy Levels 1-5",
      "DECODE Trainer",
      "TASSO Trainer",
      "Master Trainer",
    ],
    teachesInHK: true,
  },
];
