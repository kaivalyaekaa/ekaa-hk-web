"use client";

import { useEffect, useMemo, useState } from "react";
import { programmes } from "@/content/programmes";
import { workshops } from "@/content/workshops";
import { programmeId } from "@/lib/programmes";
import { whatsappAttrs, whatsappDisplay, whatsappEnabled, whatsappHref, whatsappLabel } from "@/lib/whatsapp";
import styles from "./ContactForm.module.css";

type Status = "idle" | "submitting" | "success" | "error";

type ProgrammeOption = { value: string; label: string };

type Props = {
  programmeTitle?: string;
  programmeSlug?: string;
  sourcePage: string;
  /** Show the optional programme-interest select (Contact + Schedule). */
  showProgrammeSelect?: boolean;
  /** Show the optional free-text message textarea (Contact). */
  showMessage?: boolean;
  /** Require the "I agree to be contacted" checkbox (Contact). */
  requireConsent?: boolean;
  /** Heading override. */
  heading?: string;
};

function readSessionHints(): { sessionId?: string; sessionDateStart?: string } {
  if (typeof window === "undefined") return {};
  const hash = window.location.hash || "";
  const idx = hash.indexOf("?");
  if (idx < 0) return {};
  const params = new URLSearchParams(hash.slice(idx + 1));
  return {
    sessionId: params.get("s") || undefined,
    sessionDateStart: params.get("d") || undefined,
  };
}

