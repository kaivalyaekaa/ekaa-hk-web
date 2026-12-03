import type { Metadata } from "next";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { LongTextBanner } from "@/components/LongTextBanner/LongTextBanner";
import { EmptyPageNotice } from "@/components/EmptyPageNotice/EmptyPageNotice";
import { posts } from "@/content/posts";

export const metadata: Metadata = {
  title: "Blog — EKAA Hong Kong",
  description: "Writing from EKAA on hypnotherapy, consciousness and inner work.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  if (posts.length === 0) {
    return (
      <>
        <Header />
        <main id="main">
          <LongTextBanner
            eyebrow="Blog"
            title="Writing from EKAA"
            lead="Reflections on hypnotherapy, consciousness and inner work."
            breadcrumb={[{ label: "Home", href: "/" }, { label: "Blog" }]}
          />
          <EmptyPageNotice
            message="New writing is on its way. Until it lands, feel free to reach out with any question about our programmes."
            ctaLabel="Ask us anything →"
          />
        </main>
        <Footer />
        <BottomBar />
        <WhatsAppFloat />
      </>
    );
  }
  return null;
}
