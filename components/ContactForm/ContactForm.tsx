"use client";

import { useEffect, useMemo, useState } from "react";
import { siteSettings } from "@/content/siteSettings";
import { programmes } from "@/content/programmes";
import { workshops } from "@/content/workshops";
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
  const options: ProgrammeOption[] = useMemo(() => {
    const prog = programmes
      .filter((p) => p.published)
      .map((p) => ({ value: p.slug, label: p.fullName }));
    const wk = workshops
      .filter((w) => w.published)
      .map((w) => ({ value: w.slug, label: `${w.name} (workshop)` }));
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
      programme: (String(data.get("programme") || "").trim() || programmeSlug || undefined),
      sourcePage,
      sessionId: sessionId || undefined,
      sessionDateStart: sessionDate || undefined,
    };
    if (!payload.name || !payload.phone || !payload.email) {
      setStatus("error");
      setMessage("Please fill in your name, phone and email.");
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
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus("success");
    } catch {
      setStatus("error");
      setMessage("Something went wrong. Please WhatsApp us instead.");
    }
  };

  if (status === "success") {
    const wa = `https://wa.me/${siteSettings.whatsappNumber}`;
    return (
      <div className={styles.card} role="status" aria-live="polite">
        <h2 className={styles.title}>Thank you — we&rsquo;ll be in touch.</h2>
        <p className={styles.success}>
          Our team will follow up with dates and details. For a faster reply, you can also{" "}
          <a href={wa} target="_blank" rel="noopener noreferrer" className={styles.waLink}>WhatsApp us</a>.
        </p>
      </div>
    );
  }

  return (
    <form className={styles.card} onSubmit={onSubmit} noValidate>
      <h2 className={styles.title}>{title}</h2>

      {sessionId && (
        <p className={styles.sessionLine}>
          About the session on <strong>{sessionDate}</strong>.
        </p>
      )}

      <div className={styles.row}>
        <label className={styles.field}>
          <span className="sr-only">Your name</span>
          <input name="name" type="text" required autoComplete="name" placeholder="Your name" className={styles.input} />
        </label>
        <label className={styles.field}>
          <span className="sr-only">Phone or WhatsApp number</span>
          <input name="phone" type="tel" required autoComplete="tel" placeholder="Phone / WhatsApp (+852)" className={styles.input} />
        </label>
        <label className={styles.field}>
          <span className="sr-only">Email</span>
          <input name="email" type="email" required autoComplete="email" inputMode="email" placeholder="Email" className={styles.input} />
        </label>
      </div>

      {showProgrammeSelect && (
        <label className={styles.field}>
          <span className={styles.selectLabel}>Which programme are you interested in? (optional)</span>
          <select
            name="programme"
            className={styles.select}
            value={selectedProgramme}
            onChange={(e) => setSelectedProgramme(e.target.value)}
          >
            <option value="">— choose one (optional) —</option>
            {options.map((o) => (<option key={o.value} value={o.value}>{o.label}</option>))}
          </select>
        </label>
      )}

      {showMessage && (
        <label className={styles.field}>
          <span className={styles.selectLabel}>Anything else we should know? (optional)</span>
          <textarea
            name="message"
            rows={3}
            placeholder="A short note helps us reply faster."
            className={styles.textarea}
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
        <button type="submit" className={styles.submit} disabled={status === "submitting"}>
          {status === "submitting" ? "Sending…" : "Send"}
        </button>
        <p className={styles.fineprint}>
          By sending you agree to be contacted about this enquiry.{" "}
          <a href="/privacy" className={styles.privacy}>Privacy</a>
          {" · Or "}
          <a
            href={`https://wa.me/${siteSettings.whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.waLink}
          >WhatsApp us</a>
        </p>
      </div>

      {status === "error" && message && (
        <p className={styles.error} role="alert">{message}</p>
      )}
    </form>
  );
}
