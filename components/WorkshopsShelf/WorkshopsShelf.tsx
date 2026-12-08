"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Workshop } from "@/content/workshops";
import styles from "./WorkshopsShelf.module.css";

// Part 5 §7 — Direction A: "Shelf of mandalas".
//
// A horizontal snap-scroll rail of coloured mandala tiles, one per
// workshop. The disc is a finished design in its own right — radial
// gradient in the workshop's palette, gold inset ring, paper grain
// overlay, format eyebrow + name set in Lora — so the nine workshops
// without artwork look deliberate today. When a mandala PNG lands at
// `/assets/media/mandala-{slug}.png` (DESIGN_ASSETS.md spec), setting
// the workshop's `mark` field adds the line-art behind the text with
// ~0.4 opacity; the disc itself is unchanged.
//
// Phone gesture: the rail uses `touch-action: pan-x` so vertical page
// scrolling passes through, and `scroll-snap-type: x proximity` so
// momentum scroll isn't jarring. Fixed section height means the page
// below the rail stays reachable by a vertical gesture started outside
// the rail or by a vertical swipe that bubbles up.

type Props = { workshops: Workshop[] };

type Palette = "plum" | "rose" | "gold" | "hull";

// Deterministic per-slug palette map. Owned by the shelf because this
// is a rendering decision — if Kaivalya wants to shuffle the colours,
// one edit here does it without touching content.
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

export function WorkshopsShelf({ workshops }: Props) {
  if (workshops.length === 0) return null;

  // Family Constellation first, then content order.
  const sorted = [...workshops].sort((a, b) => {
    if (a.slug === "family-constellation" && b.slug !== "family-constellation") return -1;
    if (b.slug === "family-constellation" && a.slug !== "family-constellation") return 1;
    return a.order - b.order;
  });

  const railRef = useRef<HTMLUListElement | null>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  // Track rail scroll position so the laptop arrows disable at each end.
  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    const update = () => {
      setAtStart(el.scrollLeft <= 4);
      setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const scrollBy = (dir: 1 | -1) => {
    const el = railRef.current;
    if (!el) return;
    const tile = el.querySelector(`.${styles.tile}`) as HTMLElement | null;
    const step = tile ? tile.offsetWidth + 20 : 300;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <section id="grid" className={styles.wrap} aria-labelledby="wksh-shelf-h">
      <h2 id="wksh-shelf-h" className="sr-only">All workshops</h2>

      <div className={styles.railFrame}>
        <ul
          ref={railRef}
          className={styles.rail}
          role="list"
          aria-label="Workshops"
        >
          {sorted.map((w) => {
            const palette = paletteFor(w.slug);
            const mark = w.mark;
            const format = w.format ? w.format.toUpperCase() : "WORKSHOP";
            const duration = w.durationLabel ? ` · ${w.durationLabel.toUpperCase()}` : "";
            return (
              <li key={w.slug} className={styles.tile}>
                <Link
                  href={`/workshops/${w.slug}`}
                  className={`${styles.disc} ${styles[`p_${palette}`]}`}
                  aria-label={`${w.name} — ${format}${duration}`}
                >
                  {mark && (
                    <Image
                      src={mark}
                      alt=""
                      width={600}
                      height={600}
                      className={styles.mandala}
                    />
                  )}
                  <span aria-hidden="true" className={styles.ring} />
                  <span aria-hidden="true" className="grain" />
                  <span aria-hidden="true" className={styles.ornament}>
                    <svg width="40" height="12" viewBox="0 0 40 12" fill="none" aria-hidden="true">
                      <circle cx="4" cy="6" r="1.4" fill="currentColor" />
                      <path d="M10 6h8M22 6h8" stroke="currentColor" strokeWidth="1" />
                      <path d="M20 1.5 23.5 6 20 10.5 16.5 6z" fill="none" stroke="currentColor" strokeWidth="1" />
                      <circle cx="36" cy="6" r="1.4" fill="currentColor" />
                    </svg>
                  </span>
                  <span className={styles.eyebrow}>{format}{duration}</span>
                  <span className={styles.name}>{w.name}</span>
                  <span className={styles.know} aria-hidden="true">Know more →</span>
                </Link>
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          onClick={() => scrollBy(-1)}
          disabled={atStart}
          aria-label="Previous workshops"
          className={`${styles.nav} ${styles.navLeft}`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => scrollBy(1)}
          disabled={atEnd}
          aria-label="More workshops"
          className={`${styles.nav} ${styles.navRight}`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>

      <p className={styles.hint}>Swipe to explore · tap a disc to open</p>
    </section>
  );
}
