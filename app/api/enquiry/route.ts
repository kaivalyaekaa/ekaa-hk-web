import { NextResponse } from "next/server";
import { mailEnquiry, storeEnquiry, validateEnquiry } from "@/lib/enquiry";

export const runtime = "nodejs";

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
  const input = {
    name: typeof b.name === "string" ? b.name : "",
    phone: typeof b.phone === "string" ? b.phone : "",
    email: typeof b.email === "string" ? b.email : "",
    programme: typeof b.programme === "string" && b.programme ? b.programme : undefined,
    sourcePage: typeof b.sourcePage === "string" ? b.sourcePage : undefined,
    sessionId: typeof b.sessionId === "string" && b.sessionId ? b.sessionId : undefined,
    sessionDateStart: typeof b.sessionDateStart === "string" && b.sessionDateStart ? b.sessionDateStart : undefined,
  };

  const validation = validateEnquiry(input);
  if (!validation.ok) {
    return NextResponse.json({ ok: false, errors: validation.errors }, { status: 400 });
  }

  try {
    const row = await storeEnquiry(input);
    // mail runs after storage — mail failure must not undo the submission
    await mailEnquiry(row);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("[enquiry] store failed:", err);
    return NextResponse.json({ ok: false, error: "Could not record the enquiry. Please WhatsApp us instead." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
