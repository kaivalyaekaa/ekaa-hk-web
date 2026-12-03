"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteSettings } from "@/content/siteSettings";
import styles from "./Header.module.css";

type NavItem = { label: string; href: string; match?: string };

const PRIMARY_NAV: NavItem[] = [
  { label: "Home", href: "/", match: "home" },
  { label: "DECODE", href: "/decode", match: "decode" },
  { label: "Hypnotherapy", href: "/hypnotherapy", match: "hypnotherapy" },
  { label: "TASSO", href: "/tasso", match: "tasso" },
  { label: "Born Again", href: "/born-again", match: "born-again" },
  { label: "Workshop", href: "/workshops", match: "workshops" },
];

const MORE_NAV: NavItem[] = [
  { label: "About EKAA", href: "/about" },
  { label: "Roadmap", href: "/roadmap" },
  { label: "Trainers", href: "/trainers" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

function isActive(pathname: string, item: NavItem): boolean {
  if (item.href === "/") return pathname === "/";
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function Header() {
  const pathname = usePathname() ?? "/";
  const [moreOpen, setMoreOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const closeAll = useCallback(() => {
    setMoreOpen(false);
    setDrawerOpen(false);
  }, []);

  useEffect(() => { closeAll(); }, [pathname, closeAll]);

  useEffect(() => {
    if (!drawerOpen && !moreOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closeAll(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, moreOpen, closeAll]);

  return (
    <header className={styles.header} role="banner">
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
            {PRIMARY_NAV.map((item) => {
              const active = isActive(pathname, item);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={active ? `${styles.deskLink} ${styles.deskLinkActive}` : styles.deskLink}
                    aria-current={active ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li className={styles.moreWrap}>
              <button
                type="button"
                className={styles.deskLink}
                aria-expanded={moreOpen}
                aria-haspopup="true"
                aria-controls="desk-more"
                onClick={() => setMoreOpen((v) => !v)}
              >
                More <span aria-hidden="true">▾</span>
              </button>
              {moreOpen && (
                <ul id="desk-more" className={styles.morePopover} role="menu">
                  {MORE_NAV.map((item) => (
                    <li key={item.href} role="none">
                      <Link href={item.href} className={styles.moreLink} role="menuitem">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          </ul>
        </nav>

        <div className={styles.actions}>
          <Link href="/schedule" className={`${styles.scheduleDesk} ${styles.actionDesk}`}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
            Schedule
          </Link>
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

          {/* Phone/tablet controls */}
          <Link href="/schedule" className={styles.scheduleMobile}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
            Schedule
          </Link>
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
              {[...PRIMARY_NAV, ...MORE_NAV].map((item) => {
                const active = isActive(pathname, item);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={active ? `${styles.drawerLink} ${styles.drawerLinkActive}` : styles.drawerLink}
                      aria-current={active ? "page" : undefined}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      )}
    </header>
  );
}
