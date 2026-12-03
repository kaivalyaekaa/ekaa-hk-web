import Image from "next/image";
import type { Testimonial } from "@/lib/types";
import styles from "./TestimonialStrip.module.css";

type Props = {
  testimonials: Testimonial[];
  /** Section wrapper class, so callers control outer spacing. */
  className?: string;
};

export function TestimonialStrip({ testimonials, className }: Props) {
  if (testimonials.length === 0) return null;

  return (
    <section className={`${styles.wrap}${className ? ` ${className}` : ""}`} aria-labelledby="what-people-say">
      <header className={styles.head}>
        <h2 id="what-people-say" className={styles.title}>What People Say</h2>
        <p className={styles.sub}>Real stories. Lasting impact.</p>
      </header>

      <div className={styles.grid}>
        {testimonials.map((t) => (
          <article key={t.id} className={styles.card}>
            <a
              href={t.videoUrl ?? "#"}
              target={t.videoUrl ? "_blank" : undefined}
              rel={t.videoUrl ? "noopener noreferrer" : undefined}
              className={styles.poster}
              aria-label={`Watch ${t.name}'s story`}
            >
              {t.poster ? (
                <Image src={t.poster} alt="" fill sizes="(min-width:1024px) 420px, 100vw" className={styles.posterImg} />
              ) : (
                <span className={styles.posterPlaceholder} aria-hidden="true" />
              )}
              <span className={styles.chip}>{t.programme}</span>
              <span className={styles.play} aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
              </span>
            </a>
            <div className={styles.meta}>
              <span className={styles.name}>{t.name}</span>
              <span className={styles.level}>{t.level}</span>
              <span className={styles.watch}>WATCH FULL STORY ›</span>
            </div>
          </article>
        ))}
      </div>

      <p className={styles.swipe} aria-hidden="true">Swipe for more stories →</p>
    </section>
  );
}
