import { promises as fs } from "fs";
import path from "path";
import { siteSettings } from "@/content/siteSettings";
import { programmeFamilies } from "@/content/programmeFamilies";
import { findProgrammeById } from "@/lib/programmes";
import type { Enquiry } from "@/lib/types";

// Enquiries store lives OUTSIDE public/ so the file is never web-served.
// Path is /data/enquiries.json at the repo root; /data/ is in .gitignore so
// visitor PII never reaches version control.
const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "enquiries.json");

export type EnquiryInput = {
  name: string;
  phone: string;
  email: string;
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

  if (!name || name.length < 2 || name.length > 120) errors.name = "Please enter your name.";
  if (!phone || phone.replace(/\D+/g, "").length < 6) errors.phone = "Please enter a phone number we can reach you on.";
  if (!email || !EMAIL_RE.test(email) || email.length > 200) errors.email = "Please enter a valid email address.";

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

export async function storeEnquiry(input: EnquiryInput): Promise<StoredEnquiry> {
  const row: StoredEnquiry = {
    name: input.name.trim(),
    phone: input.phone.trim(),
    email: input.email.trim(),
    programme: input.programme,
    sourcePage: input.sourcePage ?? "/",
    createdAt: new Date().toISOString(),
    status: "new",
    sessionId: input.sessionId,
    sessionDateStart: input.sessionDateStart,
  };

  await fs.mkdir(DATA_DIR, { recursive: true });
  let list: StoredEnquiry[] = [];
  try {
    const raw = await fs.readFile(STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) list = parsed;
  } catch {
    // first write — file doesn't exist yet
  }
  list.push(row);
  await fs.writeFile(STORE_PATH, JSON.stringify(list, null, 2) + "\n", "utf-8");
  return row;
}

// Fire-and-forget email delivery. When MAIL_HOST is set we try to send via
// nodemailer; otherwise we log a "would-mail" line so local runs stay quiet
// but visible. Mail errors never block storage or the user's success state.
export async function mailEnquiry(row: StoredEnquiry): Promise<void> {
  const subject = row.programme
    ? `New enquiry — ${row.programme}`
    : "New enquiry — EKAA Hong Kong";
  const lines = [
    `Name: ${row.name}`,
    `Phone: ${row.phone}`,
    `Email: ${row.email}`,
    `Programme: ${row.programme ?? "(none)"}`,
    `Source page: ${row.sourcePage}`,
    row.sessionId ? `Session: ${row.sessionId}` : null,
    row.sessionDateStart ? `Session date: ${row.sessionDateStart}` : null,
    `Received: ${row.createdAt}`,
  ].filter(Boolean).join("\n");

  const host = process.env.MAIL_HOST;
  if (!host) {
    // eslint-disable-next-line no-console
    console.log(
      `[enquiry] stored; would-mail "${subject}" to ${siteSettings.email}\n${lines}\n` +
      `[enquiry] set MAIL_HOST / MAIL_PORT / MAIL_USER / MAIL_PASS / MAIL_FROM to enable real SMTP sending.`
    );
    return;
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
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("[enquiry] SMTP send failed; row already stored:", err);
  }
}
