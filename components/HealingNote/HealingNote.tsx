import styles from "./HealingNote.module.css";

type Props = {
  title: string;
  body: string;
  /** Optional Hong Kong fee / arrangements line. Hidden until supplied. */
  feeLine?: string;
};

// The ekaaindia note on healing sessions between levels (brief §4.4). On
// phone/tablet it reads better inside a tint panel (per hypnotherapy-phone
// mockup); on laptop it centres under a thin gold rule (per hypnotherapy-laptop).
export function HealingNote({ title, body, feeLine }: Props) {
  return (
    <section className={styles.wrap} aria-labelledby="healing-title">
      <span aria-hidden="true" className={styles.rule} />
      <h2 id="healing-title" className={styles.title}>{title}</h2>
      <p className={styles.body}>{body}</p>
      {feeLine && <p className={styles.fee}>{feeLine}</p>}
    </section>
  );
}
