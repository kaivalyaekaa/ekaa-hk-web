import { whatsappAttrs, whatsappEnabled, whatsappHref } from "@/lib/whatsapp";
import { siteSettings } from "@/content/siteSettings";
import styles from "./SiteNotice.module.css";

// Site-wide maintenance notice. Mounted once at the top of the body
// above every page's sticky Header so it scrolls away as soon as the
// visitor moves past it; Header then pins to the top as normal.
// No close button, no cookies / localStorage — the notice stays until
// the copy or the component is removed.

export function SiteNotice() {
  const linkProps = whatsappEnabled()
    ? { href: whatsappHref(), ...whatsappAttrs(), label: "WhatsApp us" }
    : { href: `mailto:${siteSettings.email}`, label: "Email us" };

  return (
    <div role="note" className={styles.notice}>
      <p className={styles.text}>
        Our Hong Kong website is under development and maintenance &mdash;
        some pages and details may change. Questions?{" "}
        <a href={linkProps.href} target={("target" in linkProps ? linkProps.target : undefined)} rel={("rel" in linkProps ? linkProps.rel : undefined)} className={styles.link}>
          {linkProps.label}
        </a>
      </p>
    </div>
  );
}
