import type { Metadata } from "next";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { LongTextBanner } from "@/components/LongTextBanner/LongTextBanner";
import { EmptyPageNotice } from "@/components/EmptyPageNotice/EmptyPageNotice";

// INTERIM — pending EKAA legal text. Terms is unpublished (siteSettings
// pages.terms.published = false), the Footer omits the link automatically,
// and the route itself renders a calm EmptyPageNotice so any share / search
// hit lands on a polite holding page rather than a 404.
export const metadata: Metadata = {
  title: "Terms",
  description: "EKAA Hong Kong terms and conditions.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/terms" },
  openGraph: {
    url: "/terms",
    title: "Terms",
    description: "EKAA Hong Kong terms and conditions.",
    images: ["/assets/media/og-image.jpg"],
  },
};

export default function TermsPage() {
  return (
    <>
      <Header />
      <main id="main">
        <LongTextBanner
          eyebrow="Interim notice"
          title="Terms"
          breadcrumb={[{ label: "Home", href: "/" }, { label: "Terms" }]}
        />
        <EmptyPageNotice message="Our terms and conditions are being prepared. If you have a specific question about registering for a programme, please contact EKAA Hong Kong." />
      </main>
      <Footer />
      <BottomBar />
      <WhatsAppFloat />
    </>
  );
}
