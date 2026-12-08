import type { Glimpse } from "@/lib/types";

// "Glimpses of EKAA" strip on the Home page.
//
// Part 6 §2: the section hides entirely while this list is empty — the
// strip never renders a placeholder tile, and the layout above and
// below closes up with no gap. Add entries here to turn the section
// on; nothing else needs to change.
//
// Shape of each entry (lib/types.ts `Glimpse`):
//   id     — stable identifier, used as React key. Lowercase, kebab,
//            e.g. "workshop-2027-01-tamas" or "circle-group-hk-dec".
//   image  — absolute path under /public, e.g.
//            "/assets/media/glimpse-01.jpg". File spec is in
//            docs/PART6_SLOTS.md.
//   alt    — short description for screen readers ("People sitting
//            in a Family Constellation circle"). No decorative alts
//            here — these are real photographs of real people, so
//            every image needs real alt text.
//   order  — integer; lowest number renders first (leftmost on laptop,
//            top on phone).
//
// On laptop the strip renders a 300 / 600 / 300 photo row; on phone,
// flex-wrap with max-height so only whole photos show. First three
// entries by `order` fill the three laptop slots (middle is 600px
// wide); entries 4-8 wrap on phone/tablet.
//
// Consent: faces must be people who have agreed to appear. Do not
// ship a photograph without that consent recorded.
export const glimpses: Glimpse[] = [
  // Example (commented out until real content exists):
  // {
  //   id: "fc-circle-2027-01",
  //   image: "/assets/media/glimpse-01.jpg",
  //   alt: "A Family Constellation circle in session at EKAA Hong Kong",
  //   order: 1,
  // },
];
