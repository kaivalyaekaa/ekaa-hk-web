// About v3 — placeholder slots (docs/design/ABOUT_V3_BRIEF.md §3).
// Every slot is { value: null, placeholder: "…" }; the page renders
// value ?? placeholder. Photos and logos are { src: null, alt: "",
// label: "…" }; with no src the page draws an empty slot.
// EKAA fills slots in later without touching the layout.

export type TextSlot = { value: string | null; placeholder: string };
export type ImageSlot = { src: string | null; alt: string; label: string };
export type PersonSlot = {
  photo: ImageSlot;
  name: TextSlot;
  role: TextSlot;
  bio: TextSlot;
};
export type NumberSlot = { value: TextSlot; label: TextSlot };
export type MilestoneSlot = { year: TextSlot; text: TextSlot };

export type AboutPageContent = {
  heading: TextSlot;
  opening: TextSlot;
  whoHeading: TextSlot;
  whoText1: TextSlot;
  whoText2: TextSlot;
  people: PersonSlot[];
  numbers: NumberSlot[];
  quotePhoto: ImageSlot;
  quote: TextSlot;
  quoteBy: TextSlot;
  vision: TextSlot;
  mission: TextSlot;
  values: TextSlot;
  milestones: MilestoneSlot[];
  photos: ImageSlot[];
  affiliationsHeading: TextSlot;
  logos: ImageSlot[];
  closingHeading: TextSlot;
  closingText: TextSlot;
};

export const aboutPage: AboutPageContent = {
  heading: { value: null, placeholder: "Main heading goes here" },
  opening: {
    value: null,
    placeholder:
      "The opening paragraph goes here. In two or three short sentences it says what EKAA is and who it is for, so that a visitor wants to read on.",
  },
  whoHeading: { value: null, placeholder: "A short heading goes here" },
  whoText1: {
    value: null,
    placeholder:
      "The first paragraph about the institute goes here. Three or four sentences: how it began and what it does today.",
  },
  whoText2: {
    value: null,
    placeholder:
      "The second paragraph goes here. Two or three sentences: what makes the training different, and the link to Hong Kong.",
  },
  people: [
    {
      photo: { src: null, alt: "", label: "Photo" },
      name: { value: null, placeholder: "Name" },
      role: { value: null, placeholder: "Role" },
      bio: { value: null, placeholder: "One line about this person" },
    },
    {
      photo: { src: null, alt: "", label: "Photo" },
      name: { value: null, placeholder: "Name" },
      role: { value: null, placeholder: "Role" },
      bio: { value: null, placeholder: "One line about this person" },
    },
    {
      photo: { src: null, alt: "", label: "Photo" },
      name: { value: null, placeholder: "Name" },
      role: { value: null, placeholder: "Role" },
      bio: { value: null, placeholder: "One line about this person" },
    },
  ],
  numbers: [
    { value: { value: null, placeholder: "00" }, label: { value: null, placeholder: "Number label" } },
    { value: { value: null, placeholder: "00" }, label: { value: null, placeholder: "Number label" } },
    { value: { value: null, placeholder: "00" }, label: { value: null, placeholder: "Number label" } },
    { value: { value: null, placeholder: "00" }, label: { value: null, placeholder: "Number label" } },
    { value: { value: null, placeholder: "00" }, label: { value: null, placeholder: "Number label" } },
    { value: { value: null, placeholder: "00" }, label: { value: null, placeholder: "Number label" } },
  ],
  quotePhoto: { src: null, alt: "", label: "Large photo" },
  quote: {
    value: null,
    placeholder:
      "A short quote goes here. One or two sentences, in the person’s own words.",
  },
  quoteBy: { value: null, placeholder: "Name and role" },
  vision: { value: null, placeholder: "The vision goes here, in one sentence." },
  mission: { value: null, placeholder: "The mission goes here, in one sentence." },
  values: { value: null, placeholder: "Three to five values go here." },
  milestones: [
    { year: { value: null, placeholder: "Year" }, text: { value: null, placeholder: "What happened that year" } },
    { year: { value: null, placeholder: "Year" }, text: { value: null, placeholder: "What happened that year" } },
    { year: { value: null, placeholder: "Year" }, text: { value: null, placeholder: "What happened that year" } },
    { year: { value: null, placeholder: "Year" }, text: { value: null, placeholder: "What happened that year" } },
  ],
  photos: [
    { src: null, alt: "", label: "Photo 1" },
    { src: null, alt: "", label: "Photo 2" },
    { src: null, alt: "", label: "Photo 3" },
  ],
  affiliationsHeading: {
    value: null,
    placeholder: "A heading for the affiliations goes here",
  },
  logos: [
    { src: null, alt: "", label: "Logo" },
    { src: null, alt: "", label: "Logo" },
    { src: null, alt: "", label: "Logo" },
    { src: null, alt: "", label: "Logo" },
    { src: null, alt: "", label: "Logo" },
    { src: null, alt: "", label: "Logo" },
    { src: null, alt: "", label: "Logo" },
  ],
  closingHeading: { value: null, placeholder: "A closing line goes here" },
  closingText: {
    value: null,
    placeholder: "One sentence that invites the visitor to register.",
  },
};

// True while any slot above is still a placeholder. Used by /about's
// Metadata to set `robots: noindex`; flips to false on its own once
// every slot has a real value.
export function hasEmptySlots(c: AboutPageContent = aboutPage): boolean {
  const txt = (s: TextSlot) => s.value == null || s.value.trim() === "";
  const img = (s: ImageSlot) => s.src == null || s.src === "";
  if (txt(c.heading)) return true;
  if (txt(c.opening)) return true;
  if (txt(c.whoHeading)) return true;
  if (txt(c.whoText1)) return true;
  if (txt(c.whoText2)) return true;
  for (const p of c.people) {
    if (img(p.photo) || txt(p.name) || txt(p.role) || txt(p.bio)) return true;
  }
  for (const n of c.numbers) {
    if (txt(n.value) || txt(n.label)) return true;
  }
  if (img(c.quotePhoto) || txt(c.quote) || txt(c.quoteBy)) return true;
  if (txt(c.vision) || txt(c.mission) || txt(c.values)) return true;
  for (const m of c.milestones) {
    if (txt(m.year) || txt(m.text)) return true;
  }
  for (const ph of c.photos) if (img(ph)) return true;
  if (txt(c.affiliationsHeading)) return true;
  for (const l of c.logos) if (img(l)) return true;
  if (txt(c.closingHeading) || txt(c.closingText)) return true;
  return false;
}
