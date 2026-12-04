import Image from "next/image";
import Link from "next/link";
import { siteSettings } from "@/content/siteSettings";
import styles from "./Footer.module.css";

function FbIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.8c0-.9.3-1.6 1.6-1.6h1.7V4.3c-.3 0-1.4-.1-2.6-.1-2.5 0-4.3 1.5-4.3 4.3v2.3H7.2V14h2.7v8h3.6z" />
    </svg>
  );
}
function IgIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  );
}
function InIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4.98 3.5A2.49 2.49 0 1 1 5 8.5a2.49 2.49 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-.9 1.8-1.9 3.7-1.9 4 0 4.7 2.6 4.7 6V21h-4v-5c0-1.2 0-2.7-1.7-2.7s-1.9 1.3-1.9 2.6V21h-4z" />
    </svg>
  );
}

// The Part 3 footer is plainer than Part 2's — the brief shows just the
// artwork band, logo, email, socials, copyright and the two legal links.
// The earlier "programmes / ekaa / legal" link columns are retired; the
// Programmes dropdown in the header now covers that navigation.
export function Footer() {
  const socialItems = [
    { key: "fb", label: "Facebook", url: siteSettings.socials.fb, Icon: FbIcon },
    { key: "ig", label: "Instagram", url: siteSettings.socials.ig, Icon: IgIcon },
    { key: "in", label: "LinkedIn", url: siteSettings.socials.in, Icon: InIcon },
  ].filter((s) => Boolean(s.url));

  const termsPublished = Boolean(siteSettings.pages.terms?.published);
  const privacyPublished = Boolean(siteSettings.pages.privacy?.published);

  const renderSocials = (extraClass: string) => (
    <ul className={`${styles.socials} ${extraClass}`}>
      {socialItems.map(({ key, label, url, Icon }) => (
        <li key={key}>
          <a
            href={url as string}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className={styles.socialDisc}
          >
            <Icon />
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <footer className={styles.footer}>
      <div className={styles.band}>
        <Image
          src="/assets/media/hk-footer-2000.jpg"
          alt=""
          fill
          sizes="100vw"
          className={styles.bandImg}
          aria-hidden="true"
        />
        <div className={styles.bandOverlay} aria-hidden="true" />
        <div className={styles.bandInner}>
          <Image
            src="/assets/media/logo.png"
            alt="EKAA"
            width={320}
            height={80}
            className={styles.logo}
          />
          <span className={styles.vrule} aria-hidden="true" />
          {/* Laptop/desktop: email + socials stacked next to the logo */}
          <div className={styles.contact}>
            <a href={`mailto:${siteSettings.email}`} className={styles.email}>
              {siteSettings.email}
            </a>
            {socialItems.length > 0 && renderSocials(styles.socialsDesk)}
          </div>
          {/* Phone/tablet: socials inline with the logo in the band */}
          {socialItems.length > 0 && renderSocials(styles.socialsPhone)}
        </div>
      </div>

      <div className={styles.bottom}>
        <a href={`mailto:${siteSettings.email}`} className={`${styles.email} ${styles.emailPhone}`}>
          {siteSettings.email}
        </a>
        <div className={styles.copyBlock}>
          <span className={styles.copyright}>© 2026 EKAA HONG KONG. ALL RIGHTS RESERVED.</span>
          {(termsPublished || privacyPublished) && (
            <span className={styles.legal}>
              {termsPublished && (
                <Link href="/terms" className={styles.legalLink}>TERMS &amp; CONDITIONS</Link>
              )}
              {termsPublished && privacyPublished && <span aria-hidden="true"> · </span>}
              {privacyPublished && (
                <Link href="/privacy" className={styles.legalLink}>PRIVACY POLICY</Link>
              )}
            </span>
          )}
        </div>
      </div>
    </footer>
  );
}
