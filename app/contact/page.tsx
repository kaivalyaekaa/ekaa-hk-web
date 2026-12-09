import type { Metadata } from "next";
import Image from "next/image";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { ContactForm } from "@/components/ContactForm/ContactForm";
import { siteSettings } from "@/content/siteSettings";
import { whatsappAttrs, whatsappDisplay, whatsappEnabled, whatsappHref, whatsappLabel } from "@/lib/whatsapp";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Contact Us | EKAA Hong Kong",
  description:
    "Get in touch with EKAA Hong Kong — WhatsApp, email, or send us a note. We'd love to hear from you.",
  alternates: { canonical: "/contact" },
  openGraph: {
    url: "/contact",
    title: "Contact Us | EKAA Hong Kong",
    description: "We'd love to hear from you.",
    images: ["/assets/media/og-image.jpg"],
  },
};

const OTHER_EKAA_SITES = [
  { label: "ekaaindia.com", href: "https://www.ekaaindia.com/" },
  { label: "ekaa.co.in",    href: "https://www.ekaa.co.in/" },
  { label: "ekaausa.com",   href: "https://www.ekaausa.com/" },
  { label: "ekaauae.com",   href: "https://www.ekaauae.com/" },
];

export default function ContactPage() {
  const socials = [
    { label: "Facebook", href: siteSettings.socials.fb },
    { label: "Instagram", href: siteSettings.socials.ig },
    { label: "LinkedIn", href: siteSettings.socials.in },
  ].filter((s) => Boolean(s.href));

  // "Other ways to reach us" renders as hairline rows (like About
  // affiliations). Each row has a kicker label, a value column and an
  // optional external arrow. Entries hide entirely when there's no
  // value to show (Part 4 §4 empty-slot rule).
  const otherWays: Array<{ label: string; value: React.ReactNode; href?: string; external?: boolean }> = [];
  if (whatsappEnabled()) {
    // Row shows the formatted number itself ("+91 98334 02655"), not the
    // word "WhatsApp" — the label column already says what channel this
    // is, and the number is the thing a visitor needs to see.
    otherWays.push({ label: "WhatsApp", value: whatsappDisplay(), href: whatsappHref(), external: true });
  }
  otherWays.push({ label: "Email", value: siteSettings.email, href: `mailto:${siteSettings.email}` });
  if (siteSettings.phone)   otherWays.push({ label: "Phone",       value: siteSettings.phone });
  if (siteSettings.address) otherWays.push({ label: "Address",     value: siteSettings.address });
  if (siteSettings.hours)   otherWays.push({ label: "Hours (HKT)", value: siteSettings.hours });

  return (
    <>
      <Header />
      <main id="main">
        {/* Harbour header band — matches the Home / Programmes-roadmap
           pattern (Kaivalya review 2026-12-08). Phone stacks: banner
           strip up top, text column below the paper fade. */}
        <section className={styles.hero} aria-labelledby="contact-h1">
          <Image
            src="/assets/media/hk-banner-2000.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className={styles.heroBanner}
          />
          <div className={styles.heroOverlay} aria-hidden="true" />
          <div className={styles.heroBottomFade} aria-hidden="true" />
          <div className={styles.heroInner}>
            <p className="eyebrow-p3">Contact Us</p>
            <h1 id="contact-h1" className={styles.title}>
              Let&rsquo;s <span className={styles.titleItalic}>talk</span>
            </h1>
            <p className={styles.lead}>
              Tell us where you are, and we&rsquo;ll point you at the next
              step. WhatsApp, email, or a note through the form — whatever
              is easiest.
            </p>
          </div>
        </section>

        <div className={styles.cols}>
          <div className={styles.formCol}>
            <ContactForm
              sourcePage="/contact"
              heading="Send us a note"
              showProgrammeSelect
              showMessage
              requireConsent
            />
          </div>

          {/* "Other ways to reach us" — same hairline-row treatment as
             the About affiliations (Kaivalya review). No cream aside. */}
          <aside className={styles.panel} aria-labelledby="other-h">
            <h2 id="other-h" className={styles.panelTitle}>Other ways to reach us</h2>

            <ul className={styles.otherList}>
              {otherWays.map((r) => (
                <li key={r.label} className={styles.otherItem}>
                  <span className={styles.otherLabel}>{r.label}</span>
                  <span className={styles.otherValue}>
                    {r.href ? (
                      <a
                        href={r.href}
                        className={styles.otherLink}
                        {...(r.external
                          ? { target: "_blank", rel: "noopener noreferrer" as const }
                          : {})}
                      >
                        {r.value}{r.external ? " ↗" : ""}
                      </a>
                    ) : (
                      r.value
                    )}
                  </span>
                </li>
              ))}
            </ul>

            {socials.length > 0 && (
              <div className={styles.row}>
                <span className={styles.rowLabel}>Social</span>
                <div className={styles.rowValue}>
                  {socials.map((s, i) => (
                    <span key={s.label}>
                      {i > 0 && <span aria-hidden="true" className={styles.sep}>·</span>}
                      <a href={s.href as string} target="_blank" rel="noopener noreferrer" className={styles.otherLink}>{s.label}</a>
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className={styles.row}>
              <span className={styles.rowLabel}>Other EKAA websites</span>
              {/* Four short URLs wrapped onto four lines, with "·"
                 separators that landed at the start of each new line.
                 Stack as a column with no separators. */}
              <div className={`${styles.rowValue} ${styles.rowValueStacked}`}>
                {OTHER_EKAA_SITES.map((s) => (
                  <a
                    key={s.href}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.otherLink}
                  >{s.label} ↗</a>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>
      <Footer />
      <BottomBar />
      <WhatsAppFloat />
    </>
  );
}
