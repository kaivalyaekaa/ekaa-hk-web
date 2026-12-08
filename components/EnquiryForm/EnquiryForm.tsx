"use client";

import { useEffect, useRef, useState } from "react";
import { whatsappAttrs, whatsappHref, whatsappLabel } from "@/lib/whatsapp";
import styles from "./EnquiryForm.module.css";

type Props = {
  /** Shown in the heading, e.g. "Level 1". */
  programmeTitle?: string;
  /** Programme slug carried into the API payload. */
  programmeSlug?: string;
  /** URL used as sourcePage; defaults to the current pathname. */
  sourcePage?: string;
};

type Status = "idle" | "submitting" | "success" | "error";

/**
 * Reads session hints from the URL fragment ("#interest-form?s=<id>&d=<date>")
 * so a visitor clicking "Enquire" on a specific session row arrives with the
 * form's hidden fields pre-filled. The primary "I'm Interested" CTA at the top
 * of the detail page carries no query string, so those two fields stay empty.
 */
function readSessionHints(): { sessionId?: string; sessionDateStart?: string } {
  if (typeof window === "undefined") return {};
  const hash = window.location.hash || "";
  const idx = hash.indexOf("?");
  if (idx < 0) return {};
  const params = new URLSearchParams(hash.slice(idx + 1));
  const sessionId = params.get("s") || undefined;
  const sessionDateStart = params.get("d") || undefined;
  return { sessionId, sessionDateStart };
}

export function EnquiryForm({ programmeTitle, programmeSlug, sourcePage }: Props) {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string>("");
  const [sessionDate, setSessionDate] = useState<string>("");
  const formRef = useRef<HTMLFormElement>(null);

  // Pre-fill from the URL fragment on mount and on hashchange — the latter
  // covers in-page navigation when users click an Enquire link that only
  // changes the hash (no full navigation).
  useEffect(() => {
    const apply = () => {
      const { sessionId, sessionDateStart } = readSessionHints();
      if (sessionId) setSessionId(sessionId);
      if (sessionDateStart) setSessionDate(sessionDateStart);
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  const heading = programmeTitle ? `I'm interested in ${programmeTitle}` : "Tell us what interests you";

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
      programme: programmeSlug,
      sourcePage: sourcePage ?? (typeof window !== "undefined" ? window.location.pathname : "/"),
      sessionId: sessionId || undefined,
      sessionDateStart: sessionDate || undefined,
    };

    if (!payload.name || !payload.phone || !payload.email) {
      setStatus("error");
      setMessage("Please fill in your name, phone and email.");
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
      setMessage("Something went wrong. Please try again or contact us another way.");
    }
  };

  if (status === "success") {
    return (
      <div className={styles.card} role="status" aria-live="polite">
        <h2 className={styles.title}>Thank you — we&rsquo;ll be in touch.</h2>
        <p className={styles.success}>
          Our team will follow up with dates and details. For a faster reply, you can also{" "}
          <a href={whatsappHref()} {...whatsappAttrs()} className={styles.waLink}>{whatsappLabel()}</a>.
        </p>
      </div>
    );
  }

  return (
    <form className={styles.card} ref={formRef} onSubmit={onSubmit} noValidate>
      <h2 className={styles.title}>{heading}</h2>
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
          <span className="sr-only">Phone or WhatsApp number (with country code)</span>
          {/* Part 5 §3.5 — no "+852" pre-fill; ask for the number with
             its country code so students outside Hong Kong aren't
             confused. */}
          <input name="phone" type="tel" required autoComplete="tel" placeholder="Phone / WhatsApp (with country code)" className={styles.input} />
        </label>
        <label className={styles.field}>
          <span className="sr-only">Email</span>
          <input name="email" type="email" required autoComplete="email" inputMode="email" placeholder="Email" className={styles.input} />
        </label>
      </div>

      {/* hidden fields — visible in the DOM and carried to the API */}
      <input type="hidden" name="programmeSlug" value={programmeSlug ?? ""} />
      <input type="hidden" name="sessionId" value={sessionId} />
      <input type="hidden" name="sessionDateStart" value={sessionDate} />

      <div className={styles.actions}>
        <button type="submit" className={styles.submit} disabled={status === "submitting"}>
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
      {status === "error" && message && (
        <p className={styles.error} role="alert">{message}</p>
      )}
    </form>
  );
}