export function ContactForm({
  programmeTitle,
  programmeSlug,
  sourcePage,
  showProgrammeSelect = false,
  showMessage = false,
  requireConsent = false,
  heading,
}: Props) {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);
  // Set from the 500 response when the server's WhatsApp fallback is
  // available. Prefer this over a client-side whatsappEnabled() check so
  // the link in the error message matches the number the server actually
  // tried (or will try) to send to.
  const [waFallback, setWaFallback] = useState<{ href: string; display: string } | null>(null);
  const [sessionId, setSessionId] = useState("");
  const [sessionDate, setSessionDate] = useState("");
  const [selectedProgramme, setSelectedProgramme] = useState(programmeSlug ?? "");

  useEffect(() => {
    const apply = () => {
      const h = readSessionHints();
      if (h.sessionId) setSessionId(h.sessionId);
      if (h.sessionDateStart) setSessionDate(h.sessionDateStart);
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  // Programme options: every published programme + every published workshop.
  // Values are composite ids so Hypnotherapy Level 2 and DECODE Level 2 can be
  // told apart by the enquiry handler (Part 4 §A1).
  const options: ProgrammeOption[] = useMemo(() => {
    const prog = programmes
      .filter((p) => p.published)
      .map((p) => ({ value: programmeId(p), label: p.fullName }));
    const wk = workshops
      .filter((w) => w.published)
      .map((w) => ({ value: `workshops/${w.slug}`, label: `${w.name} (workshop)` }));
    return [...prog, ...wk];
  }, []);

  const title = heading ?? (programmeTitle ? `I'm interested in ${programmeTitle}` : "Tell us what interests you");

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
      programme: (String(data.get("programme") || "").trim() || programmeSlug || undefined),
      sourcePage,
      sessionId: sessionId || undefined,
      sessionDateStart: sessionDate || undefined,
      // Honeypot — see hidden `website` field below. Real users leave
      // it empty; bots fill every field.
      website: String(data.get("website") || ""),
    };
    if (!payload.name || !payload.phone || !payload.email || !payload.city) {
      setStatus("error");
      setMessage("Please fill in your name, phone, email and city.");
      return;
    }
    // Bug-hunt B4.2: noValidate on the <form> disables HTML5 email
    // format checks, so "not-an-email" used to POST all the way to the
    // server. Block it client-side. Pattern matches the HTML5 email
    // production rule's practical subset (no spaces, one @, one dot).
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }
    if (requireConsent && !data.get("consent")) {
      setStatus("error");
      setMessage("Please confirm you agree to be contacted about your enquiry.");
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
      // Pull the WhatsApp fallback out of the response if the server
      // supplied one. On network errors (no response at all) we fall
      // through to the catch and render whatever lib/whatsapp knows.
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
      <div className={styles.card} role="status" aria-live="polite">
        <h2 className={styles.title}>Thank you — we&rsquo;ll be in touch.</h2>
        <p className={styles.success}>
          Our team will follow up with dates and details.
          {whatsappEnabled() && (
            <>
              {" "}For a faster reply, you can also{" "}
              <a href={whatsappHref()} {...whatsappAttrs()} className={styles.waLink}>{whatsappLabel()}</a>.
            </>
          )}
        </p>
      </div>
    );
  }

  return (
    <form className={styles.card} onSubmit={onSubmit} noValidate>
      <h2 className={styles.title}>{title}</h2>

      {/* Bug-hunt B4.7: honeypot. CSS-hidden off-screen and marked
          tabIndex=-1 + autoComplete=off so keyboard users and
          password managers skip it. Bots that crawl forms and fill
          every field tag the submission as spam; the server silently
          drops it (see app/api/enquiry/route.ts). */}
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
          About the session on <strong>{sessionDate}</strong>.
        </p>
      )}

      <div className={styles.row}>
        <label className={styles.field}>
          <span className={styles.label}>Name</span>
          <input name="name" type="text" required autoComplete="name" className="fld-p3" />
        </label>
        <label className={styles.field}>
          {/* Shortened from "Phone or WhatsApp (with country code)" — the
             placeholder already shows the country-code format, and the
             two-line label was wrecking row baseline alignment. */}
          <span className={styles.label}>Phone or WhatsApp</span>
          <input name="phone" type="tel" required autoComplete="tel" placeholder="e.g. +852 5555 5555" className="fld-p3" />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>City</span>
          <input name="city" type="text" required autoComplete="address-level2" placeholder="e.g. Hong Kong" className="fld-p3" />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>Email</span>
          <input name="email" type="email" required autoComplete="email" inputMode="email" placeholder="you@example.com" className="fld-p3" />
        </label>
      </div>

      {showProgrammeSelect && (
        <label className={styles.field}>
          <span className={styles.label}>
            Programme <em className={styles.labelOptional}>(optional)</em>
          </span>
          <select
            name="programme"
            className={styles.select}
            value={selectedProgramme}
            onChange={(e) => setSelectedProgramme(e.target.value)}
          >
            <option value="">Choose one…</option>
            {options.map((o) => (<option key={o.value} value={o.value}>{o.label}</option>))}
          </select>
        </label>
      )}

      {showMessage && (
        <label className={styles.field}>
          <span className={styles.label}>
            Message <em className={styles.labelOptional}>(optional)</em>
          </span>
          <textarea
            name="message"
            rows={3}
            className="fld-p3-area"
          />
        </label>
      )}

      {requireConsent && (
        <label className={styles.consent}>
          <input type="checkbox" name="consent" required className={styles.consentBox} />
          <span className={styles.consentText}>
            I agree to be contacted by EKAA Hong Kong about my enquiry.{" "}
            <a href="/privacy" className={styles.privacy}>Privacy</a>
          </span>
        </label>
      )}

      <input type="hidden" name="programmeSlug" value={selectedProgramme} />
      <input type="hidden" name="sessionId" value={sessionId} />
      <input type="hidden" name="sessionDateStart" value={sessionDate} />

      <div className={styles.actions}>
        <button type="submit" className="btn--p3" disabled={status === "submitting"}>
          {status === "submitting" ? "Sending…" : "Send"}
        </button>
        {/* Fineprint renders only when there is no consent checkbox — on
           /contact the checkbox is the consent, and showing both read as
           duplicate text. The " · Or <waLink>" fragment also hides when
           WhatsApp is disabled (empty number), because the fallback link
           points back at /contact and is meaningless on the page it
           sits on. */}
        {!requireConsent && (
          <p className={styles.fineprint}>
            By sending you agree to be contacted about this enquiry.{" "}
            <a href="/privacy" className={styles.privacy}>Privacy</a>
            {whatsappEnabled() && (
              <>
                {" · Or "}
                <a
                  href={whatsappHref()}
                  {...whatsappAttrs()}
                  className={styles.waLink}
                >{whatsappLabel()}</a>
              </>
            )}
          </p>
        )}
      </div>

      {status === "error" && (
        <p className={styles.error} role="alert">
          {message ? (
            message
          ) : (() => {
            // Prefer the server's fallback shape; otherwise fall back to
            // the client-side lib (covers network errors with no response).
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
