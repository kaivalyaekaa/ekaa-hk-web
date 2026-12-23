import { whatsappAttrs, whatsappEnabled, whatsappHref } from "@/lib/whatsapp";
import { siteSettings } from "@/content/siteSettings";
import styles from "./SiteNotice.module.css";

// Site-wide maintenance notice. Mounted once at the top of the body
// above every page's sticky Header so it scrolls away as soon as the
// visitor moves past it; Header then pins to the top as normal.
// No close button, no cookies / localStorage — the notice stays until
// the copy or the component is removed.
//
// Two versions are rendered and CSS swaps them: the short line reads
// on phones (<760), the full sentence on tablet and laptop. Both link
// to WhatsApp when a number is configured, else mailto.

export function SiteNotice() {
  const isWa = whatsappEnabled();
  const href = isWa ? whatsappHref() : `mailto:${siteSettings.email}`;
  const label = isWa ? "WhatsApp us" : "Email us";
  const extra = isWa ? whatsappAttrs() : {};
  const link = (
    <a href={href} {...extra} className={styles.link}>
      {label}
    </a>
  );

  return (
    <div role="note" className={styles.notice}>
      <p className={styles.textShort}>
        Website under development and maintenance · {link}
      </p>
      <p className={styles.textLong}>
        Our Hong Kong website is under development and maintenance &mdash;
        some pages and details may change. Questions? {link}
      </p>
    </div>
  );
}
