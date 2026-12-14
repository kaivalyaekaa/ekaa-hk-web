import Image from "next/image";
import Link from "next/link";
import type { Workshop } from "@/content/workshops";
import styles from "./WorkshopsGrid.module.css";

// Part 7 §2 — replaces the Shelf of mandalas. Every published workshop is
// reachable by vertical scroll alone: 1 column on phone, 2 on tablet, 3 on
// laptop. No horizontal scroll anywhere.
//
// Each card is a small coloured disc, the workshop name, the one-line
// description from content/workshops.ts, format + duration, "Know more".
// The disc is a full design — radial gradient in the workshop's palette,
// dashed gold inset ring. The designer's mandala PNG (`mark` on the
// workshop entry, 600x600 transparent) still drops into this disc; the
// rendered size is smaller now, nothing in the asset spec changes.
//
// Part 3 §2 no-boxes rule: cells are separated by hairlines, not panels.

type Props = { workshops: Workshop[] };

type Palette = "plum" | "rose" | "gold" | "hull";

// Carried verbatim from the retired WorkshopsShelf so each workshop keeps
// the colour the designer saw. If Kaivalya wants a reshuffle, one edit
// here does it.
const PALETTE: Record<string, Palette> = {
  "family-constellation": "plum",
  "hidden-colors":        "rose",
  "the-quest":            "hull",
  "tamas":                "plum",
  "insomnia":             "rose",
  "fractals":             "gold",
  "koshas":               "hull",
  "the-labyrinth":        "plum",
  "circle-of-life":       "rose",
  "core-realignment":     "gold",
  "elemental-currents":   "hull",
};
const paletteFor = (slug: string): Palette => PALETTE[slug] ?? "plum";

export function WorkshopsGrid({ workshops }: Props) {
  if (workshops.length === 0) return null;

  // Family Constellation first, then content order.
  const sorted = [...workshops].sort((a, b) => {
    if (a.slug === "family-constellation" && b.slug !== "family-constellation") return -1;
    if (b.slug === "family-constellation" && a.slug !== "family-constellation") return 1;
    return a.order - b.order;
  });

  return (
    <section id="grid" className={styles.wrap} aria-labelledby="wksh-grid-h">
      <h2 id="wksh-grid-h" className="sr-only">All workshops</h2>
      <ul className={styles.grid}>
        {sorted.map((w) => {
          const palette = paletteFor(w.slug);
          const format = w.format ? w.format : "Workshop";
          // Guard against duplicate values: if durationLabel is empty or
          // the same word as format (case-insensitive), treat it as unset.
          // This was a real content bug — six workshops had durationLabel
          // = format, producing "RETREAT · RETREAT" meta lines.
          const duration = w.durationLabel?.trim();
          const showDuration =
            Boolean(duration) &&
            duration!.toLowerCase() !== format.toLowerCase();
          // §6: format can itself carry "·" separators (e.g. Insomnia:
          // "4 weekly sessions · 2 hours each"). On phone we show only
          // the first segment in sentence case; tablet+ shows the full
          // string plus duration, uppercase.
          const [metaFirst, ...metaRest] = format.split(/\s*·\s*/);
          return (
            <li key={w.slug} className={styles.card}>
              <Link href={`/workshops/${w.slug}`} className={styles.cardLink}>
                <span
                  aria-hidden="true"
                  className={`${styles.disc} ${styles[`p_${palette}`]}`}
                >
                  {w.mark && (
                    <Image
                      src={w.mark}
                      alt=""
                      width={200}
                      height={200}
                      className={styles.mandala}
                    />
                  )}
                  <span aria-hidden="true" className={styles.discRing} />
                </span>
                <h3 className={styles.name}>{w.name}</h3>
                <p className={styles.intro}>{w.intro}</p>
                <p className={styles.meta}>
                  <span className={styles.metaFirst}>{metaFirst}</span>
                  {metaRest.map((part, i) => (
                    <span key={`r${i}`} className={styles.metaRest}>
                      <span aria-hidden="true" className={styles.dot}>·</span>
                      {part}
                    </span>
                  ))}
                  {showDuration && (
                    <span className={styles.metaRest}>
                      <span aria-hidden="true" className={styles.dot}>·</span>
                      {duration}
                    </span>
                  )}
                </p>
                <span className={styles.know} aria-hidden="true">Know more →</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
