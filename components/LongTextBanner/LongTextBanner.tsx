import Image from "next/image";
import Link from "next/link";
import type { Crumb } from "@/components/DetailBanner/DetailBanner";
import styles from "./LongTextBanner.module.css";

type Props = {
  eyebrow: string;
  title: string;
  lead?: string;
  lastUpdated?: string;
  breadcrumb?: Crumb[];
};

// Slim harbour opening band used by About, Roadmap, Privacy, Terms, Blog,
// Books, Contact — everything that is read linearly rather than browsed.
// Lighter than DetailBanner: no fact chips, no CTAs.
export function LongTextBanner({ eyebrow, title, lead, lastUpdated, breadcrumb }: Props) {
  return (
    <section className={styles.band} aria-labelledby="longtext-h1">
      <div className={styles.imageWrap}>
        <Image
          src="/assets/media/hk-banner-2000.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className={styles.image}
        />
        <div className={styles.overlay} aria-hidden="true" />
      </div>

      <div className={styles.inner}>
        {breadcrumb && breadcrumb.length > 0 && (
          <nav className={`eyebrow ${styles.breadcrumb}`} aria-label="Breadcrumb">
            {breadcrumb.map((c, i) => (
              <span key={`${c.label}-${i}`}>
                {i > 0 && <span aria-hidden="true"> · </span>}
                {c.href ? (
                  <Link href={c.href} className={styles.breadcrumbLink}>{c.label}</Link>
                ) : (
                  <span>{c.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <p className={`eyebrow ${styles.eyebrow}`}>{eyebrow}</p>
        <h1 id="longtext-h1" className={styles.title}>{title}</h1>
        {lead && <p className={styles.lead}>{lead}</p>}
        {lastUpdated && <p className={styles.lastUpdated}>Last updated: {lastUpdated}</p>}
      </div>
    </section>
  );
}
