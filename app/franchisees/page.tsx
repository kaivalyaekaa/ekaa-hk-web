import type { Metadata } from "next";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { LongTextBanner } from "@/components/LongTextBanner/LongTextBanner";
import { EmptyPageNotice } from "@/components/EmptyPageNotice/EmptyPageNotice";
import { franchisees } from "@/content/franchisees";

export const metadata: Metadata = {
  title: "Franchisees — EKAA Hong Kong",
  description: "EKAA franchisee partners near Hong Kong.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/franchisees" },
};

export default function FranchiseesPage() {
  if (franchisees.length === 0) {
    return (
      <>
        <Header />
        <main id="main">
          <LongTextBanner
            eyebrow="Directory"
            title="Franchisees"
            lead="EKAA-certified franchisees partnering with EKAA Hong Kong."
            breadcrumb={[{ label: "Home", href: "/" }, { label: "Franchisees" }]}
          />
          <EmptyPageNotice
            message="Our regional franchisee list for Hong Kong is being prepared. If you're interested in a franchise partnership with EKAA, reach out and we'll be in touch."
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
