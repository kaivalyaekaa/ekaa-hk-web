import type { Session } from "@/lib/types";

// Dev-only sample. Ported from the nine rows in
// `docs/design-reference/schedule-laptop.html`. Loaded conditionally by
// `content/sessions.ts` when NODE_ENV === "development" so it is tree-shaken
// out of production bundles (brief §5: "It must not be part of a production
// build.").
//
// Caveats:
// - The mockup's trainer is "Pooja Arora" — the README calls this a
//   placeholder. We keep the name so the dev page matches the reference; it
//   never ships because the whole file is dropped in prod.
// - Rows marked "HK$ [fee]" in the mockup carry no `feeText` here — the UI
//   shows no fee pill on those rows (brief §5), as it will in production
//   until EKAA supplies real HK fees.
// - All sessions are run by "Pooja Arora"; the id matches
//   `content/trainers.ts`. If the trainer isn't in the trainers file the UI
//   falls back to showing just the string. For now we use a plain string
//   that renders as-is.

export const sampleSessions: Session[] = [
  {
    id: "sample-decode-child-2026-12-12",
    programme: "decode/the-child",
    event: "Decode The Child",
    slots: [{ dateStart: "2026-12-12", dateEnd: "2026-12-12", timeStart: "10:00", timeEnd: "12:00", mode: "virtual" }],
    dateStart: "2026-12-12", dateEnd: "2026-12-12",
    timeStart: "10:00", timeEnd: "12:00",
    timezone: "Asia/Hong_Kong", mode: "virtual",
    venue: "Online (Zoom)",
    trainer: "Pooja Arora",
    participants: "Not Limited",
    participantsText: "Not Limited",
    feeText: "Free",
    status: "open",
    published: true,
  },
  {
    id: "sample-hypno-l1-2026-12-19",
    programme: "hypnotherapy/level-1",
    event: "Level 1: Basic Course",
    slots: [{ dateStart: "2026-12-19", dateEnd: "2026-12-20", timeStart: "10:00", timeEnd: "18:00", mode: "on-site" }],
    dateStart: "2026-12-19", dateEnd: "2026-12-20",
    timeStart: "10:00", timeEnd: "18:00",
    timezone: "Asia/Hong_Kong", mode: "on-site",
    venue: "Hong Kong",
    trainer: "Pooja Arora",
    participants: "Not Limited",
    participantsText: "Not Limited",
    status: "open",
    published: true,
  },
  {
    id: "sample-decode-l1-2027-01-09",
    programme: "decode/level-1",
    event: "Level 1: Decode Your Mind",
    slots: [{ dateStart: "2027-01-09", dateEnd: "2027-01-09", timeStart: "10:00", timeEnd: "18:00", mode: "on-site" }],
    dateStart: "2027-01-09", dateEnd: "2027-01-09",
    timeStart: "10:00", timeEnd: "18:00",
    timezone: "Asia/Hong_Kong", mode: "on-site",
    venue: "Hong Kong",
    trainer: "Pooja Arora",
    participants: "Not Limited",
    participantsText: "Not Limited",
    status: "open",
    published: true,
  },
  {
    id: "sample-decode-exec-2027-01-16",
    programme: "decode/for-executives",
    event: "Decode for Executives",
    slots: [
      { dateStart: "2027-01-16", dateEnd: "2027-01-16", timeStart: "10:00", timeEnd: "12:00", mode: "virtual" },
      { dateStart: "2027-01-16", dateEnd: "2027-01-16", timeStart: "19:00", timeEnd: "21:00", mode: "virtual" },
    ],
    dateStart: "2027-01-16", dateEnd: "2027-01-16",
    timeStart: "10:00", timeEnd: "12:00",
    timezone: "Asia/Hong_Kong", mode: "virtual",
    venue: "Online (Zoom)",
    trainer: "Pooja Arora",
    participants: "Not Limited",
    participantsText: "Not Limited",
    feeText: "Free",
    status: "open",
    published: true,
  },
  {
    id: "sample-tasso-m1-2027-01-22",
    programme: "tasso/module-1",
    event: "Module 1: Foundations of Transpersonal Regression",
    slots: [{ dateStart: "2027-01-22", dateEnd: "2027-01-26", timeStart: "10:00", timeEnd: "18:00", mode: "on-site" }],
    dateStart: "2027-01-22", dateEnd: "2027-01-26",
    timeStart: "10:00", timeEnd: "18:00",
    timezone: "Asia/Hong_Kong", mode: "on-site",
    venue: "Hong Kong",
    trainer: "Pooja Arora",
    participants: "Not Limited",
    participantsText: "Not Limited",
    status: "open",
    published: true,
  },
  {
    id: "sample-wksh-fc-2027-01-30",
    programme: "workshops/family-constellation",
    event: "Family Constellation",
    slots: [{ dateStart: "2027-01-30", dateEnd: "2027-01-31", timeStart: "10:00", timeEnd: "18:00", mode: "on-site" }],
    dateStart: "2027-01-30", dateEnd: "2027-01-31",
    timeStart: "10:00", timeEnd: "18:00",
    timezone: "Asia/Hong_Kong", mode: "on-site",
    venue: "Hong Kong",
    trainer: "Pooja Arora",
    participants: "Not Limited",
    participantsText: "Not Limited",
    status: "open",
    published: true,
  },
  {
    id: "sample-decode-l2-2027-02-06",
    programme: "decode/level-2",
    event: "Level 2: Decode Your Behaviour",
    slots: [{ dateStart: "2027-02-06", dateEnd: "2027-02-07", timeStart: "10:00", timeEnd: "18:00", mode: "on-site" }],
    dateStart: "2027-02-06", dateEnd: "2027-02-07",
    timeStart: "10:00", timeEnd: "18:00",
    timezone: "Asia/Hong_Kong", mode: "on-site",
    venue: "Hong Kong",
    trainer: "Pooja Arora",
    participants: "Not Limited",
    participantsText: "Not Limited",
    status: "open",
    published: true,
  },
  {
    id: "sample-hypno-l2-2027-02-17",
    programme: "hypnotherapy/level-2",
    event: "Level 2: Behavioral Resolutions",
    slots: [{ dateStart: "2027-02-17", dateEnd: "2027-02-21", timeStart: "10:00", timeEnd: "18:00", mode: "on-site" }],
    dateStart: "2027-02-17", dateEnd: "2027-02-21",
    timeStart: "10:00", timeEnd: "18:00",
    timezone: "Asia/Hong_Kong", mode: "on-site",
    venue: "Hong Kong",
    trainer: "Pooja Arora",
    participants: "Not Limited",
    participantsText: "Not Limited",
    status: "open",
    published: true,
  },
  {
    id: "sample-decode-masterclass-2027-02-27",
    programme: "decode/masterclass",
    event: "DECODE Masterclass",
    slots: [{ dateStart: "2027-02-27", dateEnd: "2027-02-27", timeStart: "10:00", timeEnd: "12:00", mode: "virtual" }],
    dateStart: "2027-02-27", dateEnd: "2027-02-27",
    timeStart: "10:00", timeEnd: "12:00",
    timezone: "Asia/Hong_Kong", mode: "virtual",
    venue: "Online (Zoom)",
    trainer: "Pooja Arora",
    participants: "Not Limited",
    participantsText: "Not Limited",
    status: "open",
    published: true,
  },
];
