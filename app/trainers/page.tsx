import type { Metadata } from "next";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { LongTextBanner } from "@/components/LongTextBanner/LongTextBanner";
import { EmptyPageNotice } from "@/components/EmptyPageNotice/EmptyPageNotice";
import { trainers } from "@/content/trainers";

// Built per Part 2 §A4 but `pages.trainers.published` stays false until the
// trainers[] list has entries. Direct visits still render the opening band +
// a calm notice rather than a blank or 404.
export const metadata: Metadata = {
  title: "Trainers — EKAA Hong Kong",
  description: "EKAA-certified trainers teaching in Hong Kong.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/trainers" },
};

export default function TrainersPage() {
  if (trainers.length === 0) {
    return (
      <>
        <Header />
        <main id="main">
          <LongTextBanner
            eyebrow="Directory"
            title="Trainers"
            lead="EKAA-certified trainers teaching in Hong Kong."
            breadcrumb={[{ label: "Home", href: "/" }, { label: "Trainers" }]}
          />
          <EmptyPageNotice
            message="Our Hong Kong trainers directory is being prepared. Reach out and we'll connect you with a trainer who matches your level and goals."
          />
        </main>
        <Footer />
        <BottomBar />
        <WhatsAppFloat />
      </>
    );
  }
  // When trainers exist we'll render the full DirectoryGrid here. Deferred
  // until the trainers list has real HK entries.
  return null;
}
