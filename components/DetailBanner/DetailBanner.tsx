import Image from "next/image";
import Link from "next/link";
import { whatsappAttrs, whatsappDisplay, whatsappEnabled, whatsappHref, whatsappLabel } from "@/lib/whatsapp";
import styles from "./DetailBanner.module.css";

export type Crumb = { label: string; href?: string };

type Props = {
  /**
   * Full breadcrumb trail, deepest last (e.g. Home · Hypnotherapy · Level 1).
   * Phone shows the second-to-last label as a "‹ Back" link (or "‹ Home" when
   * there are only two entries). Pass `[]` or omit to hide the breadcrumb —
   * Part 5 §2.1 removes the breadcrumb on programme-family landings where
   * the nav already places the visitor.
   */
  breadcrumb?: Crumb[];
  title: string;
  /** Optional italic line between h1 and lead — Born Again uses this
      to carry the full course name while the h1 stays short. */
  subtitle?: string;
  description: string;
  factChips: string[];
};

function WhatsAppIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.53.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.38-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35z" />
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.87 9.87 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.13h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.11.82.83-3.04-.2-.31a8.18 8.18 0 0 1-1.25-4.36c0-4.54 3.7-8.23 8.24-8.23 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.82c0 4.54-3.69 8.23-8.25 8.23z" />
    </svg>
  );
}

export function DetailBanner({ breadcrumb, title, subtitle, description, factChips }: Props) {
  const crumbs = breadcrumb ?? [];
  const back = crumbs.length >= 2 ? crumbs[crumbs.length - 2] : crumbs[0];
  return (
    <section className={styles.band} aria-labelledby="detail-h1">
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
        {crumbs.length > 0 && (
          <nav className={`eyebrow ${styles.breadcrumb}`} aria-label="Breadcrumb">
            <span className={styles.breadcrumbDesktop}>
              {crumbs.map((c, i) => (
                <span key={`${c.label}-${i}`}>
                  {i > 0 && <span aria-hidden="true"> · </span>}
                  {c.href ? (
                    <Link href={c.href} className={styles.breadcrumbLink}>{c.label}</Link>
                  ) : (
                    <span>{c.label}</span>
                  )}
                </span>
              ))}
            </span>
            {back?.href && (
              <Link href={back.href} className={`${styles.breadcrumbLink} ${styles.breadcrumbMobile}`}>
                ‹ {back.label}
              </Link>
            )}
          </nav>
        )}

        <h1 id="detail-h1" className={styles.title}>{title}</h1>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        <p className={styles.lead}>{description}</p>

        {factChips.length > 0 && (
          <ul className={styles.chips}>
            {factChips.map((c) => <li key={c} className={styles.chip}>{c}</li>)}
          </ul>
        )}

        <div className={styles.actions}>
          <Link href="#interest-form" className={`btn btn--primary ${styles.primaryBtn}`}>I&rsquo;m Interested</Link>
          <a
            href={whatsappHref()}
            {...whatsappAttrs()}
            className={`btn btn--outline ${styles.waBtn}`}
          >
            {whatsappEnabled() && <WhatsAppIcon />} {whatsappEnabled() ? `Ask on WhatsApp · ${whatsappDisplay()}` : whatsappLabel()}
          </a>
        </div>
      </div>
    </section>
  );
}
