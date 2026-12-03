// Content model shaped to the §6 CMS collections, so moving to Payload later
// is a data import rather than a component rewrite.

export type ProgrammeFamilySlug = "hypnotherapy" | "decode" | "tasso" | "born-again";

// The kind controls family-page grouping. DECODE has three buckets (its four
// levels, four free awareness sessions, one masterclass) so one family page
// renders in three sections. Hypnotherapy + TASSO only use 'level'. 'extra'
// programmes (e.g. L1 Teachers Training) have a detail page but do not
// appear in any family grid.
export type ProgrammeKind = "level" | "awareness" | "masterclass" | "extra";

export type ProgrammeFamily = {
  slug: ProgrammeFamilySlug;
  name: string;              // "Integrated Clinical Hypnotherapy"
  navLabel: string;          // "Hypnotherapy"
  headline: string;          // opening-band H1
  lead: string;              // opening-band paragraph
  keywords: string[];        // sail-deep keyword line under the CTAs
  noteTitle: string;         // "The healing sessions between levels"
  noteBody: string;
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
  thumbnail?: string;        // base stem in /public/assets/media (sans extension)
  thumbnailAlt?: string;
  videoUrl?: string;         // vimeo or youtube URL
  order: number;
  published: boolean;
  seoTitle: string;
  seoDescription: string;
};

export type SessionMode = "on-site" | "virtual";
export type SessionStatus = "open" | "closed" | "full";

export type Session = {
  id: string;
  programme: string;          // programme slug
  dateStart: string;          // ISO date, HKT
  dateEnd: string;            // ISO date, HKT
  timeStart: string;          // "10:00"
  timeEnd: string;            // "18:00"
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
  photo?: string;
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
};

export type Enquiry = {
  name: string;
  phone: string;
  email: string;
  programme?: string;          // programme slug
  sourcePage: string;          // path, e.g. "/hypnotherapy/level-1"
  createdAt: string;           // ISO timestamp
  status: "new" | "contacted" | "closed";
};
