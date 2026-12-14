import { InterestForm } from "@/components/InterestForm/InterestForm";
import { whatsappAttrs, whatsappDisplay, whatsappEnabled, whatsappHref } from "@/lib/whatsapp";
import styles from "./HomeRegister.module.css";

// Approved 14 Dec 2026. Laptop: centred form card on the cream→gold
// gradient band — name, email, phone, Register button + "Prefer WhatsApp?"
// line. Phone: one line + a single CTA (handled in HomePage markup; this
// section is laptop-only). Uses the existing InterestForm + /api/enquiry
// so email validation, honeypot and fallback behaviour are consistent.
export function HomeRegister() {
  return (
    <section id="register" className={styles.section} aria-labelledby="register-h">
      <div className={styles.inner}>
        <p className={styles.eyebrow}>Register your interest</p>
        <h2 id="register-h" className={styles.heading}>
          We&rsquo;ll be in touch when Hong Kong opens.
        </h2>
        <div className={styles.formCard}>
          <InterestForm
            sourcePage="/#register"
            heading="Tell us a little about yourself"
          />
        </div>
        {whatsappEnabled() && (
          <p className={styles.waLine}>
            Prefer WhatsApp?{" "}
            <a href={whatsappHref()} {...whatsappAttrs()} className={styles.waLink}>
              {whatsappDisplay()}
            </a>
          </p>
        )}
      </div>
    </section>
  );
}
