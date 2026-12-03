import type { Metadata } from "next";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { LongTextBanner } from "@/components/LongTextBanner/LongTextBanner";
import { WorkshopGrid } from "@/components/WorkshopGrid/WorkshopGrid";
import { workshops } from "@/content/workshops";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Workshops & retreats | EKAA Hong Kong",
  description: "Immersive experiences to explore, release and realign.",
  alternates: { canonical: "/workshops" },
  openGraph: {
    url: "/workshops",
    title: "Workshops & retreats | EKAA Hong Kong",
    description: "Immersive experiences to explore, release and realign.",
    images: ["/assets/media/og-image.jpg"],
  },
};

export default function WorkshopsPage() {
  const published = workshops.filter((w) => w.published).sort((a, b) => a.order - b.order);

  return (
    <>
      <Header />
      <main id="main">
        <LongTextBanner
          eyebrow="Workshops & retreats"
          title="Workshops & retreats"
          lead="Immersive experiences to explore, release and realign."
          breadcrumb={[{ label: "Home", href: "/" }, { label: "Workshops" }]}
        />
        <div className={styles.wrap}>
          <WorkshopGrid workshops={published} />
        </div>
      </main>
      <Footer />
      <BottomBar />
      <WhatsAppFloat />
    </>
  );
}
