import Link from "next/link";
import styles from "./EmptyPageNotice.module.css";

type Props = {
  message: string;
  ctaHref?: string;
  ctaLabel?: string;
};

// Shared empty-state block for pages that are built but have no content yet
// (directories, blog, books). Renders a calm tint-lilac card with a short
// message and an optional "Get in touch" CTA. Pairs with LongTextBanner above.
export function EmptyPageNotice({ message, ctaHref = "/contact", ctaLabel = "Contact EKAA Hong Kong →" }: Props) {
  return (
    <div className={styles.wrap}>
      <div className={styles.card}>
        <p className={styles.message}>{message}</p>
        {ctaHref && (
          <Link href={ctaHref} className={styles.cta}>{ctaLabel}</Link>
        )}
      </div>
    </div>
  );
}
