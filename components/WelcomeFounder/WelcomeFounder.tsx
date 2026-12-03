import Image from "next/image";
import styles from "./WelcomeFounder.module.css";

type Props = {
  videoUrl?: string;
};

// A word from our founder — the poster image sits inside a 16:9 card with a
// soft shadow. If videoUrl is set the whole card is a link; if not, it renders
// as a non-interactive div (never an empty box), so the image is visible but
// the play disc doesn't suggest a broken click.
export function WelcomeFounder({ videoUrl }: Props) {
  const content = (
    <>
      <Image
        src="/assets/media/yuvraj-kapadia-900.jpg"
        alt=""
        fill
        sizes="(min-width: 1024px) 980px, 100vw"
        className={styles.posterImg}
      />
      <span className={`${styles.play} ${videoUrl ? "" : styles.playDisabled}`} aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M8 5v14l11-7z" />
        </svg>
      </span>
    </>
  );

  return (
    <section className={styles.wrap} aria-labelledby="welcome-title">
      <p className={`eyebrow ${styles.eyebrow}`}>A word from our founder</p>
      <h2 id="welcome-title" className={styles.title}>Welcome to EKAA</h2>

      {videoUrl ? (
        <a
          href={videoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.poster}
          aria-label="Play the welcome message from Yuvraj Kapadia"
        >
          {content}
        </a>
      ) : (
        <div className={styles.poster}>
          {content}
        </div>
      )}

      <p className={styles.caption}>Yuvraj Kapadia, Founder-Director</p>
    </section>
  );
}
