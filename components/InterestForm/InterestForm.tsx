"use client";

import { useEffect, useRef, useState } from "react";
import { whatsappAttrs, whatsappDisplay, whatsappEnabled, whatsappHref, whatsappLabel } from "@/lib/whatsapp";
import { formatHKDate } from "@/lib/dates";
import styles from "./InterestForm.module.css";

export type InterestDropdown = {
  /** Visible label for screen readers; also shown above the field. */
  label: string;
  /** Options; the first option becomes the empty / placeholder entry. */
  options: Array<{ value: string; label: string }>;
};

type Props = {
  /** Used in the heading: "I'm interested in {programmeTitle}". Optional. */
  programmeTitle?: string;
  /** Carried into the API payload as `programme`. Optional. */
  programmeSlug?: string;
  /** URL used as sourcePage; defaults to the current pathname. */
  sourcePage?: string;
  /** First field, when the form is a programme family form (§6). */
  dropdown?: InterestDropdown;
  /** Show an optional message field (Contact uses this). */
  withMessage?: boolean;
  /** Section heading override; defaults to "I'm interested in {programmeTitle}" or a generic line. */
  heading?: string;
  /**
   * For a page that places the form inside its own section and sets the
   * width and spacing itself (Upcoming Programs).
   *   "flush"  no outer padding or max-width
   *   "band"   flush, three fields across on laptop, and below 1100px the
   *            heading is left to the button that opens the form
   */
  variant?: "flush" | "band";
};

type Status = "idle" | "submitting" | "success" | "error";

// Reads session hints from the URL fragment ("#interest-form?s=<id>&d=<date>")
// so a visitor clicking "Enquire" on a specific session row arrives with the
// form's hidden fields pre-filled.
function readSessionHints(): { sessionId?: string; sessionDateStart?: string; programme?: string } {
  if (typeof window === "undefined") return {};
  const hash = window.location.hash || "";
  const idx = hash.indexOf("?");
  if (idx < 0) return {};
  const params = new URLSearchParams(hash.slice(idx + 1));
  return {
    sessionId: params.get("s") || undefined,
    sessionDateStart: params.get("d") || undefined,
    programme: params.get("p") || undefined,
  };
}

