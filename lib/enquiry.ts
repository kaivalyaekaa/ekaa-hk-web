import { promises as fs } from "fs";
import path from "path";
import { siteSettings } from "@/content/siteSettings";
import { programmeFamilies } from "@/content/programmeFamilies";
import { findProgrammeById } from "@/lib/programmes";
import type { Enquiry } from "@/lib/types";

// Enquiries store lives OUTSIDE public/ so the file is never web-served.
// Path is /data/enquiries.ndjson at the repo root; /data/ is in .gitignore
// so visitor PII never reaches version control.
//
// Append-only NDJSON (one JSON object per line) rather than a JSON array —
// concurrent requests can both write without the earlier read-modify-write
// race that silently overwrote submissions.
//
// On a serverless host (Vercel / Netlify) the filesystem is typically
// ephemeral or read-only. In that environment storeEnquiry returns false
// and the route still succeeds as long as mailEnquiry sent. Email is the
// delivery; the file is a backup.
const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "enquiries.ndjson");

export type EnquiryInput = {
  name: string;
  phone: string;
  email: string;
  city: string;            // required — Step 5 (16 Dec)
  programme?: string;      // programme slug
  sourcePage?: string;
  sessionId?: string;      // present iff visitor clicked "Enquire" on a specific row
  sessionDateStart?: string; // ISO date, HKT
};

export type StoredEnquiry = Enquiry & {
  sessionId?: string;
  sessionDateStart?: string;
};

export type ValidationResult = {
  ok: boolean;
  errors?: Record<string, string>;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEnquiry(input: EnquiryInput): ValidationResult {
  const errors: Record<string, string> = {};
  const name = (input.name ?? "").trim();
  const phone = (input.phone ?? "").trim();
  const email = (input.email ?? "").trim();
  const city = (input.city ?? "").trim();

  if (!name || name.length < 2 || name.length > 120) errors.name = "Please enter your name.";
  if (!phone || phone.replace(/\D+/g, "").length < 6) errors.phone = "Please enter a phone number we can reach you on.";
  if (!email || !EMAIL_RE.test(email) || email.length > 200) errors.email = "Please enter a valid email address.";
  // Step 5: required City. Reject empty or over-long values. Short city
  // names ("Pune", "Oslo") are three letters, so the floor is 2.
  if (!city || city.length < 2 || city.length > 120) errors.city = "Please enter the city you're in.";

  // The programme field is either unset, a composite programme id
  // ("family/slug", e.g. "hypnotherapy/level-1"), a workshop composite
  // ("workshops/<slug>" — not a Programme row, resolved by the schedule
  // form), or a bare family slug ("hypnotherapy" from the schedule's
  // family dropdown). Reject anything else.
  if (input.programme) {
    const id = input.programme.trim();
    const looksLikeCompositeId = id.includes("/");
    const resolved = looksLikeCompositeId ? findProgrammeById(id) : null;
    const isFamily = programmeFamilies.some((f) => f.slug === id && f.published);
    const isWorkshopId = id.startsWith("workshops/");
    if (!resolved && !isFamily && !isWorkshopId) {
      errors.programme = "Unknown programme.";
    }
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true };
}

export function buildEnquiry(input: EnquiryInput): StoredEnquiry {
  return {
    name: input.name.trim(),
    phone: input.phone.trim(),
    email: input.email.trim(),
    city: input.city.trim(),
    programme: input.programme,
    sourcePage: input.sourcePage ?? "/",
    createdAt: new Date().toISOString(),
    status: "new",
    sessionId: input.sessionId,
    sessionDateStart: input.sessionDateStart,
  };
}

/** Append the row as one NDJSON line. Returns true on write, false if the
    filesystem rejected the write (read-only serverless host, permission
    error, etc). Never throws out to the route. The row is logged on
    failure so it is still recoverable from server logs. */
export async function storeEnquiry(row: StoredEnquiry): Promise<boolean> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.appendFile(STORE_PATH, JSON.stringify(row) + "\n", "utf-8");
    return true;
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("[enquiry] file store failed:", err);
    return false;
  }
}

/** Send the enquiry email. Returns true only when transporter.sendMail
    resolved. Returns false (and logs) when MAIL_HOST is unset, when the
    SMTP send threw, or when the dynamic nodemailer import failed. Never
    throws out to the route. */
export async function mailEnquiry(row: StoredEnquiry): Promise<boolean> {
  // Step 5: subject is "<Programme or Enquiry> — <City> — <Name>" so
  // the mailbox can be sorted on either axis. Body lists City on its
  // own line.
  const programmeLabel = row.programme ?? "Enquiry";
  const subject = `${programmeLabel} — ${row.city} — ${row.name}`;
  const lines = [
    `Name: ${row.name}`,
    `Phone: ${row.phone}`,
    `Email: ${row.email}`,
    `City: ${row.city}`,
    `Programme: ${row.programme ?? "(none)"}`,
    `Source page: ${row.sourcePage}`,
    row.sessionId ? `Session: ${row.sessionId}` : null,
    row.sessionDateStart ? `Session date: ${row.sessionDateStart}` : null,
    `Received: ${row.createdAt}`,
  ].filter(Boolean).join("\n");

  const host = process.env.MAIL_HOST;
  if (!host) {
    // eslint-disable-next-line no-console
    console.warn(
      `[enquiry] MAIL_HOST unset — no email will be sent. Row:\n${lines}`
    );
    return false;
  }

  try {
    // Imported lazily so the dep is only loaded when SMTP is configured.
    const nodemailer = (await import("nodemailer")).default;
    const transporter = nodemailer.createTransport({
      host,
      port: Number(process.env.MAIL_PORT ?? 587),
      secure: process.env.MAIL_SECURE === "true",
      auth: process.env.MAIL_USER && process.env.MAIL_PASS
        ? { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS }
        : undefined,
    });
    await transporter.sendMail({
      from: process.env.MAIL_FROM ?? `EKAA Hong Kong <${siteSettings.email}>`,
      to: siteSettings.email,
      replyTo: row.email,
      subject,
      text: lines,
    });
    return true;
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("[enquiry] SMTP send failed:", err);
    return false;
  }
}

// Startup sanity check — run on first import. If MAIL_HOST is set but the
// auth pair is empty, the first submission will fail AUTH silently and
// nobody will notice until a visitor's enquiry goes unanswered. EKAA has
// been bitten by this exact failure mode before (SMTP_USER typo'd as
// tec@ekaa.global instead of tech@, outgoing mail failed for days).
if (process.env.MAIL_HOST && (!process.env.MAIL_USER || !process.env.MAIL_PASS)) {
  // eslint-disable-next-line no-console
  console.warn(
    "[enquiry] MAIL_HOST is set but MAIL_USER or MAIL_PASS is empty — " +
    "SMTP authentication will fail. Set both in your environment " +
    "(see .env.example at the repo root)."
  );
}
