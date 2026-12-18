import type { SiteSettings } from "@/lib/types";

// Single source for cross-cutting copy. Stats pre-filled with the figures the
// approved mockup shows (the global ekaaindia.com totals); EKAA can override
// per-region when Hong Kong-specific numbers are ready. Any missing stat
// value hides the whole numbers band — the band only renders if all six are set.
//
// `pages` drives header, drawer, footer and sitemap visibility (Part 2 §B).
// Flipping `published` on a page is a one-line change — no component edits.
export const siteSettings: SiteSettings = {
  // India-based WhatsApp (Kaivalya confirmed 2026-12-09). EKAA is extending
  // to Hong Kong but is not operating there yet, so enquiries go to the
  // India office. Every WhatsApp CTA on the site shows the formatted +91
  // number adjacent to the label (see lib/whatsapp.ts `whatsappDisplay`)
  // so a Hong Kong visitor sees the country before they tap.
  whatsappNumber: "919833402655",
  email: "support@ekaa.global",
  studentPortalUrl: "https://www.ekaa.global/studentportal/login",

  socials: {
    fb: "https://www.facebook.com/share/1LQY2EvYNu/?mibextid=wwXIfr",
    ig: "https://www.instagram.com/ekaa_institute?igsh=OTJneW5xM3RtcGV0",
    in: "https://www.linkedin.com/in/yuvraj-kapadia-ekaa",
  },

  stats: {
    country: 9,
    city: 27,
    center: 7,
    trainers: 70,
    therapists: 457,
    users: 14122,
  },

  pages: {
    home:          { href: "/",             label: "Home",         group: "programme", published: true  },
    decode:        { href: "/decode",       label: "DECODE",       group: "programme", published: true  },
    hypnotherapy:  { href: "/hypnotherapy", label: "Hypnotherapy", group: "programme", published: true  },
    tasso:         { href: "/tasso",        label: "TASSO",        group: "programme", published: true  },
    "born-again":  { href: "/born-again",   label: "Born Again",   group: "programme", published: true  },
    workshops:     { href: "/workshops",    label: "Workshops",    group: "programme", published: true  },
    programmes:    { href: "/programmes",   label: "Programmes",   group: "programme", published: true  },

    about:         { href: "/about",        label: "About EKAA",   group: "ekaa",      published: true  },
    // Part 5 §8: "Roadmap" (the menu item) now points at /programmes,
    // because for Kaivalya the Two-paths page *is* the roadmap. The
    // existing /roadmap page keeps its URL but is relabelled —
    // "Certification path" describes what it actually is (internship
    // rules + certification requirements). Both pages, both URLs stay.
    // Naming logged in docs/PART5_QUESTIONS.md.
    roadmap:          { href: "/programmes", label: "Roadmap",            group: "programme", published: true  },
    // 16 Dec: certification-path page unpublished alongside trainers,
    // therapists, franchisees, blog and books. /roadmap now renders
    // the EmptyPageNotice; the menu, sitemap and any inline links no
    // longer point at it. The route file stays in place for the day
    // Kaivalya flips this back to true.
    certificationPath:{ href: "/roadmap",    label: "Certification path", group: "ekaa",      published: false },
    schedule:      { href: "/schedule",     label: "Upcoming Programs", group: "ekaa",  published: true  },
    contact:       { href: "/contact",      label: "Contact",      group: "ekaa",      published: true  },

    // Published only when real HK entries exist in the matching content
    // file. Trainers were briefly published with Yuvraj M Kapadia as the
    // entry; unpublished again on 2026-12-09 because EKAA is extending to
    // Hong Kong but is not operating there yet — no trainer is based in
    // HK today. See content/trainers.ts for the preserved entry; flip
    // back to true when EKAA lands a trainer on the ground (or confirms
    // the India-based team should be listed with an India role line).
    trainers:      { href: "/trainers",     label: "Trainers",     group: "ekaa",      published: false },
    therapists:    { href: "/therapists",   label: "Therapists",   group: "ekaa",      published: false },
    franchisees:   { href: "/franchisees",  label: "Franchisees",  group: "ekaa",      published: false },
    blog:          { href: "/blog",         label: "Blog",         group: "ekaa",      published: false },
    books:         { href: "/books",        label: "Books",        group: "ekaa",      published: false },

    privacy:       { href: "/privacy",      label: "Privacy",      group: "legal",     published: true  },
    terms:         { href: "/terms",        label: "Terms",        group: "legal",     published: false },
  },

  // Part 6 §1: optional line-art marks for the HEAL and INSIGHT blocks
  // on Home. Leave each field unset until the designer delivers the PNG
  // specced in docs/PART6_SLOTS.md — HomeHealInsight renders the <Image>
  // only when the path is present, so an absent file never produces a
  // broken-image icon.
  //
  // homeImages: {
  //   heal: "/assets/media/heal.png",
  //   insight: "/assets/media/insight.png",
  // },

  // Part 6 §3: when a monthly issue ships, set this block. `coverImage`
  // (optional) renders the current issue's cover alongside the Read link;
  // omit it to show the title + Read button only.
  //
  // Current issue of INSIGHT, EKAA's monthly magazine. The home-page
  // "News Magazine" card renders only while this is set. Update title,
  // url and coverImage each month; leave pastUrl unset until an archive
  // page exists.
  //
  // How to update INSIGHT each month
  //  1. Drop the new PDF and cover JPG into public/assets/media/, named
  //     `insight-YYYY-MM.pdf` and `insight-cover-YYYY-MM.jpg`.
  //  2. Update the four fields below: `title` to
  //     "INSIGHT — <Month Year>" (e.g. "INSIGHT — January 2027"),
  //     `url` to the new PDF path, `coverImage` to the new cover path,
  //     and replace the three `highlights` strings with the new issue's
  //     feature titles (plain text, British spelling, em-dash between
  //     title and byline/kind).
  //  3. The home page's "In this issue · <Month>" label is derived from
  //     `title` automatically — no further edits needed.
  insightIssue: {
    title: "INSIGHT — December 2026",
    url: "/assets/media/insight-2026-12.pdf",
    coverImage: "/assets/media/insight-cover-2026-12.jpg",
    highlights: [
      "The Mirror Effect — by Yuvraj Kapadia",
      "The Labyrinth — an experiential workshop",
      "Behind the Walls of Emotional Disconnection — a hypnotherapy case study",
    ],
  },
};
