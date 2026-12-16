"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./BottomBar.module.css";

type Item = {
  key: "home" | "programmes" | "schedule" | "contact";
  label: string;
  href: string;
};

function HomeIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10.5 12 3l9 7.5V21H3z" />
      <path d="M9 21v-6h6v6" />
    </svg>
  );
}
function GridIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}
function CalIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}
function MailIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

const ICONS = {
  home: HomeIcon,
  programmes: GridIcon,
  schedule: CalIcon,
  contact: MailIcon,
} as const;

// Phone/tablet bottom nav. Kaivalya's call: the fourth slot is Contact,
// not WhatsApp. WhatsApp is surfaced from /contact itself ("Other ways
// to reach us" shows the formatted +91 number). This replaces the
// earlier "flip to green Chat when the HK number is set" behaviour
// from commit 46bb947 — superseded.
export function BottomBar() {
  const pathname = usePathname() ?? "/";
  const items: Item[] = [
    { key: "home", label: "Home", href: "/" },
    { key: "programmes", label: "Programmes", href: "/programmes" },
    { key: "schedule", label: "Upcoming", href: "/schedule" },
    { key: "contact", label: "Contact us", href: "/contact" },
  ];

  const isActive = (item: Item) => {
    if (item.href === "/") return pathname === "/";
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  return (
    <nav aria-label="Primary mobile" className={styles.bar}>
      {items.map((item) => {
        const active = isActive(item);
        const Icon = ICONS[item.key];
        const className = [
          styles.item,
          active ? styles.itemActive : "",
        ].filter(Boolean).join(" ");
        return (
          <Link
            key={item.key}
            href={item.href}
            className={className}
            aria-current={active ? "page" : undefined}
          >
            <Icon />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
