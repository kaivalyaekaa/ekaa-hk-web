import type { Metadata } from "next";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { LongTextBanner } from "@/components/LongTextBanner/LongTextBanner";
import { LongTextPage, type TocEntry } from "@/components/LongTextPage/LongTextPage";
import { legalPages, legalHoldingMessage } from "@/content/legalPages";
import privacyStyles from "@/app/privacy/page.module.css";

const doc = legalPages.terms;

export const metadata: Metadata = {
  title: `${doc.title} | EKAA Hong Kong`,
  description: doc.lead,
  alternates: { canonical: "/terms" },
  robots: doc.approved ? undefined : { index: false, follow: true },
  openGraph: {
    url: "/terms",
    title: `${doc.title} | EKAA Hong Kong`,
    description: doc.lead,
    images: ["/assets/media/og-image.jpg"],
  },
};

export default function TermsPage() {
  const toc: TocEntry[] = doc.sections.map((s) => ({ id: s.id, title: s.title }));

  if (!doc.approved) {
    return (
      <>
        <Header />
        <main id="main">
          <LongTextBanner
            eyebrow={doc.eyebrow}
            title={doc.title}
            breadcrumb={[{ label: "Home", href: "/" }, { label: "Terms" }]}
          />
          <div className={privacyStyles.holdingWrap}>
            <p className={privacyStyles.holdingText}>{legalHoldingMessage}</p>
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
          breadcrumb={[{ label: "Home", href: "/" }, { label: "Terms" }]}
        />
        <LongTextPage toc={toc} showPrint>
          {doc.importantNotice && <p><strong>Important notice.</strong> {doc.importantNotice}</p>}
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
