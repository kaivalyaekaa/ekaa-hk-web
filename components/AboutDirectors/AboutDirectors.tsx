"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import type { Director } from "@/content/about";
import styles from "./AboutDirectors.module.css";

type Props = { directors: Director[] };

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((s) => s[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

// Role displayed in the card + dialog. Content lives in content/about.ts
// (which is not edited by this task); Priya's role includes the certifying-
// authority line on the About surface only.
function displayRole(d: Director): string {
  if (d.id === "priya") return "Director · Certifying authority";
  return d.role;
}

// Three IDENTICAL 3:4 portrait cards — photo when photoBase exists, otherwise
// a monogram disc on a tinted field. Teaser = the first paragraph only.
// "Full bio" opens an accessible dialog containing the remaining paragraphs
// with focus trap, Escape to close, scrim tap to close, and focus returned
// to the opening card on close.
export function AboutDirectors({ directors }: Props) {
  const [mounted, setMounted] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => { setMounted(true); }, []);

  const active = directors.find((d) => d.id === activeId) ?? null;

  const close = useCallback(() => {
    setActiveId(null);
    setTimeout(() => openerRef.current?.focus(), 30);
  }, []);

  useEffect(() => {
    if (!active) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => closeBtnRef.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key !== "Tab") return;
      const root = dialogRef.current;
      if (!root) return;
      const nodes = root.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [active, close]);

  return (
    <section className={styles.section} aria-labelledby="dir-h">
      <div className={styles.head}>
        <p className="eyebrow-p3">Meet our directors</p>
        <h2 id="dir-h" className={styles.h2}>Three directors, one institute.</h2>
      </div>
      <div className={styles.row}>
        {directors.map((d, idx) => (
          <article key={d.id} className={styles.card} data-tint={idx % 3}>
            <div className={styles.photoWrap} aria-hidden="true">
              {d.photoBase ? (
                <Image
                  src={`/assets/media/${d.photoBase}-600.webp`}
                  alt=""
                  width={600}
                  height={800}
                  sizes="(min-width: 1100px) 360px, 240px"
                  className={styles.photo}
                />
              ) : (
                <span className={styles.initials}>{initials(d.name)}</span>
              )}
            </div>
            <div className={styles.body}>
              <h3 className={styles.name}>{d.name}</h3>
              <p className={styles.role}>{displayRole(d)}</p>
              <p className={styles.teaser}>{d.paragraphs[0]}</p>
              <button
                type="button"
                className={styles.fullBio}
                onClick={(e) => {
                  openerRef.current = e.currentTarget;
                  setActiveId(d.id);
                }}
                aria-haspopup="dialog"
                aria-expanded={active?.id === d.id}
              >
                Full bio <span aria-hidden="true">→</span>
              </button>
            </div>
          </article>
        ))}
      </div>
      {mounted && active && createPortal(
        <div
          className={styles.root}
          role="dialog"
          aria-modal="true"
          aria-labelledby="director-dialog-h"
        >
          <button
            type="button"
            aria-label="Close"
            className={styles.scrim}
            onClick={close}
            tabIndex={-1}
          />
          <div className={styles.dialog} ref={dialogRef}>
            <div className={styles.dialogHead}>
              <div>
                <h3 id="director-dialog-h" className={styles.dialogName}>{active.name}</h3>
                <p className={styles.dialogRole}>{displayRole(active)}</p>
              </div>
              <button
                type="button"
                ref={closeBtnRef}
                aria-label="Close"
                className={styles.closeBtn}
                onClick={close}
              >
                <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
            <div className={styles.dialogBody}>
              {active.paragraphs.slice(1).map((p, i) => (
                <p key={i} className={styles.dialogPara}>{p}</p>
              ))}
            </div>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}
