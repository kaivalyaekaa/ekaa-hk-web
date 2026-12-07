import Link from "next/link";
import { Medallion } from "@/components/Medallion/Medallion";
import { MandalaBackdrop } from "@/components/ui/Mandala/Mandala";
import { whatsappAttrs, whatsappEnabled, whatsappHref, whatsappLabel } from "@/lib/whatsapp";
import styles from "./HypnotherapyHero.module.css";

// Hypnotherapy landing hero (hypnotherapy-laptop.html lines ~24–44 of the
// uncompressed markup). Centered column, arched gold border above, rotating
// gold mandala behind the hero medallion, italic foil tagline, facts row and
// two CTAs. Scales down to the phone reference (hypnotherapy-phone.html).
export function HypnotherapyHero() {
  return (
    <section className={styles.hero} aria-labelledby="hypno-h1">
      {/* Large arched border, bleeding behind the hero column */}
      <span aria-hidden="true" className={styles.arch}>
        <span className={styles.archInner} />
      </span>

      <p className={styles.breadcrumb}>
        <Link href="/" className={styles.crumbLink}>Home</Link>
        <span aria-hidden="true"> · </span>
        <Link href="/programmes" className={styles.crumbLink}>Programmes</Link>
        <span aria-hidden="true"> · </span>
        <span>Hypnotherapy</span>
      </p>

      {/* Hero medallion + mandala + ripples. The .heroMed wrapper's
         percentage-based layout keeps everything centred. */}
      <div className={styles.heroMedWrap}>
        <MandalaBackdrop variant="gold" className={styles.heroMandala} />
        <span aria-hidden="true" className={`${styles.rip}`} />
        <span aria-hidden="true" className={`${styles.rip} ${styles.ripDelay}`} />
        <span className={styles.heroMed}>
          <Medallion variant="gold" orbit>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 12c0-1.1.9-2 2.1-2 1.5 0 2.9 1.4 2.9 3.4 0 2.5-2.2 4.6-5 4.6-3.5 0-6-2.8-6-6.5C6 7.4 9.1 4.5 13 4.5c4.1 0 7 3.1 7 7" />
            </svg>
          </Medallion>
        </span>
      </div>

      <p className={styles.eyebrow}>Certification course</p>
      <h1 id="hypno-h1" className={styles.title}>
        Integrated Clinical <span className={styles.titleItalic}>Hypnotherapy</span>
      </h1>
      <p className={styles.tagline}>
        <span className={styles.foil}>Become a certified hypnotherapist</span>
      </p>

      <svg className={styles.divider} width="132" height="12" viewBox="0 0 132 12" aria-hidden="true">
        <path d="M0 6H52M80 6H132" stroke="#C9A878" strokeWidth="1" />
        <path d="M66 1.5 70.5 6 66 10.5 61.5 6z" fill="none" stroke="#B8925A" strokeWidth="1" />
        <circle cx="56" cy="6" r="1.2" fill="#B8925A" />
        <circle cx="76" cy="6" r="1.2" fill="#B8925A" />
      </svg>

      <p className={styles.lead}>
        A 26-day career path to become a certified clinical hypnotherapist in
        Hong Kong. Five levels, from your first hypnotherapy course to
        professional certification.
      </p>

      <p className={styles.facts}>
        <span>5 levels</span>
        <span aria-hidden="true" className={styles.factSep}>◆</span>
        <span>26 days</span>
        <span aria-hidden="true" className={styles.factSep}>◆</span>
        <span>1 certification</span>
      </p>

      <div className={styles.actions}>
        <Link href="#journey" className="btn--p3">Start with Level 1</Link>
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
        Hypnotherapy course in Hong Kong · Clinical hypnotherapy training · Regression therapy · Inner child healing
      </p>
    </section>
  );
}
