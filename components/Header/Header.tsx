"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteSettings } from "@/content/siteSettings";
import styles from "./Header.module.css";

// Which siteSettings.pages keys end up in the overflow "More" menu. Programme
// families don't live here (they're inside the Programmes panel); Upcoming
// Programs and Workshops are their own top-level items. Privacy and Terms
// stay in the footer. Published flags are respected by the renderer.
// "roadmap" dropped on 16 Dec — it pointed at /programmes which already
// sits as the top-level "Programmes" item, so the More entry was a
// duplicate. "certificationPath" stays in the ordering but is unpublished
// and buildMore filters it out.
const MORE_ORDER = ["certificationPath", "contact", "trainers", "therapists", "franchisees", "blog", "books"] as const;

// Programmes panel: two columns of per-programme entries, each with a short
// subtitle. The entries point at existing routes; a subtitle that references
// counts of levels or days comes from the family metadata, not the brief.
const THERAPIST_ENTRIES = [
  { key: "hypnotherapy", title: "Integrated Clinical Hypnotherapy", sub: "Levels 1–5 · 26 days" },
  { key: "born-again",   title: "Born Again",                        sub: "Inner child healing · 7 days" },
  { key: "tasso",        title: "TASSO",                             sub: "Modules 1–6 · 30 days" },
] as const;

const HEAL_ENTRIES = [
  { key: "decode",     title: "DECODE",                     sub: "Levels 1–4 · 7 days" },
  // DECODE awareness sessions live on the DECODE landing; link via a hash so
  // the page scrolls there once Stage 5 adds that section.
  { key: "decode",     title: "DECODE awareness sessions",  sub: "Free · 2 hours", hash: "#awareness-sessions" },
  { key: "workshops",  title: "Workshops & retreats",       sub: "Family Constellation, Hidden Colors and more" },
] as const;

type PanelItem = { title: string; sub: string; href: string };

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function buildPanel(entries: readonly { key: string; title: string; sub: string; hash?: string }[]): PanelItem[] {
  return entries
    .map((e) => {
      const p = siteSettings.pages[e.key];
      if (!p || !p.published) return null;
      return { title: e.title, sub: e.sub, href: `${p.href}${e.hash ?? ""}` };
    })
    .filter((x): x is PanelItem => x !== null);
}

function buildMore(): PanelItem[] {
  return MORE_ORDER
    .map((key) => {
      const p = siteSettings.pages[key];
      return p && p.published ? { title: p.label, sub: "", href: p.href } : null;
    })
    .filter((x): x is PanelItem => x !== null);
}

