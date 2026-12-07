import Link from "next/link";
import { Medallion } from "@/components/Medallion/Medallion";
import { MandalaBackdrop } from "@/components/ui/Mandala/Mandala";
import { whatsappAttrs, whatsappEnabled, whatsappHref, whatsappLabel } from "@/lib/whatsapp";
import styles from "./WorkshopsHero.module.css";

// Workshops landing hero — rose variant (self-healing path). The reference
// has no journey canvas for this landing (GEOMETRY.md), so the hero sits
// directly above the grid. Part 4 §C says this header was too short on
// laptop — the Hypnotherapy header is the pattern — so this hero uses the
// same proportions (heroMedWrap 600x226, mandala 500 at laptop) and the
// same clamp() ladder for title / medallion / arch.
export function WorkshopsHero() {
  return (
    <section className={styles.hero} aria-labelledby="wksh-h1">
      <span aria-hidden="true" className={styles.arch}>
        <span className={styles.archInner} />
      </span>

      <p className={styles.breadcrumb}>
        <Link href="/" className={styles.crumbLink}>Home</Link>
        <span aria-hidden="true"> · </span>
        <Link href="/programmes" className={styles.crumbLink}>Programmes</Link>
        <span aria-hidden="true"> · </span>
        <span>Workshops</span>
      </p>

      <div className={styles.heroMedWrap}>
        <MandalaBackdrop variant="rose" className={styles.heroMandala} />
        <span aria-hidden="true" className={styles.rip} />
        <span aria-hidden="true" className={`${styles.rip} ${styles.ripDelay}`} />
        <span className={styles.heroMed}>
          <Medallion variant="rose" orbit>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 20c-4.3 0-8-2.2-9-6.2 2.8 0 4.8.9 6 2.2C8 12 9 7.5 12 4.5c3 3 4 7.5 3 11.5 1.2-1.3 3.2-2.2 6-2.2-1 4-4.7 6.2-9 6.2z" />
            </svg>
          </Medallion>
        </span>
      </div>

      <p className={styles.eyebrow}>Immersive &amp; standalone</p>
      <h1 id="wksh-h1" className={styles.title}>
        Workshops <span className={styles.titleItalic}>&amp; retreats</span>
      </h1>
      <p className={styles.tagline}>
        <span className={styles.foil}>Immersive experiences to explore, release and realign</span>
      </p>

      <svg className={styles.divider} width="132" height="12" viewBox="0 0 132 12" aria-hidden="true">
        <path d="M0 6H52M80 6H132" stroke="#C9A878" strokeWidth="1" />
        <path d="M66 1.5 70.5 6 66 10.5 61.5 6z" fill="none" stroke="#B8925A" strokeWidth="1" />
        <circle cx="56" cy="6" r="1.2" fill="#B8925A" />
        <circle cx="76" cy="6" r="1.2" fill="#B8925A" />
      </svg>

      <p className={styles.lead}>
        Standalone workshops and retreats — no prior programme required.
        Family Constellation, Hidden Colors, Insomnia, Koshas and more.
      </p>

      <div className={styles.actions}>
        <Link href="#grid" className="btn--p3">See the workshops</Link>
        <a href={whatsappHref()} {...whatsappAttrs()} className="btn--p3-out">
          {whatsappEnabled() && (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.87 9.87 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2z" />
            </svg>
          )}
          {whatsappEnabled() ? "Ask on WhatsApp" : whatsappLabel()}
        </a>
      </div>
    </section>
  );
}
