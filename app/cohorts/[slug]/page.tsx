import { notFound } from "next/navigation";
import { cohorts } from "@/content/cohorts";

// Cohort pages never appear in any menu. They're reachable only by direct URL
// shared in a brochure or email. Empty cohort list → generateStaticParams
// returns [] and every direct visit 404s cleanly.
export function generateStaticParams(): { slug: string }[] {
  return cohorts.filter((c) => c.published).map((c) => ({ slug: c.slug }));
}

export default async function CohortPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = cohorts.find((x) => x.slug === slug && x.published);
  if (!c) notFound();
  // When cohorts exist, render the opening band + "About this cohort" text +
  // benefits + the schedule table filtered to the cohort's sessions +
  // brochure CTA + form. Deferred — no cohort content exists yet.
  return null;
}
