import type { Metadata } from "next";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { HomeIntents } from "@/components/HomeIntents/HomeIntents";
import { LongTextBanner } from "@/components/LongTextBanner/LongTextBanner";
import type { HomeIntent } from "@/lib/types";

export const metadata: Metadata = {
  title: "Programmes — EKAA Hong Kong",
  description: "Hypnotherapy, DECODE, TASSO and workshops — EKAA Hong Kong's programmes at a glance.",
  alternates: { canonical: "/programmes" },
  openGraph: {
    url: "/programmes",
    title: "Programmes — EKAA Hong Kong",
    description: "Hypnotherapy, DECODE, TASSO and workshops.",
    images: ["/assets/media/og-image.jpg"],
  },
};

// Reuses the home "ways in" tile style per Part 2 §B. Phone users land here
// from the bottom tab bar's "Programmes" shortcut.
const PROGRAMMES_INTENTS: HomeIntent[] = [
  { slug: "hypnotherapy",  label: "HYPNOTHERAPY",  line: "Train as a certified clinical hypnotherapist in five levels.", href: "/hypnotherapy", tint: "plum",  order: 1 },
  { slug: "decode",        label: "DECODE",        line: "Learn the science of the subconscious for self-healing.",       href: "/decode",       tint: "rose",  order: 2 },
  { slug: "tasso",         label: "TASSO",         line: "A six-module path in Transpersonal Regression Therapy.",        href: "/tasso",        tint: "cream", order: 3 },
  { slug: "workshops",     label: "WORKSHOPS",     line: "Immersive retreats to explore, release and realign.",           href: "/workshops",    tint: "lilac", order: 4 },
];

export default function ProgrammesHubPage() {
  return (
    <>
      <Header />
      <main id="main">
        <LongTextBanner
          eyebrow="Programmes"
          title="Programmes"
          lead="Four ways into EKAA's work in Hong Kong. Pick the one that sounds most like you."
          breadcrumb={[{ label: "Home", href: "/" }, { label: "Programmes" }]}
        />
        <HomeIntents intents={PROGRAMMES_INTENTS} />
      </main>
      <Footer />
      <BottomBar />
      <WhatsAppFloat />
    </>
  );
}
