"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { whatsappAttrs, whatsappDisplay, whatsappEnabled, whatsappHref } from "@/lib/whatsapp";
import styles from "./RegisterSheet.module.css";

// Approved 14 Dec 2026 bottom sheet — docs/design/register-sheet-phone.html.
// Slides up from the bottom (250ms transform-only), scrim 45% dark, drag
// handle, close button, name/email/phone inputs, a chip picker for the
// programme interest (Hypnotherapy / DECODE / TASSO / Workshops), Send,
// WhatsApp line. Focus is trapped inside; Escape and scrim tap close it;
// body scroll is locked behind it; focus returns to the opening button.
// Reduced-motion skips the slide and fades in.
//
// The form POSTs to /api/enquiry with the same payload shape as
// InterestForm: { name, phone, email, programme, sourcePage, website }.

const CHIPS = [
  { value: "hypnotherapy", label: "Hypnotherapy" },
  { value: "decode",       label: "DECODE" },
  { value: "tasso",        label: "TASSO" },
  { value: "workshops",    label: "Workshops" },
] as const;

type Props = {
  open: boolean;
  onClose: () => void;
  /** Visible URL for the sourcePage field; defaults to location.pathname. */
  sourcePage?: string;
};

type Status = "idle" | "submitting" | "success" | "error";

export function RegisterSheet({ open, onClose, sourcePage }: Props) {
  const [mounted, setMounted] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [programme, setProgramme] = useState<string>("");
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => { setMounted(true); }, []);

  // Body scroll lock + focus trap + Escape to close while the sheet is open.
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Move initial focus into the sheet.
    const t = setTimeout(() => closeBtnRef.current?.focus(), 30);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); return; }
      if (e.key !== "Tab") return;
      const root = sheetRef.current;
      if (!root) return;
      const focusables = root.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  const onSubmit = useCallback(async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("submitting");
    setMessage(null);
    const data = new FormData(e.currentTarget);
    const payload = {
      name: String(data.get("name") || "").trim(),
      email: String(data.get("email") || "").trim(),
      phone: String(data.get("phone") || "").trim(),
      city: String(data.get("city") || "").trim(),
      programme: programme || undefined,
      sourcePage: sourcePage ?? (typeof window !== "undefined" ? window.location.pathname : "/"),
      website: String(data.get("website") || ""),
    };
    if (!payload.name || !payload.phone || !payload.email || !payload.city) {
      setStatus("error");
      setMessage("Please fill in your name, phone, email and city.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) { setStatus("success"); return; }
      setStatus("error");
      setMessage("Couldn't send just now. Please try WhatsApp.");
    } catch {
      setStatus("error");
      setMessage("Couldn't send just now. Please try WhatsApp.");
    }
  }, [programme, sourcePage]);

  if (!mounted || !open) return null;

  return createPortal(
    <div
      className={styles.root}
      role="dialog"
      aria-modal="true"
      aria-labelledby="sheet-title"
    >
      <button
        type="button"
        aria-label="Close"
        className={styles.scrim}
        onClick={onClose}
        tabIndex={-1}
      />
      <section className={styles.sheet} ref={sheetRef}>
        <span aria-hidden="true" className={styles.handle} />
        <div className={styles.header}>
          <h2 id="sheet-title" className={styles.title}>Register your interest</h2>
          <button
            type="button"
            ref={closeBtnRef}
            aria-label="Close"
            className={styles.closeBtn}
            onClick={onClose}
          >
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        {status === "success" ? (
          <p className={styles.success} role="status" aria-live="polite">
            Thank you &mdash; we&rsquo;ll be in touch when the next Hong Kong dates are announced.
          </p>
        ) : (
          <>
            <p className={styles.intro}>
              We&rsquo;ll write to you as soon as the next Hong Kong programme is announced.
            </p>
            <form onSubmit={onSubmit} noValidate className={styles.form}>
              {/* Honeypot — same name/behaviour as InterestForm + ContactForm. */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", opacity: 0, fontSize: 16 }}
              />
              <label className={styles.lb} htmlFor="rs-name">Name</label>
              <input id="rs-name" name="name" type="text" required autoComplete="name" placeholder="Your name" className={styles.in} />
              <label className={styles.lb} htmlFor="rs-email">Email</label>
              <input id="rs-email" name="email" type="email" required autoComplete="email" inputMode="email" placeholder="you@example.com" className={styles.in} />
              <label className={styles.lb} htmlFor="rs-phone">Phone</label>
              <input id="rs-phone" name="phone" type="tel" required autoComplete="tel" placeholder="+852" className={styles.in} />
              <label className={styles.lb} htmlFor="rs-city">City</label>
              <input id="rs-city" name="city" type="text" required autoComplete="address-level2" placeholder="e.g. Hong Kong" className={styles.in} />
              <span className={styles.lb} id="rs-chips-label">I&rsquo;m interested in</span>
              <div role="group" aria-labelledby="rs-chips-label" className={styles.chips}>
                {CHIPS.map((c) => {
                  const active = programme === c.value;
                  return (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setProgramme(active ? "" : c.value)}
                      className={`${styles.chip} ${active ? styles.chipActive : ""}`}
                      aria-pressed={active}
                    >
                      {c.label}
                    </button>
                  );
                })}
              </div>
              {message && status === "error" && (
                <p className={styles.errorLine} role="alert">{message}</p>
              )}
              <button
                type="submit"
                className={`btn--p3 ${styles.sendBtn}`}
                disabled={status === "submitting"}
              >
                {status === "submitting" ? "Sending…" : "Send"}
              </button>
              {whatsappEnabled() && (
                <p className={styles.waLine}>
                  Or WhatsApp us on{" "}
                  <a href={whatsappHref()} {...whatsappAttrs()} className={styles.waLink}>
                    {whatsappDisplay()}
                  </a>
                </p>
              )}
            </form>
          </>
        )}
      </section>
    </div>,
    document.body
  );
}
