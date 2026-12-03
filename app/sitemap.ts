import type { MetadataRoute } from "next";
import { programmes } from "@/content/programmes";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const now = new Date();

  const staticUrls: MetadataRoute.Sitemap = [
    { url: `${base}/`,              lastModified: now, changeFrequency: "weekly",  priority: 1.0 },
    { url: `${base}/hypnotherapy`,  lastModified: now, changeFrequency: "weekly",  priority: 0.9 },
  ];

  const programmeUrls: MetadataRoute.Sitemap = programmes
    .filter((p) => p.published)
    .map((p) => ({
      url: `${base}/hypnotherapy/${p.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

  return [...staticUrls, ...programmeUrls];
}
