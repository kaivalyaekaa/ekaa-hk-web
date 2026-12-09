import { siteSettings } from "@/content/siteSettings";

// A WhatsApp number lives in content/siteSettings.ts as digits only
// (country code + subscriber, no spaces, no +). When empty, every link
// falls back to /contact and every label reads "Enquire" instead — the
// honest empty-slot behaviour.
//
// When a number is set, UI call sites show the FORMATTED number adjacent
// to the label so a visitor sees the country code before tapping. For
// the Hong Kong site that is especially important because the configured
// number is +91: EKAA is extending to Hong Kong but is not operating
// there yet. `whatsappDisplay()` returns the user-facing form; everywhere
// prose currently says "WhatsApp us", `whatsappLabel()` now returns
// "WhatsApp us on +91 98334 02655" so the number comes along.

function digits(): string {
  return (siteSettings.whatsappNumber ?? "").replace(/\D/g, "");
}

export function whatsappEnabled(): boolean {
  return digits().length > 0;
}

/** Href for a WhatsApp CTA — real wa.me URL when configured, else /contact. */
export function whatsappHref(): string {
  const n = digits();
  return n ? `https://wa.me/${n}` : "/contact";
}

/** User-facing formatted number, empty string when WhatsApp is disabled.
    Splits the subscriber part with a middle space so it reads at a glance. */
export function whatsappDisplay(): string {
  const n = digits();
  if (!n) return "";
  if (n.startsWith("91") && n.length === 12) {
    const rest = n.slice(2);
    return `+91 ${rest.slice(0, 5)} ${rest.slice(5)}`;
  }
  if (n.startsWith("852") && n.length === 11) {
    const rest = n.slice(3);
    return `+852 ${rest.slice(0, 4)} ${rest.slice(4)}`;
  }
  return `+${n}`;
}

/** Inline-prose label for a WhatsApp CTA — "WhatsApp us on +91 98334 02655"
    when enabled, else the fallback. Used wherever currently the label was
    just "WhatsApp us"; the number rides along so the visitor sees the
    country code before the tap. */
export function whatsappLabel(fallback = "Enquire"): string {
  if (!whatsappEnabled()) return fallback;
  const display = whatsappDisplay();
  return display ? `WhatsApp us on ${display}` : "WhatsApp us";
}

/** `target` + `rel` for WhatsApp CTAs — external new tab when enabled, else
    nothing (internal /contact link). */
export function whatsappAttrs(): { target?: "_blank"; rel?: "noopener noreferrer" } {
  return whatsappEnabled()
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};
}
