import Image from "next/image";
import Link from "next/link";
import type { Workshop } from "@/content/workshops";
import styles from "./WorkshopsGrid.module.css";

// Workshops grid — Family Constellation first, then the rest. Per Part 4 §4
// the no-artwork state is a designed typographic tile, NEVER an empty lilac
// square. Tiles with a thumbnail render the photo; tiles without it get a
// deep plum field with a kicker + the name set in Lora.

type Props = { workshops: Workshop[] };

export function WorkshopsGrid({ workshops }: Props) {
  if (workshops.length === 0) return null;

  // Family Constellation ships first; everything else keeps its natural
  // order field. The sort is stable so content order drives ties.
  const sorted = [...workshops].sort((a, b) => {
    if (a.slug === "family-constellation" && b.slug !== "family-constellation") return -1;
    if (b.slug === "family-constellation" && a.slug !== "family-constellation") return 1;
    return a.order - b.order;
  });

  return (
    <section id="grid" className={styles.wrap} aria-labelledby="wksh-grid-h">
      <h2 id="wksh-grid-h" className="sr-only">All workshops</h2>
      <ul className={styles.grid}>
        {sorted.map((w) => (
          <li key={w.slug} className={styles.item}>
            <Link href={`/workshops/${w.slug}`} className={styles.card}>
              {w.thumbnail ? (
                <ImageTile workshop={w} />
              ) : (
                <TypographicTile workshop={w} />
              )}
              <div className={styles.body}>
                <h3 className={styles.name}>{w.name}</h3>
                {w.intro && <p className={styles.intro}>{w.intro}</p>}
                <div className={styles.footerRow}>
                  {w.durationLabel && (
                    <span className={styles.durationChip}>{w.durationLabel}</span>
                  )}
                  <span className={styles.know}>Know more →</span>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ImageTile({ workshop }: { workshop: Workshop }) {
  return (
    <div className={styles.thumb}>
      <Image
        src={`/assets/media/${workshop.thumbnail}-600.jpg`}
        alt=""
        fill
        sizes="(min-width: 1024px) 380px, 100vw"
        className={styles.thumbImg}
      />
    </div>
  );
}

// Typographic tile — the Part 4 §4 replacement for the old blank-lilac
// state. Deep plum field, paper-grain overlay, kicker above, name in
// Lora. Reads as a deliberate design choice, not a missing image.
function TypographicTile({ workshop }: { workshop: Workshop }) {
  const kicker = workshop.format?.toUpperCase() ?? "WORKSHOP";
  return (
    <div className={styles.typeTile}>
      <div aria-hidden="true" className="grain" />
      <span aria-hidden="true" className={styles.typeOrnamentA} />
      <span aria-hidden="true" className={styles.typeOrnamentB} />
      <p className={styles.typeKicker}>{kicker}</p>
      <p className={styles.typeName}>{workshop.name}</p>
    </div>
  );
}
