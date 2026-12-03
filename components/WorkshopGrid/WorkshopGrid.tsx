import Image from "next/image";
import Link from "next/link";
import type { Workshop } from "@/content/workshops";
import styles from "./WorkshopGrid.module.css";

type Props = { workshops: Workshop[] };

// Grid of cream cards (Part 2 §A6). 3 cols laptop / 2 tablet / 1 phone.
// When a workshop has no thumbnail, we render a white disc fallback with the
// workshop name in Lora so the card is never a broken image.
export function WorkshopGrid({ workshops }: Props) {
  if (workshops.length === 0) return null;
  return (
    <ul className={styles.grid}>
      {workshops.map((w) => (
        <li key={w.slug} className={styles.item}>
          <Link href={`/workshops/${w.slug}`} className={styles.card}>
            <div className={styles.thumb}>
              {w.thumbnail ? (
                <Image
                  src={`/assets/media/${w.thumbnail}-600.jpg`}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 380px, 100vw"
                  className={styles.thumbImg}
                />
              ) : (
                <span className={styles.thumbFallback}>
                  <span className={styles.thumbFallbackText}>{w.name}</span>
                </span>
              )}
            </div>
            <div className={styles.body}>
              <h3 className={styles.name}>{w.name}</h3>
              {w.intro && <p className={styles.intro}>{w.intro}</p>}
              <div className={styles.footerRow}>
                {w.durationLabel && (
                  <span className={styles.durationChip}>{w.durationLabel}</span>
                )}
                <span className={styles.know}>Know more →</span>
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
