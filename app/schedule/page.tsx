import type { Metadata } from "next";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { LongTextBanner } from "@/components/LongTextBanner/LongTextBanner";
import { ContactForm } from "@/components/ContactForm/ContactForm";
import { sessions } from "@/content/sessions";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Schedule | EKAA Hong Kong",
  description: "Upcoming EKAA programmes and workshops in Hong Kong.",
  alternates: { canonical: "/schedule" },
  openGraph: {
    url: "/schedule",
    title: "Schedule | EKAA Hong Kong",
    description: "Upcoming EKAA programmes and workshops in Hong Kong.",
    images: ["/assets/media/og-image.jpg"],
  },
};

// Filter chip groups. Static today — once sessions exist these will drive a
// real client-side filter. The empty-state message below hides the filters
// entirely so visitors don't see controls they can't act on.
const FAMILY_FILTERS = ["All", "Hypnotherapy", "DECODE", "TASSO", "Workshops"];
const MODE_FILTERS = ["All", "On-site", "Virtual"];

function nextSixMonths(): string[] {
  const now = new Date();
  const out: string[] = [];
  for (let i = 0; i < 6; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    out.push(d.toLocaleDateString("en-HK", { month: "short", year: "numeric" }));
  }
  return out;
}

export default function SchedulePage() {
  const published = sessions.filter((s) => s.published);
  const hasSessions = published.length > 0;

  return (
    <>
      <Header />
      <main id="main">
        <LongTextBanner
          eyebrow="Schedule"
          title="Schedule"
          lead="Upcoming EKAA programmes in Hong Kong."
          breadcrumb={[{ label: "Home", href: "/" }, { label: "Schedule" }]}
        />

        {hasSessions && (
          <div className={styles.filters}>
            <div className={styles.filterGroup}>
              <span className={styles.filterLabel}>Programme</span>
              <div className={styles.chipRow}>
                {FAMILY_FILTERS.map((f) => (
                  <button key={f} type="button" className={styles.chip} aria-pressed={f === "All"}>
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <div className={styles.filterGroup}>
              <span className={styles.filterLabel}>Month</span>
              <div className={styles.chipRow}>
                {nextSixMonths().map((m) => (
                  <button key={m} type="button" className={styles.chip}>{m}</button>
                ))}
              </div>
            </div>
            <div className={styles.filterGroup}>
              <span className={styles.filterLabel}>Mode</span>
              <div className={styles.chipRow}>
                {MODE_FILTERS.map((m) => (
                  <button key={m} type="button" className={styles.chip} aria-pressed={m === "All"}>
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {!hasSessions && (
          <section className={styles.emptyWrap}>
            <p className={styles.empty}>
              Hong Kong dates for the coming months will be announced soon — leave your
              details below and we&rsquo;ll be in touch as batches open.
            </p>
          </section>
        )}

        <section id="interest-form" className={styles.formWrap}>
          <ContactForm
            sourcePage="/schedule"
            heading="Tell us what you're interested in"
            showProgrammeSelect
          />
        </section>
      </main>
      <Footer />
      <BottomBar />
      <WhatsAppFloat />
    </>
  );
}
