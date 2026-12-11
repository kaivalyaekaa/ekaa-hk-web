import type { MetadataRoute } from "next";
import { programmes, programmeFamilies, siteSettings } from "@/lib/content";
import { workshops } from "@/content/workshops";

// Sitemap is driven from siteSettings.pages (one source of truth for
// publication state) plus programme family + detail routes + workshops.
export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const now = new Date();

  // §9: "programmes" and "roadmap" both point at /programmes
  // (Part 5 §8 — the menu item relabelled; the URL is one page). Dedupe
  // by href so the sitemap doesn't list the same URL twice.
  const seenHrefs = new Set<string>();
  const topLevel: MetadataRoute.Sitemap = Object.values(siteSettings.pages)
    .filter((p) => p.published && p.group !== "hidden")
    .filter((p) => {
      if (seenHrefs.has(p.href)) return false;
      seenHrefs.add(p.href);
      return true;
    })
    .map((p) => ({
      url: `${base}${p.href}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: p.href === "/" ? 1.0 : 0.8,
    }));

  const familyBases: Record<string, string> = Object.fromEntries(
    programmeFamilies.map((f) => [f.slug, f.slug === "born-again" ? "/born-again" : `/${f.slug}`])
  );

  const programmeUrls: MetadataRoute.Sitemap = programmes
    .filter((p) => p.published)
    .filter((p) => p.family !== "born-again")
    .map((p) => ({
      url: `${base}${familyBases[p.family]}/${p.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

  const workshopUrls: MetadataRoute.Sitemap = workshops
    .filter((w) => w.published)
    .map((w) => ({
      url: `${base}/workshops/${w.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

  return [...topLevel, ...programmeUrls, ...workshopUrls];
}
