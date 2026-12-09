"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { whatsappEnabled, whatsappHref } from "@/lib/whatsapp";
import styles from "./BottomBar.module.css";

type Item = {
  key: "home" | "programmes" | "schedule" | "chat";
  label: string;
  href: string;
  external?: boolean;
  tone?: "chat";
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
function ChatIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.53.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.38-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35z" />
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.87 9.87 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.13h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.11.82.83-3.04-.2-.31a8.18 8.18 0 0 1-1.25-4.36c0-4.54 3.7-8.23 8.24-8.23 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.82c0 4.54-3.69 8.23-8.25 8.23z" />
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

// Keyed by Item.key. The "chat" slot's icon is chosen at render time
// instead of looked up here, because it flips between ChatIcon (when
// WhatsApp is live) and MailIcon (when the tab falls back to /contact).
const ICONS = {
  home: HomeIcon,
  programmes: GridIcon,
  schedule: CalIcon,
} as const;

export function BottomBar() {
  const pathname = usePathname() ?? "/";
  // Fourth tab honesty rule: when no HK WhatsApp number is set
  // (Part 4 §A6), the slot still points at /contact but is labelled
  // "Contact" with an envelope icon and the normal item palette —
  // not "Chat" with a green WhatsApp glyph, which promises WhatsApp
  // and delivers a form. When the real number arrives whatsappEnabled()
  // flips to true and the tab flips back to green WhatsApp "Chat"
  // automatically. Matches WhatsAppFloat's own number-missing policy.
  const chatEnabled = whatsappEnabled();
  const fourth: Item = chatEnabled
    ? { key: "chat", label: "Chat", href: whatsappHref(), external: true, tone: "chat" }
    : { key: "chat", label: "Contact", href: "/contact", external: false };
  const items: Item[] = [
    { key: "home", label: "Home", href: "/" },
    { key: "programmes", label: "Programmes", href: "/programmes" },
    { key: "schedule", label: "Schedule", href: "/schedule" },
    fourth,
  ];

  const isActive = (item: Item) => {
    if (item.external) return false;
    if (item.href === "/") return pathname === "/";
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  return (
    <nav aria-label="Primary mobile" className={styles.bar}>
      {items.map((item) => {
        const active = isActive(item);
        // The fourth slot's icon depends on whether WhatsApp is live —
        // ChatIcon when it is, MailIcon when it falls back to /contact.
        const Icon = item.key === "chat"
          ? (chatEnabled ? ChatIcon : MailIcon)
          : ICONS[item.key];
        const className = [
          styles.item,
          active ? styles.itemActive : "",
          item.tone === "chat" ? styles.itemChat : "",
        ].filter(Boolean).join(" ");
        if (item.external) {
          return (
            <a key={item.key} href={item.href} className={className} target="_blank" rel="noopener noreferrer">
              <Icon />
              <span>{item.label}</span>
            </a>
          );
        }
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
