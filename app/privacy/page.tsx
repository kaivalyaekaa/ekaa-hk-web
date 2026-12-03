import type { Metadata } from "next";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { LongTextBanner } from "@/components/LongTextBanner/LongTextBanner";
import { LongTextPage, type TocEntry } from "@/components/LongTextPage/LongTextPage";
import { legalPages, legalHoldingMessage } from "@/content/legalPages";
import styles from "./page.module.css";

const doc = legalPages.privacy;

export const metadata: Metadata = {
  title: `${doc.title} | EKAA Hong Kong`,
  description: doc.lead,
  alternates: { canonical: "/privacy" },
  robots: doc.approved ? undefined : { index: false, follow: true },
  openGraph: {
    url: "/privacy",
    title: `${doc.title} | EKAA Hong Kong`,
    description: doc.lead,
    images: ["/assets/media/og-image.jpg"],
  },
};

export default function PrivacyPage() {
  const toc: TocEntry[] = doc.sections.map((s) => ({ id: s.id, title: s.title }));

  // Unapproved: render a calm holding page so the footer link + the form's
  // "Privacy" link both resolve. Approved: render the full drafted policy.
  if (!doc.approved) {
    return (
      <>
        <Header />
        <main id="main">
          <LongTextBanner
            eyebrow={doc.eyebrow}
            title={doc.title}
            breadcrumb={[{ label: "Home", href: "/" }, { label: "Privacy" }]}
          />
          <div className={styles.holdingWrap}>
            <p className={styles.holdingText}>{legalHoldingMessage}</p>
          </div>
        </main>
        <Footer />
        <BottomBar />
        <WhatsAppFloat />
      </>
    );
  }

  return (
    <>
      <Header />
      <main id="main">
        <LongTextBanner
          eyebrow={doc.eyebrow}
          title={doc.title}
          lead={doc.lead}
          lastUpdated={doc.lastUpdated}
          breadcrumb={[{ label: "Home", href: "/" }, { label: "Privacy" }]}
        />
        <LongTextPage toc={toc} showPrint>
          {doc.sections.map((s) => (
            <section key={s.id} id={s.id}>
              <h2>{s.title}</h2>
              {s.paragraphs?.map((p, i) => (<p key={i}>{p}</p>))}
              {s.bullets && (
                <ul>
                  {s.bullets.map((b) => (<li key={b}>{b}</li>))}
                </ul>
              )}
            </section>
          ))}
          <p>{doc.contactLine}</p>
        </LongTextPage>
      </main>
      <Footer />
      <BottomBar />
      <WhatsAppFloat />
    </>
  );
}
