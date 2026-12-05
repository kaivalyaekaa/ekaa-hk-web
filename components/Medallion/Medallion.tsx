import type { ReactNode } from "react";
import styles from "./Medallion.module.css";

type Variant = "gold" | "rose" | "plum";

type Props = {
  /** Icon or roman numeral inside the disc. */
  children: ReactNode;
  /**
   * Pixel size — reference discs range from ~90 to ~180. If omitted the
   * medallion fills its positioned wrapper (width 100%, aspect 1:1); the
   * roadmap and journey canvases use this mode so a wrapper sized in `%`
   * scales the medallion with its container.
   */
  size?: number;
  /** Rim colour family. Gold for the "therapist" path, rose for "heal
     yourself", plum for small secondary medallions (e.g. Born Again). */
  variant?: Variant;
  /** Dashed, slowly-rotating orbit ring just outside the rim. Used on the
     Path Two "heal yourself" medallions in the reference. */
  orbit?: boolean;
  className?: string;
};

// Gold-rimmed disc with a layered inner gradient and an icon in the middle.
// Faithfully ports the stacked spans the reference HTML uses so the conic
// rim, ambient glow and inner ring all read the same.
export function Medallion({
  children,
  size,
  variant = "gold",
  orbit,
  className,
}: Props) {
  const style: React.CSSProperties | undefined = size
    ? { width: size, height: size }
    : undefined;
  return (
    <span
      className={`${styles.wrap} ${styles[variant]} ${className ?? ""}`}
      style={style}
      aria-hidden="true"
    >
      <span className={styles.glow} />
      {orbit && <span className={styles.orbit} />}
      <span className={styles.rim} />
      <span className={styles.face} />
      <span className={styles.innerRing} />
      <span className={styles.icon}>{children}</span>
    </span>
  );
}
