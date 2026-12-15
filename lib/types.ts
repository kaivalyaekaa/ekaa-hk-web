// Content model shaped to the §6 CMS collections, so moving to Payload later
// is a data import rather than a component rewrite.

export type ProgrammeFamilySlug = "hypnotherapy" | "decode" | "tasso" | "born-again";

// The kind controls family-page grouping. DECODE has three buckets (its four
// levels, four free awareness sessions, one masterclass) so one family page
// renders in three sections. Hypnotherapy + TASSO only use 'level'. 'extra'
// programmes (e.g. L1 Teachers Training) have a detail page but do not
// appear in any family grid.
export type ProgrammeKind = "level" | "awareness" | "masterclass" | "extra";

/**
 * Which of the two paths this family sits on.
 * "professional"  — a route that leads to certification (Hypnotherapy,
 *                   TASSO, Born Again).
 * "self-healing"  — personal work, no certification (DECODE, and Workshops
 *                   on the /programmes grouping; workshops are not modelled
 *                   as a family and live in content/workshops.ts).
 */
export type ProgrammePath = "professional" | "self-healing";

export type ProgrammeFamily = {
  slug: ProgrammeFamilySlug;
  name: string;              // "Integrated Clinical Hypnotherapy"
  navLabel: string;          // "Hypnotherapy"
  headline: string;          // opening-band H1
  lead: string;              // opening-band paragraph
  keywords: string[];        // sail-deep keyword line under the CTAs
  noteTitle: string;         // "The healing sessions between levels"
  noteBody: string;
  /** Which path this family belongs to. */
  path: ProgrammePath;
  /**
   * Whether completing this family leads to a professional certification.
   * Explicit rather than derived from `path` because a self-healing family
   * might in future ship an optional certification arm, and because pages
   * should state the absence of certification plainly rather than imply
   * it by category. DECODE is false for this reason — today the flat
   * "4 families" structure makes it sit as peer to three certifying
   * families, which does the implying.
   */
  certifies: boolean;
  /** Sort order WITHIN the path, not across all families. */
  order: number;
  published: boolean;
};

export type BenefitGroup = {
  title: string;             // uppercase sub-head on the detail card
  points: string[];
};

export type Programme = {
  slug: string;              // "level-1"
  family: ProgrammeFamilySlug;
  kind?: ProgrammeKind;      // defaults to "level"
  levelNumber: number;       // 1..5 (Born Again = 6, Decode items use their own)
  shortName: string;         // "Level 1"
  name: string;              // "Basic Course"
  fullName: string;          // "Level 1: Basic Course"
  // Duration in days (integer). Free awareness sessions use 0 and
  // provide durationLabel (e.g. "2 hours") instead; durationDays feeds the
  // family totals, durationLabel feeds the fact chip.
  durationDays: number;
  durationLabel?: string;    // display override, e.g. "2 hours"
  description: string;       // one line for the detail-page lead
  factChips: string[];       // 4 chips on the detail page opening band
  prerequisite?: string;     // free-text, e.g. "Level 1 required"
  cardIntro: string;         // family-page level card / section intro
  cardPoints: string[];      // family-page "What you learn" bullets
  learn: string[];           // detail page "What you'll learn" list
  benefits: BenefitGroup[];  // detail page "Course benefits" card
  curriculum: string[];      // detail page numbered modules
  notes?: string;            // Hypnotherapy-only "mandatory therapy session" block (§A1)
  videoUrl?: string;         // vimeo or youtube URL
  order: number;
  published: boolean;
  seoTitle: string;
  seoDescription: string;
};

export type SessionMode = "on-site" | "virtual";
export type SessionStatus = "open" | "closed" | "full";

// A single teaching slot. Most sessions have one slot (a day or date range);
// multi-slot sessions are the virtual ones that run in two evening blocks on
// the same calendar day (see the mockups' "Slot 1 / Slot 2" rows).
export type SessionSlot = {
  dateStart: string;         // ISO date, HKT (inclusive)
  dateEnd: string;           // ISO date, HKT (inclusive, equals dateStart for single-day)
  timeStart: string;         // "10:00"
  timeEnd: string;           // "18:00"
  mode: SessionMode;
};

export type Session = {
  id: string;
  programme: string;          // programme slug
  // Event label override. When a session's display name differs from the
  // programme's fullName (e.g. "Decode The Child" instead of "The Child"),
  // supply `event`; otherwise lib/sessions falls back to programme.fullName.
  event?: string;
  // Part 3: one-or-more slots is the canonical source. Older flat fields are
  // kept (below) so Part 2 components still compile until stages 3 / 5 / 6
  // migrate them; lib/sessions prefers slots when present.
  slots?: SessionSlot[];
  participantsText?: string;  // "Not Limited", "Up to 20", "12 seats"
  feeText?: string;           // "Free", "HK$ 8,000" — hidden if unset
  trainerVideoUrl?: string;   // trainer intro video (optional)
  registrationClosed?: boolean;

  // Legacy flat shape — a single-slot shorthand. Required for now so the Part
  // 2 ScheduleTable / roadmap JSON-LD keep working; they move to `slots` as
  // their pages are redesigned.
  dateStart: string;
  dateEnd: string;
  timeStart: string;
  timeEnd: string;
  timezone: "Asia/Hong_Kong";
  mode: SessionMode;
  venue?: string;
  trainer?: string;           // trainer id, resolved by lib/content
  participants: number | "Not Limited";
  feeHKD?: number;
  status: SessionStatus;
  published: boolean;
};