export function Header() {
  const pathname = usePathname() ?? "/";
  const [progOpen, setProgOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const closeAll = useCallback(() => {
    setProgOpen(false);
    setMoreOpen(false);
    setDrawerOpen(false);
  }, []);

  useEffect(() => { closeAll(); }, [pathname, closeAll]);

  const anyOpen = progOpen || moreOpen || drawerOpen;
  useEffect(() => {
    if (!anyOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeAll(); };
    const onClick = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (rootRef.current && !rootRef.current.contains(target)) closeAll();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("click", onClick);
    };
  }, [anyOpen, closeAll]);

  // Bug-hunt B1.2: lock body scroll while the phone drawer is open so
  // touch scrolling can't bleed through the drawer onto the page
  // beneath. Toggles `overflow: hidden` on the <body>; restores the
  // prior value on close. Only wired up for the drawer — the laptop
  // hover panels are short overlays that don't need a scroll lock.
  useEffect(() => {
    if (!drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [drawerOpen]);

  const rootRef = useRef<HTMLDivElement>(null);

  // Bug-hunt B2.1: menus were click-only. The brief wants hover AND
  // keyboard focus to open them too. onPointerEnter/Leave covers
  // mouse + pen; onFocusCapture covers keyboard Tab. A short close
  // delay on leave lets the pointer move from button to panel
  // without the panel vanishing under it.
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openProg = () => { setMoreOpen(false); setProgOpen(true); if (leaveTimer.current) { clearTimeout(leaveTimer.current); leaveTimer.current = null; } };
  const openMore = () => { setProgOpen(false); setMoreOpen(true); if (leaveTimer.current) { clearTimeout(leaveTimer.current); leaveTimer.current = null; } };
  const scheduleClose = () => {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    leaveTimer.current = setTimeout(() => { setProgOpen(false); setMoreOpen(false); }, 160);
  };

  const therapist = buildPanel(THERAPIST_ENTRIES);
  const heal = buildPanel(HEAL_ENTRIES);
  const more = buildMore();
  const schedule = siteSettings.pages.schedule;
  const programmes = siteSettings.pages.programmes;
  const workshops = siteSettings.pages.workshops;
  const about = siteSettings.pages.about;
  const panelHasAny = therapist.length + heal.length > 0;

  const progPanelActive = pathname === "/programmes"
    || pathname.startsWith("/hypnotherapy")
    || pathname.startsWith("/decode")
    || pathname.startsWith("/tasso")
    || pathname.startsWith("/born-again");

  return (
    <header className={styles.header} role="banner" ref={rootRef}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand} aria-label="EKAA Hong Kong — home">
          <Image
            src="/assets/media/logo.png"
            alt="EKAA Hong Kong"
            width={248}
            height={62}
            priority
            className={styles.logo}
          />
        </Link>

        <nav className={styles.deskNav} aria-label="Primary">
          <ul className={styles.deskList}>
            <li>
              <Link
                href="/"
                className={isActive(pathname, "/") ? `${styles.deskLink} ${styles.deskLinkActive}` : styles.deskLink}
                aria-current={isActive(pathname, "/") ? "page" : undefined}
              >
                Home
              </Link>
            </li>

            {panelHasAny && (
              <li
                className={styles.menuWrap}
                onPointerEnter={openProg}
                onPointerLeave={scheduleClose}
                onFocusCapture={openProg}
                onBlurCapture={scheduleClose}
              >
                <button
                  type="button"
                  className={progPanelActive ? `${styles.deskLink} ${styles.deskLinkActive}` : styles.deskLink}
                  aria-expanded={progOpen}
                  aria-haspopup="true"
                  aria-controls="desk-programmes"
                  onClick={() => { setMoreOpen(false); setProgOpen((v) => !v); }}
                >
                  Programmes <span aria-hidden="true" className={styles.chev}>▾</span>
                </button>
                {progOpen && (
                  <div id="desk-programmes" className={styles.panel} role="menu">
                    <div className={styles.panelCol}>
                      <p className={styles.panelEyebrow}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M22 10 12 5 2 10l10 5 10-5z" />
                          <path d="M6 12v5c3 2 9 2 12 0v-5" />
                        </svg>
                        Become a therapist
                      </p>
                      <ul className={styles.panelList}>
                        {therapist.map((item) => (
                          <li key={item.href}>
                            <Link href={item.href} className={styles.panelItem} role="menuitem">
                              <span className={styles.panelItemTitle}>{item.title}</span>
                              {item.sub && <span className={styles.panelItemSub}>{item.sub}</span>}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className={`${styles.panelCol} ${styles.panelColDivided}`}>
                      <p className={`${styles.panelEyebrow} ${styles.panelEyebrowHeal}`}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M12 21s-7-4.4-9.3-9A5.2 5.2 0 0 1 12 6.6 5.2 5.2 0 0 1 21.3 12C19 16.6 12 21 12 21z" />
                        </svg>
                        Heal yourself
                      </p>
                      <ul className={styles.panelList}>
                        {heal.map((item) => (
                          <li key={item.href}>
                            <Link href={item.href} className={styles.panelItem} role="menuitem">
                              <span className={styles.panelItemTitle}>{item.title}</span>
                              {item.sub && <span className={styles.panelItemSub}>{item.sub}</span>}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                    {programmes?.published && (
                      <Link href={programmes.href} className={styles.panelCta} role="menuitem">
                        <span aria-hidden="true" className={styles.panelCtaRing1} />
                        <span aria-hidden="true" className={styles.panelCtaRing2} />
                        <span className={styles.panelCtaEyebrow}>Not sure?</span>
                        <span className={styles.panelCtaTitle}>See both paths side by side</span>
                        <span className={styles.panelCtaMore}>All programmes →</span>
                      </Link>
                    )}
                  </div>
                )}
              </li>
            )}

            {workshops?.published && (
              <li>
                <Link
                  href={workshops.href}
                  className={isActive(pathname, workshops.href) ? `${styles.deskLink} ${styles.deskLinkActive}` : styles.deskLink}
                  aria-current={isActive(pathname, workshops.href) ? "page" : undefined}
                >
                  Workshops
                </Link>
              </li>
            )}

            {about?.published && (
              <li>
                <Link
                  href={about.href}
                  className={isActive(pathname, about.href) ? `${styles.deskLink} ${styles.deskLinkActive}` : styles.deskLink}
                  aria-current={isActive(pathname, about.href) ? "page" : undefined}
                >
                  About
                </Link>
              </li>
            )}

            {more.length > 0 && (
              <li
                className={styles.menuWrap}
                onPointerEnter={openMore}
                onPointerLeave={scheduleClose}
                onFocusCapture={openMore}
                onBlurCapture={scheduleClose}
              >
                <button
                  type="button"
                  className={styles.deskLink}
                  aria-expanded={moreOpen}
                  aria-haspopup="true"
                  aria-controls="desk-more"
                  onClick={() => { setProgOpen(false); setMoreOpen((v) => !v); }}
                >
                  More <span aria-hidden="true" className={styles.chev}>▾</span>
                </button>
                {moreOpen && (
                  <ul id="desk-more" className={styles.morePopover} role="menu">
                    {more.map((item) => (
                      <li key={item.href} role="none">
                        <Link href={item.href} className={styles.moreLink} role="menuitem">{item.title}</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            )}
          </ul>
        </nav>

        <div className={styles.actions}>
          {schedule?.published && (
            <Link href={schedule.href} className={`${styles.scheduleDesk} ${styles.actionDesk}`}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
              Upcoming Programs
            </Link>
          )}
          <a
            href={siteSettings.studentPortalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${styles.loginDesk} ${styles.actionDesk}`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m10 17 5-5-5-5" />
              <path d="M15 12H3" />
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
            </svg>
            Login
          </a>

          {schedule?.published && (
            <Link href={schedule.href} className={styles.scheduleMobile}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
              {/* Below 420 CSS-px the pill reads "Upcoming" (CSS hides the
                 " Programs" span) so the header stays balanced on narrow
                 phones. ≥420 keeps the full label. */}
              Upcoming<span className={styles.scheduleMobileSuffix}> Programs</span>
            </Link>
          )}
          <a
            href={siteSettings.studentPortalUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Student portal login"
            className={styles.loginIcon}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m10 17 5-5-5-5" />
              <path d="M15 12H3" />
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
            </svg>
          </a>
          <button
            type="button"
            className={styles.hamburger}
            aria-label={drawerOpen ? "Close menu" : "Open menu"}
            aria-expanded={drawerOpen}
            aria-controls="mobile-drawer"
            onClick={() => setDrawerOpen((v) => !v)}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              {drawerOpen ? (
                <path d="M6 6l12 12M6 18L18 6" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {drawerOpen && (
        <div id="mobile-drawer" className={styles.drawer}>
          <nav aria-label="Primary mobile" className={styles.drawerNav}>
            <ul>
              <li>
                <Link href="/" className={isActive(pathname, "/") ? `${styles.drawerLink} ${styles.drawerLinkActive}` : styles.drawerLink}>Home</Link>
              </li>
              {panelHasAny && programmes?.published && (
                <li>
                  <Link
                    href={programmes.href}
                    className={progPanelActive ? `${styles.drawerLink} ${styles.drawerLinkActive}` : styles.drawerLink}
                  >
                    Programmes
                  </Link>
                </li>
              )}
              {panelHasAny && (
                <li>
                  <ul className={styles.drawerSub}>
                    {therapist.map((item) => (
                      <li key={`t-${item.href}`}>
                        <Link href={item.href} className={styles.drawerSubLink}>{item.title}</Link>
                      </li>
                    ))}
                    {heal.map((item) => (
                      <li key={`h-${item.href}`}>
                        <Link href={item.href} className={styles.drawerSubLink}>{item.title}</Link>
                      </li>
                    ))}
                  </ul>
                </li>
              )}
              {workshops?.published && (
                <li>
                  <Link
                    href={workshops.href}
                    className={isActive(pathname, workshops.href) ? `${styles.drawerLink} ${styles.drawerLinkActive}` : styles.drawerLink}
                  >
                    Workshops
                  </Link>
                </li>
              )}
              {about?.published && (
                <li>
                  <Link
                    href={about.href}
                    className={isActive(pathname, about.href) ? `${styles.drawerLink} ${styles.drawerLinkActive}` : styles.drawerLink}
                  >
                    About
                  </Link>
                </li>
              )}
              {more.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={isActive(pathname, item.href) ? `${styles.drawerLink} ${styles.drawerLinkActive}` : styles.drawerLink}
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}
    </header>
  );
}
