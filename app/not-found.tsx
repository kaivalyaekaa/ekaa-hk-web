import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { LongTextBanner } from "@/components/LongTextBanner/LongTextBanner";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  // Static title (no "| EKAA Hong Kong" here — the root template in
  // app/layout.tsx appends the brand suffix for every page).
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main">
        <LongTextBanner
          eyebrow="404"
          title="Page not found"
          lead="The page you're looking for isn't here. Try one of these instead."
        />
        <div className={styles.wrap}>
          <ul className={styles.links}>
            <li><Link href="/" className={styles.link}>Home →</Link></li>
            <li><Link href="/hypnotherapy" className={styles.link}>Programmes →</Link></li>
            <li><Link href="/contact" className={styles.link}>Contact →</Link></li>
          </ul>
        </div>
      </main>
      <Footer />
      <BottomBar />
      <WhatsAppFloat />
    </>
  );
}
