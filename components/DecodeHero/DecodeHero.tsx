import Link from "next/link";
import { Medallion } from "@/components/Medallion/Medallion";
import { MandalaBackdrop } from "@/components/ui/Mandala/Mandala";
import { whatsappAttrs, whatsappEnabled, whatsappHref, whatsappLabel } from "@/lib/whatsapp";
import styles from "./DecodeHero.module.css";

// DECODE landing hero. Same structural pattern as HypnotherapyHero (arched
// border, mandala behind a hero medallion, italic foil tagline, facts row,
// two CTAs) but in the rose variant that the reference uses for the
// "Heal yourself" path. Arched border stroke is rgba(201,96,90,.6) /
// rgba(201,96,90,.28), the mandala is the rose variant, and the hero
// medallion wears the dashed orbit ring the reference puts on Path Two
// medallions.
export function DecodeHero() {
  return (
    <section className={styles.hero} aria-labelledby="decode-h1">
      <span aria-hidden="true" className={styles.arch}>
        <span className={styles.archInner} />
      </span>

      <p className={styles.breadcrumb}>
        <Link href="/" className={styles.crumbLink}>Home</Link>
        <span aria-hidden="true"> · </span>
        <Link href="/programmes" className={styles.crumbLink}>Programmes</Link>
        <span aria-hidden="true"> · </span>
        <span>DECODE</span>
      </p>

      <div className={styles.heroMedWrap}>
        <MandalaBackdrop variant="rose" className={styles.heroMandala} />
        <span aria-hidden="true" className={styles.rip} />
        <span aria-hidden="true" className={`${styles.rip} ${styles.ripDelay}`} />
        <span className={styles.heroMed}>
          <Medallion variant="rose" orbit>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="8" cy="15.5" r="4" />
              <path d="M11 12.5 20 3.5" />
              <path d="m16 7.5 2.5 2.5M13.5 10l2 2" />
            </svg>
          </Medallion>
        </span>
      </div>

      <p className={styles.eyebrow}>Self-healing · four levels</p>
      <h1 id="decode-h1" className={styles.title}>
        <span className={styles.titleItalic}>DECODE</span>
      </h1>
      <p className={styles.tagline}>
        <span className={styles.foil}>Discover the science of the subconscious</span>
      </p>

      <svg className={styles.divider} width="132" height="12" viewBox="0 0 132 12" aria-hidden="true">
        <path d="M0 6H52M80 6H132" stroke="#C9A878" strokeWidth="1" />
        <path d="M66 1.5 70.5 6 66 10.5 61.5 6z" fill="none" stroke="#B8925A" strokeWidth="1" />
        <circle cx="56" cy="6" r="1.2" fill="#B8925A" />
        <circle cx="76" cy="6" r="1.2" fill="#B8925A" />
      </svg>

      <p className={styles.lead}>
        Discover the DECODE journey — from Level 1 to Level 4. Four self-healing
        levels at your own pace. No plan to practise needed.
      </p>

      <p className={styles.facts}>
        <span>4 levels</span>
        <span aria-hidden="true" className={styles.factSep}>◆</span>
        <span>7 days in total</span>
        <span aria-hidden="true" className={styles.factSep}>◆</span>
        <span>Free awareness sessions</span>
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
        DECODE course in Hong Kong · Subconscious reprogramming · Theory of Mind · Self-hypnosis · Emotional management
      </p>
    </section>
  );
}
