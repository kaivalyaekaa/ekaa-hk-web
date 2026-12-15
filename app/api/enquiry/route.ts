import { NextResponse } from "next/server";
import { buildEnquiry, mailEnquiry, storeEnquiry, validateEnquiry } from "@/lib/enquiry";
import { whatsappDisplay, whatsappEnabled, whatsappHref } from "@/lib/whatsapp";

export const runtime = "nodejs";

// Delivery priority is email first, backup file second — the inverse of
// the earlier route. Email is the thing EKAA actually watches; the file
// is a safety net for local runs and the rare case where mail bounces.
// Either succeeding is enough to tell the visitor we have their note.
// If BOTH fail the response is 500 and the row is logged loudly so the
// enquiry is recoverable from server logs. Never 200 when both failed.

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ ok: false, error: "Invalid payload." }, { status: 400 });
  }

  const b = body as Record<string, unknown>;

  // Bug-hunt B4.7: honeypot. The form carries a hidden `website` field
  // CSS-hidden off-screen; only a bot script fills it. If filled,
  // silently 200 — the bot thinks it succeeded and moves on, nothing
  // is mailed or stored. No visible noise to a real user (the real
  // form never submits a `website` value).
  if (typeof b.website === "string" && b.website.trim() !== "") {
    return NextResponse.json({ ok: true, mailed: false, stored: false });
  }

  const input = {
    name: typeof b.name === "string" ? b.name : "",
    phone: typeof b.phone === "string" ? b.phone : "",
    email: typeof b.email === "string" ? b.email : "",
    city: typeof b.city === "string" ? b.city : "",
    programme: typeof b.programme === "string" && b.programme ? b.programme : undefined,
    sourcePage: typeof b.sourcePage === "string" ? b.sourcePage : undefined,
    sessionId: typeof b.sessionId === "string" && b.sessionId ? b.sessionId : undefined,
    sessionDateStart: typeof b.sessionDateStart === "string" && b.sessionDateStart ? b.sessionDateStart : undefined,
  };

  const validation = validateEnquiry(input);
  if (!validation.ok) {
    return NextResponse.json({ ok: false, errors: validation.errors }, { status: 400 });
  }

  const row = buildEnquiry(input);
  // Run both in parallel via allSettled, not all: a rejected promise
  // (unexpected throw from a bad import, sync error before the helper's
  // try block, anything we didn't anticipate) would otherwise bypass the
  // "both failed" branch below — no 500, no logged row, no WhatsApp
  // fallback. allSettled treats a rejection as "did not deliver"; the
  // helper is already supposed to return false in that case, this is
  // belt-and-braces.
  const results = await Promise.allSettled([mailEnquiry(row), storeEnquiry(row)]);
  const settled = (i: number): boolean =>
    results[i].status === "fulfilled" && (results[i] as PromiseFulfilledResult<boolean>).value === true;
  const mailed = settled(0);
  const stored = settled(1);

  // Log any rejection — the helpers shouldn't throw, so a rejection here
  // is a real code bug worth seeing in the logs on its own line.
  for (const [idx, label] of [[0, "mail"], [1, "store"]] as const) {
    if (results[idx].status === "rejected") {
      // eslint-disable-next-line no-console
      console.error(`[enquiry] ${label} promise rejected (expected boolean):`, (results[idx] as PromiseRejectedResult).reason);
    }
  }

  if (!mailed && !stored) {
    // eslint-disable-next-line no-console
    console.error(
      "[enquiry] BOTH mail and file store failed — enquiry lost unless " +
      "recovered from these logs:\n" +
      JSON.stringify(row)
    );
    const fallback = whatsappEnabled()
      ? { href: whatsappHref(), display: whatsappDisplay() }
      : null;
    return NextResponse.json(
      {
        ok: false,
        error: "Couldn't deliver your enquiry. Please try again, or reach us on WhatsApp.",
        whatsapp: fallback,
      },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, mailed, stored });
}
