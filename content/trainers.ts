import type { Trainer } from "@/lib/types";

// EKAA-certified trainers teaching in Hong Kong. Empty at launch — EKAA
// is EXTENDING to Hong Kong but is not operating there yet, so claiming
// a Hong Kong presence (even a one-person one) overstates the ground
// truth. With this list empty, /trainers renders the EmptyPageNotice,
// `pages.trainers.published` is false in content/siteSettings.ts, and
// the page metadata carries `robots: noindex`.
//
// When EKAA has a trainer actually based in Hong Kong — or Kaivalya
// confirms that the India-based team should be listed with a role line
// that says India plainly — uncomment the Yuvraj entry below (or add
// a new one) and flip pages.trainers.published back to true. The rest
// of the page is already built — card pattern, 1-vs-many layout
// branches, portrait crop, 6+ toolbar threshold — nothing else needs
// to change.
//
// Preserved verbatim rather than lost to git history:
//
// {
//   id: "yuvraj-m-kapadia",
//   name: "Yuvraj M Kapadia",
//   subtitle: "Master Trainer & Therapist, Hong Kong",
//   photo: "yuvraj-kapadia",
//   levels: [
//     "Hypnotherapy Levels 1-5",
//     "DECODE Trainer",
//     "TASSO Trainer",
//     "Master Trainer",
//   ],
//   teachesInHK: true,
// },
export const trainers: Trainer[] = [];
