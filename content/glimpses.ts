import type { Glimpse } from "@/lib/types";

// "Glimpses of EKAA" strip on the Home page.
//
// Photos ship at 1600 × 900 (16:9) under public/assets/media/glimpses/
// as glimpse-01.jpg through glimpse-11.jpg. Alt text is written per the
// actual content of each photograph (people are described, not decorated).
//
// Consent: everyone pictured has agreed to appear. Replacing a photo here
// means replacing the consent record for the people in it.
export const glimpses: Glimpse[] = [
  { id: "glimpse-01", image: "/assets/media/glimpses/glimpse-01.jpg", alt: "Participants holding EKAA certificates with their trainers", order: 1 },
  { id: "glimpse-02", image: "/assets/media/glimpses/glimpse-02.jpg", alt: "A group of participants holding EKAA certificates", order: 2 },
  { id: "glimpse-03", image: "/assets/media/glimpses/glimpse-03.jpg", alt: "A large EKAA community group photo taken outdoors in the evening", order: 3 },
  { id: "glimpse-04", image: "/assets/media/glimpses/glimpse-04.jpg", alt: "Participants holding EKAA certificates in front of a whiteboard", order: 4 },
  { id: "glimpse-05", image: "/assets/media/glimpses/glimpse-05.jpg", alt: "An EKAA speaker on stage at Holistic Health Middle East 2025", order: 5 },
  { id: "glimpse-06", image: "/assets/media/glimpses/glimpse-06.jpg", alt: "An EKAA group wearing purple flower garlands", order: 6 },
  { id: "glimpse-07", image: "/assets/media/glimpses/glimpse-07.jpg", alt: "Workshop participants laughing and posing together", order: 7 },
  { id: "glimpse-08", image: "/assets/media/glimpses/glimpse-08.jpg", alt: "An EKAA group photo in a studio", order: 8 },
  { id: "glimpse-09", image: "/assets/media/glimpses/glimpse-09.jpg", alt: "A large EKAA workshop group photo", order: 9 },
  { id: "glimpse-10", image: "/assets/media/glimpses/glimpse-10.jpg", alt: "A group waving and smiling around a table of flowers", order: 10 },
  { id: "glimpse-11", image: "/assets/media/glimpses/glimpse-11.jpg", alt: "An EKAA speaker addresses a seated audience at a PRANA event", order: 11 },
];