export function InterestForm({
  programmeTitle,
  programmeSlug,
  sourcePage,
  dropdown,
  withMessage,
  heading,
  variant,
}: Props) {
  const wrapClass = variant ? `${styles.wrap} ${variant === "band" ? styles.band : styles.flush}` : styles.wrap;
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [waFallback, setWaFallback] = useState<{ href: string; display: string } | null>(null);
  const [sessionId, setSessionId] = useState("");
  const [sessionDate, setSessionDate] = useState("");
  const [dropdownValue, setDropdownValue] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  // Pre-fill from the URL fragment on mount and on hashchange. The dropdown
  // can also be pre-selected from `?p=<slug>` — the Schedule page uses that
  // when an Enquire button points to a specific row.
  useEffect(() => {
    const apply = () => {
      const hints = readSessionHints();
      if (hints.sessionId) setSessionId(hints.sessionId);
      if (hints.sessionDateStart) setSessionDate(hints.sessionDateStart);
      if (hints.programme && dropdown) setDropdownValue(hints.programme);
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, [dropdown]);

  const title = heading ?? (programmeTitle
    ? `I'm interested in ${programmeTitle}`
    : "Tell us what you're interested in");

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("submitting");
    setMessage(null);

    const form = e.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") || "").trim(),
      phone: String(data.get("phone") || "").trim(),
      email: String(data.get("email") || "").trim(),
      city: String(data.get("city") || "").trim(),
      // A dropdown value wins over the fixed programmeSlug prop. The dropdown
      // only appears on family / schedule forms where programmeSlug is unset.
      programme: dropdown ? (dropdownValue || undefined) : programmeSlug,
      sourcePage: sourcePage ?? (typeof window !== "undefined" ? window.location.pathname : "/"),
      sessionId: sessionId || undefined,
      sessionDateStart: sessionDate || undefined,
      // Honeypot — the hidden `website` field is only ever filled by
      // bots. Server silently drops filled submissions.
      website: String(data.get("website") || ""),
    };

    if (!payload.name || !payload.phone || !payload.email || !payload.city) {
      setStatus("error");
      setMessage("Please fill in your name, phone, email and city.");
      return;
    }
    // Bug-hunt B4.2: noValidate disables HTML5 email format checks. */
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
      if (res.ok) {
        setStatus("success");
        return;
      }
      let fallback: { href: string; display: string } | null = null;
      try {
        const body = await res.json();
        if (body && typeof body === "object" && body.whatsapp && typeof body.whatsapp.href === "string" && typeof body.whatsapp.display === "string") {
          fallback = { href: body.whatsapp.href, display: body.whatsapp.display };
        }
      } catch {
        // response wasn't JSON — leave fallback null, client-side detect below
      }
      setStatus("error");
      setMessage(null);
      setWaFallback(fallback);
    } catch {
      setStatus("error");
      setMessage(null);
      setWaFallback(null);
    }
  };

  if (status === "success") {
    return (
      <div className={wrapClass} role="status" aria-live="polite">
        <h2 className={styles.title}>Thank you — we&rsquo;ll be in touch.</h2>
        <p className={styles.success}>
          Our team will follow up with dates and details. For a faster reply, you can also{" "}
          <a href={whatsappHref()} {...whatsappAttrs()} className={styles.waLink}>{whatsappLabel()}</a>.
        </p>
      </div>
    );
  }

  return (
    <form className={wrapClass} ref={formRef} onSubmit={onSubmit} noValidate>
      <h2 className={styles.title}>{title}</h2>

      {/* Bug-hunt B4.7: honeypot. See ContactForm for the full note. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", opacity: 0, fontSize: 16 }}
      />
      {sessionId && (
        <p className={styles.sessionLine}>
          About the session on <strong>{/^\d{4}-\d{2}-\d{2}$/.test(sessionDate) ? formatHKDate(sessionDate) : sessionDate}</strong>.
        </p>
      )}

      <div className={styles.grid}>
        {dropdown && (
          <label className={`${styles.field} ${styles.fieldFull}`}>
            <span className={styles.label}>{dropdown.label}</span>
            <select
              name="programmeChoice"
              className="fld-p3"
              value={dropdownValue}
              onChange={(e) => setDropdownValue(e.target.value)}
              required
            >
              <option value="" disabled>Select…</option>
              {dropdown.options.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </label>
        )}

        <label className={styles.field}>
          <span className={styles.label}>Your name</span>
          <input name="name" type="text" required autoComplete="name" placeholder="Name" className="fld-p3" />
        </label>
        <label className={styles.field}>
          {/* Part 5 §3.5: no "+852" pre-fill. Students outside Hong
             Kong were confused — ask for the number with its country
             code and leave the field empty. */}
          <span className={styles.label}>Phone or WhatsApp (with country code)</span>
          <input name="phone" type="tel" required autoComplete="tel" placeholder="e.g. +852 5555 5555" className="fld-p3" />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>City</span>
          <input name="city" type="text" required autoComplete="address-level2" placeholder="e.g. Hong Kong" className="fld-p3" />
        </label>
        <label className={`${styles.field} ${styles.fieldFull}`}>
          <span className={styles.label}>Email</span>
          <input name="email" type="email" required autoComplete="email" inputMode="email" placeholder="you@example.com" className="fld-p3" />
        </label>

        {withMessage && (
          <label className={`${styles.field} ${styles.fieldFull}`}>
            <span className={styles.label}>Anything you&rsquo;d like to tell us <em className={styles.optional}>(optional)</em></span>
            <textarea name="message" className="fld-p3-area" rows={3} />
          </label>
        )}
      </div>

      {/* hidden fields — visible in the DOM, carried to the API */}
      <input type="hidden" name="programmeSlug" value={programmeSlug ?? ""} />
      <input type="hidden" name="sessionId" value={sessionId} />
      <input type="hidden" name="sessionDateStart" value={sessionDate} />

      <div className={styles.actions}>
        <button type="submit" className={`btn--p3 ${styles.submit}`} disabled={status === "submitting"}>
          {status === "submitting" ? "Sending…" : "Send"}
        </button>
        <p className={styles.fineprint}>
          By sending you agree to be contacted about this programme.{" "}
          <a href="/privacy" className={styles.privacy}>Privacy</a>
          {" · Or "}
          <a
            href={whatsappHref()}
            {...whatsappAttrs()}
            className={styles.waLink}
          >{whatsappLabel()}</a>
        </p>
      </div>
      {status === "error" && (
        <p className={styles.error} role="alert">
          {message ? (
            message
          ) : (() => {
            const fb = waFallback ?? (whatsappEnabled() ? { href: whatsappHref(), display: whatsappDisplay() } : null);
            return fb ? (
              <>
                Couldn&rsquo;t send your enquiry. Please try again, or reach
                us on{" "}
                <a href={fb.href} {...whatsappAttrs()} className={styles.waLink}>
                  WhatsApp — {fb.display}
                </a>
                .
              </>
            ) : (
              "Couldn't send your enquiry. Please try again or contact us another way."
            );
          })()}
        </p>
      )}
    </form>
  );
}
