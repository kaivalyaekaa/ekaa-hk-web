import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { LongTextBanner } from "@/components/LongTextBanner/LongTextBanner";
import { EmptyPageNotice } from "@/components/EmptyPageNotice/EmptyPageNotice";
import { trainers } from "@/content/trainers";
import type { Trainer } from "@/lib/types";
import styles from "./page.module.css";

// Three branches:
//   0        -> LongTextBanner + EmptyPageNotice (page hides from nav when
//               siteSettings.pages.trainers.published is false).
//   1        -> feature layout — portrait + name + role + levels chips +
//               link to /about for the biography + CTA to /contact.
//               A single card in a grid reads as a broken list; the
//               feature layout is deliberate.
//   2+       -> directory grid, defensive. Kicks in when a second trainer
//               is added without any further code change.

export const metadata: Metadata = {
  title: "Trainers — EKAA Hong Kong",
  description: "EKAA-certified trainers teaching in Hong Kong.",
  alternates: { canonical: "/trainers" },
};

export default function TrainersPage() {
  const hk = trainers.filter((t) => t.teachesInHK);
  return (
    <>
      <Header />
      <main id="main">
        <LongTextBanner
          eyebrow="Directory"
          title="Trainers"
          lead="EKAA-certified trainers teaching in Hong Kong."
          breadcrumb={[{ label: "Home", href: "/" }, { label: "Trainers" }]}
        />

        {hk.length === 0 && (
          <EmptyPageNotice
            message="Our Hong Kong trainers directory is being prepared. Reach out and we'll connect you with a trainer who matches your level and goals."
          />
        )}

        {hk.length === 1 && <TrainerFeature trainer={hk[0]} />}

        {hk.length >= 2 && (
          <ul className={styles.grid} aria-label="Trainers">
            {hk.map((t) => (
              <li key={t.id}>
                <div className={styles.card}>
                  {t.photo && (
                    <div className={styles.cardPortrait}>
                      <Image
                        src={`/assets/media/${t.photo}-900.jpg`}
                        alt=""
                        fill
                        sizes="(min-width: 1100px) 360px, (min-width: 768px) 46vw, 100vw"
                        className={styles.portraitImg}
                      />
                    </div>
                  )}
                  <h3 className={styles.cardName}>{t.name}</h3>
                  {t.levels.length > 0 && (
                    <p className={styles.cardLevels}>{t.levels.join(" · ")}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
      <Footer />
      <BottomBar />
      <WhatsAppFloat />
    </>
  );
}

function TrainerFeature({ trainer }: { trainer: Trainer }) {
  return (
    <section
      className={styles.feature}
      aria-labelledby="trainer-feature-h"
    >
      {trainer.photo && (
        <div className={styles.portrait}>
          <Image
            src={`/assets/media/${trainer.photo}-900.jpg`}
            alt=""
            fill
            sizes="(min-width: 1100px) 420px, (min-width: 768px) 380px, 100vw"
            priority
            className={styles.portraitImg}
          />
        </div>
      )}
      <div className={styles.body}>
        <p className={styles.kicker}>Master Trainer</p>
        <h2 id="trainer-feature-h" className={styles.name}>
          {trainer.name}
        </h2>
        <p className={styles.role}>Master Trainer &amp; Therapist, Hong Kong</p>
        {trainer.levels.length > 0 && (
          <ul className={styles.chips} aria-label="Credentials">
            {trainer.levels.map((lvl) => (
              <li key={lvl} className={styles.chip}>{lvl}</li>
            ))}
          </ul>
        )}
        <p className={styles.bioLink}>
          Read his full biography on{" "}
          <Link href="/about">About EKAA →</Link>
        </p>
        <div className={styles.actions}>
          <Link href="/contact" className="btn--p3">Enquire</Link>
          <Link href="/programmes" className="btn--p3-out">See programmes</Link>
        </div>
      </div>
    </section>
  );
}
