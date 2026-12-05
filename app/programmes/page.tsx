import type { Metadata } from "next";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { RoadmapPaths } from "@/components/RoadmapPaths/RoadmapPaths";

export const metadata: Metadata = {
  title: "Programmes — EKAA Hong Kong",
  description:
    "Two paths at EKAA Hong Kong: train as a certified therapist (Hypnotherapy or TASSO, with Born Again later), or begin your own healing (free DECODE session, DECODE levels, workshops).",
  alternates: { canonical: "/programmes" },
  openGraph: {
    url: "/programmes",
    title: "Programmes — EKAA Hong Kong",
    description:
      "Two paths at EKAA Hong Kong: become a therapist or begin your own healing.",
    images: ["/assets/media/og-image.jpg"],
  },
};

export default function ProgrammesPage() {
  return (
    <>
      <Header />
      <main id="main">
        <RoadmapPaths />
      </main>
      <Footer />
      <BottomBar />
      <WhatsAppFloat />
    </>
  );
}
