import Link from "next/link";
import { InterestForm } from "@/components/InterestForm/InterestForm";
import { whatsappAttrs, whatsappDisplay, whatsappEnabled, whatsappHref } from "@/lib/whatsapp";
import styles from "./HomeRegister.module.css";

// Approved 14 Dec 2026.
// Phone/tablet: heading + ONE "Register your interest" button that opens
// the RegisterSheet (step 4; the button carries data-open-register which
// the sheet's provider intercepts) + a WhatsApp fineprint line.
// Laptop (≥1100): centred form card on the cream→gold gradient band —
// name, email, phone, Register button + "Prefer WhatsApp?" line.
// The full InterestForm is shared with the sheet so email validation,
// honeypot and fallback behaviour are consistent across both surfaces.
export function HomeRegister() {
  return (
    <section id="register" className={styles.section} aria-labelledby="register-h">
      <div className={styles.inner}>
        <p className={styles.eyebrow}>Register your interest</p>
        <h2 id="register-h" className={styles.heading}>
          We&rsquo;ll be in touch when the next Hong Kong dates are announced.
        </h2>
        <div className={styles.formCard}>
          <InterestForm
            sourcePage="/#register"
            heading="Tell us a little about yourself"
          />
        </div>
        {/* Phone-only CTA. The data-open-register attribute is what the
           RegisterSheet provider (step 4) listens for; on laptop the sheet
           is not mounted and the href fallback scrolls to the inline form
           above instead. */}
        <Link href="#register" data-open-register className={`btn--p3 ${styles.phoneCta}`}>
          Register your interest
        </Link>
        {whatsappEnabled() && (
          <p className={styles.waLine}>
            Opens a short form · or WhatsApp{" "}
            <a href={whatsappHref()} {...whatsappAttrs()} className={styles.waLink}>
              {whatsappDisplay()}
            </a>
          </p>
        )}
      </div>
    </section>
  );
}