export type Trainer = {
  id: string;
  name: string;
  subtitle?: string;          // role line beneath the name, e.g. "Master Trainer & Therapist, Hong Kong"
  photo?: string;             // base stem under /assets/media/ (sans extension / size)
  levels: string[];           // e.g. ["Level 1", "Level 2"]
  phone?: string;
  bio?: string;
  teachesInHK: boolean;
};

export type Therapist = {
  id: string;
  name: string;
  photo?: string;
  qualification: string;
  area?: string;
  district?: string;
  phone?: string;
  whatsapp?: string;
  verified: boolean;
};

export type Franchisee = {
  id: string;
  name: string;
  logo?: string;
  address: string;
  phone?: string;
  whatsapp?: string;
  website?: string;
};

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;              // ISO
  author: string;
  cover?: string;
  body: string;              // markdown-ish; renderer up to the page
  published: boolean;
};

export type Book = {
  slug: string;
  title: string;
  author: string;
  cover?: string;
  summary: string;
  body: string;
  published: boolean;
};

export type Cohort = {
  slug: string;
  name: string;
  dateStart: string;
  dateEnd: string;
  about: string;
  benefits: string[];
  brochureUrl?: string;
  published: boolean;
};

export type Testimonial = {
  id: string;
  name: string;
  programme: string;          // programme slug or family slug
  level: string;              // display label, e.g. "Level 1: Basic Course"
  videoUrl?: string;
  poster?: string;            // image path under /public
  quote?: string;
  showOnHome: boolean;
};

export type Glimpse = {
  id: string;
  image: string;              // path under /public
  alt: string;
  order: number;
};

export type HomeIntentTint = "rose" | "plum" | "cream" | "lilac";

export type HomeIntent = {
  slug: string;               // "decode", "hypnotherapy", ...
  label: string;              // DECODE, HYPNOTHERAPY, TASSO, FAMILY CONSTELLATION, WORKSHOPS
  line?: string;              // "I want to..." — omitted = tile falls back to label only
  href: string;               // internal route or #id
  tint: HomeIntentTint;       // chooses the radial gradient background
  // Line-art mark shown inside the circle (DESIGN_ASSETS.md:
  // `start-{slug}.png`, 600x600, transparent). Leave unset until the
  // asset ships — HomeStarts renders an empty gold ring instead, no
  // broken-image icon.
  mark?: string;              // absolute path under /public, e.g. "/assets/media/start-decode.png"
  order: number;
};

export type Socials = {
  fb?: string;
  ig?: string;
  in?: string;
};

export type Stats = {
  country?: number;
  city?: number;
  center?: number;
  trainers?: number;
  therapists?: number;
  users?: number;
};

// Single source of truth for header / drawer / footer / sitemap visibility.
// Each key maps to a route (string). `published: false` hides every link to
// that route and keeps the page out of the sitemap, but the route may still
// render a holding page (e.g. /privacy before its text is approved).
export type PageEntry = {
  href: string;
  label: string;
  group: "programme" | "ekaa" | "legal" | "hidden";
  published: boolean;
};

// Current INSIGHT issue on the Home magazine block. Part 6 §1: `coverImage`
// optional slot added (insight-cover.jpg, 1000x1294, 3:4). The card hides
// when no issue is set; the cover sits beside the actions on laptop.
export type InsightIssue = {
  title: string;
  url?: string;
  pastUrl?: string;
  coverImage?: string;         // absolute path under /public
  /** Three one-line article summaries shown on the laptop home magazine
      card. Phone home shows only the title. Optional — the card still
      renders without them. */
  highlights?: string[];
};

// Home-page image slots. Each is an optional absolute path under /public.
// Part 6 §1-§3: when a path is set and the file exists, the slot renders;
// when unset, the layout closes up — HomeHealInsight does NOT render an
// <Image> for a missing file.
export type HomeImages = {
  heal?: string;               // line-art illustration, ~240px on the page
  insight?: string;            // line-art illustration, ~240px on the page
};

export type SiteSettings = {
  whatsappNumber: string;      // digits only
  email: string;
  phone?: string;
  address?: string;
  hours?: string;
  studentPortalUrl: string;
  founderVideoUrl?: string;
  socials: Socials;
  stats: Stats;
  pages: Record<string, PageEntry>;
  homeImages?: HomeImages;     // optional block; absent fields hide their slot
  insightIssue?: InsightIssue; // optional; block hides entirely when absent
};

export type Enquiry = {
  name: string;
  phone: string;
  email: string;
  city: string;                // visitor's city/town — required on every form
  programme?: string;          // programme slug
  sourcePage: string;          // path, e.g. "/hypnotherapy/level-1"
  createdAt: string;           // ISO timestamp
  status: "new" | "contacted" | "closed";
};
