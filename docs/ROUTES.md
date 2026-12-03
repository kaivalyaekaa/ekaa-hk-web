# Route list — ekaa-hk-web

Date generated: 2026-12-03 (Part 2 acceptance).
Published vs hidden state is driven by `content/siteSettings.ts → pages` and
the `published` flag on each programme / workshop / cohort entry.

## Published (44 routes)

### Home + entry
| Route | Driven by | Notes |
|---|---|---|
| `/` | — | Home page. Sitemap priority 1.0. |
| `/programmes` | — | Four-tile hub reused from the home "ways in" row; phone tab-bar lands here. |

### Hypnotherapy family
| Route | Driven by |
|---|---|
| `/hypnotherapy` | `programmeFamilies.ts` |
| `/hypnotherapy/level-1` | `programmes.ts` |
| `/hypnotherapy/level-2` | `programmes.ts` |
| `/hypnotherapy/level-3` | `programmes.ts` |
| `/hypnotherapy/level-4` | `programmes.ts` |
| `/hypnotherapy/level-5` | `programmes.ts` |
| `/hypnotherapy/level-1-ttp` | `programmes.ts` (kind=extra; not in family grid) |

### DECODE family
| Route | Driven by |
|---|---|
| `/decode` | `programmeFamilies.ts` (three grouped sections) |
| `/decode/level-1` … `/decode/level-4` | `programmes.ts` (kind=level) |
| `/decode/the-child` | `programmes.ts` (kind=awareness) |
| `/decode/for-executives` | `programmes.ts` (kind=awareness) |
| `/decode/for-health-practitioners` | `programmes.ts` (kind=awareness) |
| `/decode/for-yoga-practitioners` | `programmes.ts` (kind=awareness) |
| `/decode/masterclass` | `programmes.ts` (kind=masterclass) |

### TASSO family
| Route | Driven by |
|---|---|
| `/tasso` | `programmeFamilies.ts` |
| `/tasso/module-1` … `/tasso/module-6` | `programmes.ts` |

### Born Again
| Route | Driven by |
|---|---|
| `/born-again` | `programmes.ts` (own top-level route) |

### Workshops
| Route | Driven by |
|---|---|
| `/workshops` | `workshops.ts` grid |
| `/workshops/family-constellation` | Workshop |
| `/workshops/hidden-colors` | Workshop |
| `/workshops/the-quest` | Workshop |
| `/workshops/tamas` | Workshop |
| `/workshops/insomnia` | Workshop |
| `/workshops/fractals` | Workshop |
| `/workshops/koshas` | Workshop |
| `/workshops/the-labyrinth` | Workshop |
| `/workshops/circle-of-life` | Workshop |
| `/workshops/core-realignment` | Workshop |

### EKAA
| Route | Driven by |
|---|---|
| `/about` | `siteSettings.pages.about` · `content/about.ts` |
| `/roadmap` | `siteSettings.pages.roadmap` · `content/roadmap.ts` |
| `/schedule` | `siteSettings.pages.schedule` · `content/sessions.ts` (empty state today) |
| `/contact` | `siteSettings.pages.contact` · `content/siteSettings.ts` (HK lines hidden until supplied) |

### Legal (holding pages)
| Route | Driven by | Notes |
|---|---|---|
| `/privacy` | `content/legalPages.ts` | `approved: false` → holding page with `robots: noindex`. |
| `/terms` | `content/legalPages.ts` | `approved: false` → holding page with `robots: noindex`. |

### Utility routes
| Route | Notes |
|---|---|
| `/sitemap.xml` | Auto — published pages + published programmes + published workshops. |
| `/robots.txt` | Auto — Allow all, Disallow `/api/`, Sitemap link. |
| `/api/enquiry` | POST only; stores to `data/enquiries.json` + nodemailer if `MAIL_HOST` set. |
| `/not-found` | 404 recovery with Home · Programmes · Contact links. |

## Hidden (unpublished; direct URL still renders template)

Pages whose `siteSettings.pages[*].published` is `false`. Menu + footer
drop them automatically. All carry `robots: noindex`.

| Route | Reason |
|---|---|
| `/trainers` | `content/trainers.ts` is empty. Flip when real HK trainer records exist. |
| `/therapists` | `content/therapists.ts` is empty. |
| `/franchisees` | `content/franchisees.ts` is empty. |
| `/blog` | `content/posts.ts` is empty. |
| `/books` | `content/books.ts` is empty. |

## Hidden (direct URL also 404s)

| Route | Reason |
|---|---|
| `/cohorts/[slug]` | `content/cohorts.ts` is empty → `generateStaticParams` returns `[]`. |
| `/blog/[slug]` | No `/blog/[slug]` route yet (deferred until posts.ts has entries). |
| `/books/[slug]` | Same — deferred. |

## Elemental Currents

`/workshops/elemental-currents` is **not** generated: the workshop record
has `published: false` because ekaaindia doesn't ship a real description.
`generateStaticParams` filters it out, so direct visits 404 cleanly.

## Turning a hidden page on

Two steps, one place:

1. Populate the relevant content file (`content/trainers.ts`,
   `content/posts.ts`, `content/legalPages.ts → approved`, etc.).
2. Flip `siteSettings.pages.<key>.published` to `true`.

That single change updates: header nav, mobile drawer, footer links row,
sitemap, and (for legal pages) `robots` and holding-vs-full rendering.
