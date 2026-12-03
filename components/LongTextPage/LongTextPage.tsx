"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./LongTextPage.module.css";

export type TocEntry = { id: string; title: string };

type Props = {
  toc: TocEntry[];
  /** When true render a "Print" link next to the TOC heading (legal pages). */
  showPrint?: boolean;
  children: React.ReactNode;
};

// Wraps the content column with the sticky "On this page" index on laptop
// and a cream accordion at the top on phone. Current section is tracked by
// IntersectionObserver so the index stays in sync as the reader scrolls.
export function LongTextPage({ toc, showPrint, children }: Props) {
  const [activeId, setActiveId] = useState<string | undefined>(() => toc[0]?.id);
  const [mobileOpen, setMobileOpen] = useState(false);

  const ids = useMemo(() => toc.map((t) => t.id), [toc]);

  useEffect(() => {
    if (ids.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        // Pick the entry closest to the top of the viewport that is visible.
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: [0, 1] }
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [ids]);

  const print = () => window.print();

  return (
    <div className={styles.wrap}>
      {/* phone/tablet collapsible */}
      <nav className={styles.mobileNav} aria-label="On this page">
        <button
          type="button"
          className={styles.mobileToggle}
          aria-expanded={mobileOpen}
          aria-controls="toc-mobile"
          onClick={() => setMobileOpen((v) => !v)}
        >
          On this page
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {mobileOpen ? <path d="m18 15-6-6-6 6" /> : <path d="m6 9 6 6 6-6" />}
          </svg>
        </button>
        {mobileOpen && (
          <ol id="toc-mobile" className={styles.mobileList}>
            {toc.map((t, i) => (
              <li key={t.id}>
                <a href={`#${t.id}`} className={styles.mobileLink} onClick={() => setMobileOpen(false)}>
                  <span className={styles.mobileNum}>{String(i + 1).padStart(2, "0")}</span>
                  {t.title}
                </a>
              </li>
            ))}
          </ol>
        )}
      </nav>

      <div className={styles.cols}>
        <aside className={styles.toc} aria-label="On this page">
          <div className={styles.tocHead}>
            <span className={styles.tocLabel}>On this page</span>
            {showPrint && (
              <button type="button" className={styles.printBtn} onClick={print}>
                Print
              </button>
            )}
          </div>
          <ol className={styles.tocList}>
            {toc.map((t) => (
              <li key={t.id}>
                <a
                  href={`#${t.id}`}
                  className={`${styles.tocLink} ${activeId === t.id ? styles.tocLinkActive : ""}`}
                >
                  {t.title}
                </a>
              </li>
            ))}
          </ol>
        </aside>

        <article className={styles.body}>{children}</article>
      </div>
    </div>
  );
}
