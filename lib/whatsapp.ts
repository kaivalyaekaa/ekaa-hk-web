import { siteSettings } from "@/content/siteSettings";

// Per Part 4 §A6, EKAA has not supplied the Hong Kong WhatsApp number. Until
// they do, every WhatsApp link falls back to /contact and every WhatsApp
// label reads "Enquire" rather than "WhatsApp us". When the real number
// arrives it is a one-line change in content/siteSettings.ts.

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

/** Label for a WhatsApp CTA — "WhatsApp us" when enabled, else the fallback. */
export function whatsappLabel(fallback = "Enquire"): string {
  return whatsappEnabled() ? "WhatsApp us" : fallback;
}

/** `target` + `rel` for WhatsApp CTAs — external new tab when enabled, else
    nothing (internal /contact link). */
export function whatsappAttrs(): { target?: "_blank"; rel?: "noopener noreferrer" } {
  return whatsappEnabled()
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};
}
