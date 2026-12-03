import type { Metadata } from "next";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { LongTextBanner } from "@/components/LongTextBanner/LongTextBanner";
import { EmptyPageNotice } from "@/components/EmptyPageNotice/EmptyPageNotice";
import { therapists } from "@/content/therapists";

export const metadata: Metadata = {
  title: "Certified Therapists — EKAA Hong Kong",
  description: "EKAA-certified clinical hypnotherapists you can work with in Hong Kong.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/therapists" },
};

export default function TherapistsPage() {
  if (therapists.length === 0) {
    return (
      <>
        <Header />
        <main id="main">
          <LongTextBanner
            eyebrow="Directory"
            title="Certified Therapists"
            lead="EKAA-certified clinical hypnotherapists you can book a session with in Hong Kong."
            breadcrumb={[{ label: "Home", href: "/" }, { label: "Therapists" }]}
          />
          <EmptyPageNotice
            message="Our Hong Kong therapists directory is being prepared. Reach out and we'll connect you with a therapist who matches what you're working through."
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
