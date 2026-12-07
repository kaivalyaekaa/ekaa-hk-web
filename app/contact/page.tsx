import type { Metadata } from "next";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { ContactForm } from "@/components/ContactForm/ContactForm";
import { siteSettings } from "@/content/siteSettings";
import { whatsappAttrs, whatsappEnabled, whatsappHref, whatsappLabel } from "@/lib/whatsapp";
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
  return (
    <>
      <Header />
      <main id="main">
        <section className={styles.hero} aria-labelledby="contact-h1">
          <p className="eyebrow-p3">Contact Us</p>
          <h1 id="contact-h1" className={styles.title}>
            Let&rsquo;s <span className={styles.titleItalic}>talk</span>
          </h1>
          <p className={styles.lead}>
            Tell us where you are, and we&rsquo;ll point you at the next step.
            WhatsApp, email, or a note through the form — whatever is easiest.
          </p>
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

          <aside className={styles.panel} aria-label="Other ways to reach us">
            <h2 className={styles.panelTitle}>Other ways to reach us</h2>

            {whatsappEnabled() && (
              <a href={whatsappHref()} {...whatsappAttrs()} className="btn--p3-wa">
                {whatsappLabel()}
              </a>
            )}

            <dl className={styles.contactList}>
              <div className={styles.contactLine}>
                <dt className={styles.contactLabel}>Email</dt>
                <dd className={styles.contactValue}>
                  <a href={`mailto:${siteSettings.email}`} className={styles.link}>
                    {siteSettings.email}
                  </a>
                </dd>
              </div>

              {siteSettings.phone && (
                <div className={styles.contactLine}>
                  <dt className={styles.contactLabel}>Phone</dt>
                  <dd className={styles.contactValue}>{siteSettings.phone}</dd>
                </div>
              )}

              {siteSettings.address && (
                <div className={styles.contactLine}>
                  <dt className={styles.contactLabel}>Address</dt>
                  <dd className={styles.contactValue}>{siteSettings.address}</dd>
                </div>
              )}

              {siteSettings.hours && (
                <div className={styles.contactLine}>
                  <dt className={styles.contactLabel}>Hours (HKT)</dt>
                  <dd className={styles.contactValue}>{siteSettings.hours}</dd>
                </div>
              )}
            </dl>

            <div className={styles.socials}>
              {siteSettings.socials.fb && <a href={siteSettings.socials.fb} className={styles.socialLink} target="_blank" rel="noopener noreferrer">Facebook</a>}
              {siteSettings.socials.ig && <a href={siteSettings.socials.ig} className={styles.socialLink} target="_blank" rel="noopener noreferrer">Instagram</a>}
              {siteSettings.socials.in && <a href={siteSettings.socials.in} className={styles.socialLink} target="_blank" rel="noopener noreferrer">LinkedIn</a>}
            </div>

            <div className={styles.other}>
              <p className={styles.otherLabel}>Other EKAA websites</p>
              <ul className={styles.otherList}>
                {OTHER_EKAA_SITES.map((s) => (
                  <li key={s.href}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className={styles.otherLink}>
                      {s.label} ↗
                    </a>
                  </li>
                ))}
              </ul>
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
