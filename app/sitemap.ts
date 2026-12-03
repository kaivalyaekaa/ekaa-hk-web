import type { MetadataRoute } from "next";
import { programmes, programmeFamilies, siteSettings } from "@/lib/content";

// Sitemap is driven from siteSettings.pages (one source of truth for
// publication state) plus programme family + detail routes. Unpublished pages
// are omitted; holding pages (e.g. /privacy before approval) can be excluded
// here by flipping their `published` flag.
export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const now = new Date();

  const topLevel: MetadataRoute.Sitemap = Object.values(siteSettings.pages)
    .filter((p) => p.published && p.group !== "hidden")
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
    .filter((p) => p.family !== "born-again") // its detail IS the family route
    .map((p) => {
      const base_ = familyBases[p.family];
      return {
        url: `${base}${base_}/${p.slug}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.7,
      };
    });

  return [...topLevel, ...programmeUrls];
}
