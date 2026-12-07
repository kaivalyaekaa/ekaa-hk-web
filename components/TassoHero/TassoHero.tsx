import Link from "next/link";
import { Medallion } from "@/components/Medallion/Medallion";
import { MandalaBackdrop } from "@/components/ui/Mandala/Mandala";
import { whatsappAttrs, whatsappEnabled, whatsappHref, whatsappLabel } from "@/lib/whatsapp";
import styles from "./TassoHero.module.css";

// TASSO landing hero — gold variant (TASSO is a certification path, same
// "Become a therapist" family as Hypnotherapy). Arched border + rotating
// mandala + hero medallion mirror the Hypnotherapy hero. The brief (Part 2
// §A2) says to show "6 modules · 30 days" and NOT the diploma name until
// EKAA confirms it, so the facts row stops at two items.
export function TassoHero() {
  return (
    <section className={styles.hero} aria-labelledby="tasso-h1">
      <span aria-hidden="true" className={styles.arch}>
        <span className={styles.archInner} />
      </span>

      <p className={styles.breadcrumb}>
        <Link href="/" className={styles.crumbLink}>Home</Link>
        <span aria-hidden="true"> · </span>
        <Link href="/programmes" className={styles.crumbLink}>Programmes</Link>
        <span aria-hidden="true"> · </span>
        <span>TASSO</span>
      </p>

      <div className={styles.heroMedWrap}>
        <MandalaBackdrop variant="gold" className={styles.heroMandala} />
        <span aria-hidden="true" className={styles.rip} />
        <span aria-hidden="true" className={`${styles.rip} ${styles.ripDelay}`} />
        <span className={styles.heroMed}>
          <Medallion variant="gold" orbit>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3.5 12a8.5 8.5 0 1 0 2.7-6.2" />
              <path d="M3.5 4.5v4.3h4.3" />
              <path d="M12 7.5V12l3 2" />
            </svg>
          </Medallion>
        </span>
      </div>

      <p className={styles.eyebrow}>Certification course</p>
      <h1 id="tasso-h1" className={styles.title}>
        <span className={styles.titleItalic}>TASSO</span>
      </h1>
      <p className={styles.tagline}>
        <span className={styles.foil}>Train in Transpersonal Regression Therapy</span>
      </p>

      <svg className={styles.divider} width="132" height="12" viewBox="0 0 132 12" aria-hidden="true">
        <path d="M0 6H52M80 6H132" stroke="#C9A878" strokeWidth="1" />
        <path d="M66 1.5 70.5 6 66 10.5 61.5 6z" fill="none" stroke="#B8925A" strokeWidth="1" />
        <circle cx="56" cy="6" r="1.2" fill="#B8925A" />
        <circle cx="76" cy="6" r="1.2" fill="#B8925A" />
      </svg>

      <p className={styles.lead}>
        A six-module path in Transpersonal Regression Therapy, offered in
        association with the Tasso Institute, Netherlands. Each module stands
        alone; together they certify you to practise.
      </p>

      <p className={styles.facts}>
        <span>6 modules</span>
        <span aria-hidden="true" className={styles.factSep}>◆</span>
        <span>30 days</span>
      </p>

      <div className={styles.actions}>
        <Link href="#journey" className="btn--p3">Start with Module 1</Link>
        <a href={whatsappHref()} {...whatsappAttrs()} className="btn--p3-out">
          {whatsappEnabled() && (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.87 9.87 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2z" />
            </svg>
          )}
          {whatsappEnabled() ? "Ask on WhatsApp" : whatsappLabel()}
        </a>
      </div>

      <p className={styles.keywords}>
        Transpersonal regression therapy · TASSO International · Past life regression · Karmic patterns · Soul work
      </p>
    </section>
  );
}
