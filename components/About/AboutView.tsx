import Image from "next/image";
import Link from "next/link";
import { aboutPage } from "@/content/aboutPage";
import type { ImageSlot, TextSlot } from "@/content/aboutPage";
import styles from "./AboutView.module.css";

// About — layout for the placeholder slots. Laptop and desktop follow
// docs/design/ABOUT_V3_BRIEF.md §4; phone and tablet follow the approved
// "Picture first" design (docs/design/about-v4/*.jpg): painting on top,
// centred text, edge-to-edge photos. The order below 1100 (quote before
// numbers) is set in the CSS, and the parts hidden there are listed there.
// Every slot element carries data-slot and, while empty, data-empty
// (per §3) so the content file switches off noindex on its own once
// everything has a real value.
export function AboutView() {
  const c = aboutPage;

  return (
    <main id="main" className={styles.page}>
      {/* 1 — Opening: eyebrow, h1, big Lora paragraph, HK watercolour top-right. */}
      <section className={styles.opening} aria-labelledby="about-h1">
        <div className={styles.bannerTop} aria-hidden="true">
          <span className={styles.bannerTopArt}>
            <Image
              src="/assets/media/hk-banner-2000.webp"
              alt=""
              fill
              priority
              sizes="(min-width: 1680px) 1950px, (min-width: 1100px) 1560px, (min-width: 700px) 1480px, 1260px"
              className={styles.bannerImg}
            />
          </span>
          <span className={styles.bannerTopFade} />
        </div>
        <div className={styles.openingInner}>
          <p className={styles.eyebrow}>About EKAA</p>
          <Heading1 slot={c.heading} id="about-h1" className={styles.h1} />
          <Lora
            slot={c.opening}
            className={styles.openingLead}
            data-slot="opening"
          />
        </div>
      </section>

      {/* 2 — Who we are. 3 — Our people column from 1100 up / under the story below. */}
      <section className={styles.wwa} aria-labelledby="wwa-h">
        <div className={styles.wwaGrid}>
          <div className={styles.wwaStory}>
            <p className={styles.eyebrow}>Who we are</p>
            <Heading2
              slot={c.whoHeading}
              id="wwa-h"
              className={styles.h2}
              data-slot="whoHeading"
            />
            <Lora
              slot={c.whoText1}
              className={styles.wwaPara}
              data-slot="whoText1"
            />
            <Lora
              slot={c.whoText2}
              className={styles.wwaPara}
              data-slot="whoText2"
            />
          </div>
          <aside className={styles.people} aria-labelledby="people-h">
            <p id="people-h" className={styles.eyebrow}>Our people</p>
            <ul className={styles.peopleList}>
              {c.people.map((p, i) => {
                const empty = p.photo.src == null
                  && (p.name.value == null || p.name.value.trim() === "")
                  && (p.role.value == null || p.role.value.trim() === "")
                  && (p.bio.value == null || p.bio.value.trim() === "");
                return (
                <li key={i} className={styles.personRow} data-slot="person" data-empty={empty ? "" : undefined}>
                  <PersonPhoto photo={p.photo} />
                  <div className={styles.personBody}>
                    <PersonName slot={p.name} />
                    <RoleLabel slot={p.role} />
                    <PersonBio slot={p.bio} />
                  </div>
                </li>
                );
              })}
            </ul>
          </aside>
        </div>
      </section>

      {/* 4 — HK skyline strip + six numbers. */}
      <section className={styles.strip} aria-label="EKAA by the numbers">
        <div className={styles.bannerStrip} aria-hidden="true">
          <span className={styles.bannerStripArt}>
            <Image
              src="/assets/media/hk-banner-2000.webp"
              alt=""
              fill
              sizes="(min-width: 1680px) 1800px, 1425px"
              className={styles.bannerImg}
            />
          </span>
          <span className={styles.bannerStripFade} />
        </div>
        <div className={styles.stripInner}>
          <ul className={styles.numbers}>
            {c.numbers.map((n, i) => {
              const empty = (n.value.value == null || n.value.value.trim() === "")
                && (n.label.value == null || n.label.value.trim() === "");
              return (
                <li key={i} className={styles.numRow} data-slot="number" data-empty={empty ? "" : undefined}>
                  <SpanText slot={n.value} className={styles.numBig} />
                  <SpanText slot={n.label} className={styles.numLbl} />
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* 5 — Quote: photo + italic quote. */}
      <section className={styles.quote} aria-label="Quote">
        <div className={styles.quoteGrid}>
          <QuotePhoto photo={c.quotePhoto} />
          <div className={styles.quoteBody}>
            <span aria-hidden="true" className={styles.quoteMark}>“</span>
            <ParaText
              slot={c.quote}
              className={styles.quoteText}
              data-slot="quote"
              element="p"
              italic
            />
            <ParaText
              slot={c.quoteBy}
              className={styles.quoteBy}
              data-slot="quoteBy"
              element="p"
            />
          </div>
        </div>
      </section>

      {/* 6 — Vision · Mission · Values. */}
      <section className={styles.vmv} aria-label="Vision, Mission, Values">
        <div className={styles.vmvGrid}>
          <div className={styles.vmvCell}>
            <p className={styles.eyebrow}>Vision</p>
            <Lora
              slot={c.vision}
              className={styles.vmvText}
              data-slot="vision"
            />
          </div>
          <div className={styles.vmvCell}>
            <p className={styles.eyebrow}>Mission</p>
            <Lora
              slot={c.mission}
              className={styles.vmvText}
              data-slot="mission"
            />
          </div>
          <div className={styles.vmvCell}>
            <p className={styles.eyebrow}>Values</p>
            <Lora
              slot={c.values}
              className={styles.vmvText}
              data-slot="values"
            />
          </div>
        </div>
      </section>

      {/* 7 — Our story timeline. */}
      <section className={styles.story} aria-labelledby="story-h">
        <h2 id="story-h" className={styles.h2}>Our story</h2>
        <ol className={styles.storyList}>
          {c.milestones.map((m, i) => {
            const empty = (m.year.value == null || m.year.value.trim() === "")
              && (m.text.value == null || m.text.value.trim() === "");
            return (
              <li key={i} className={styles.storyItem} data-slot="milestone" data-empty={empty ? "" : undefined}>
                <span aria-hidden="true" className={styles.storyDot} />
                <SpanText slot={m.year} className={styles.storyYear} />
                <SpanText slot={m.text} className={styles.storyText} />
              </li>
            );
          })}
        </ol>
      </section>

      {/* 8 — Glimpses of EKAA. */}
      <section className={styles.glimpses} aria-labelledby="glimpses-h">
        <h2 id="glimpses-h" className={styles.h2}>Glimpses of EKAA</h2>
        <div className={styles.photoRow}>
          {c.photos.map((p, i) => (
            <GlimpsePhoto key={i} photo={p} />
          ))}
        </div>
      </section>

      {/* 9 — Affiliations. */}
      <section className={styles.aff} aria-labelledby="aff-h">
        <div className={styles.affInner}>
          <p className={styles.eyebrow}>Our affiliations</p>
          <Heading2
            slot={c.affiliationsHeading}
            id="aff-h"
            className={styles.h2}
            data-slot="affiliationsHeading"
          />
          <ul className={styles.logoGrid}>
            {c.logos.map((l, i) => (
              <li key={i} className={styles.logoCell} data-slot="logo" data-empty={l.src == null ? "" : undefined}>
                {l.src ? (
                  <Image
                    src={l.src}
                    alt={l.alt}
                    width={120}
                    height={48}
                    className={styles.logoImg}
                  />
                ) : (
                  <span className={styles.logoLbl}>{l.label}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 10 — Closing band, meets the footer with no gap from 1100 up. */}
      <section className={styles.closing} aria-labelledby="closing-h">
        <Heading2
          slot={c.closingHeading}
          id="closing-h"
          className={styles.closingH}
          data-slot="closingHeading"
        />
        <ParaText
          slot={c.closingText}
          className={styles.closingLead}
          data-slot="closingText"
          element="p"
        />
        <Link
          href="/#register"
          data-open-register
          className={`btn--p3 ${styles.closingBtn}`}
        >
          Register your interest
        </Link>
        <p className={styles.closingLinks}>
          <Link href="/schedule" className={styles.closingLink}>
            Upcoming Programs →
          </Link>
          <span aria-hidden="true" className={styles.closingSep}>·</span>
          <Link href="/contact" className={styles.closingLink}>
            Contact us →
          </Link>
        </p>
      </section>
    </main>
  );
}

// ---------- slot primitives ----------

function emptyAttr(s: TextSlot): string | undefined {
  return s.value == null || s.value.trim() === "" ? "" : undefined;
}
function slotText(s: TextSlot): string {
  return s.value && s.value.trim() !== "" ? s.value : s.placeholder;
}

function Heading1({
  slot,
  id,
  className,
}: { slot: TextSlot; id: string; className: string }) {
  const empty = emptyAttr(slot);
  const text = slotText(slot);
  if (empty !== undefined) {
    // Placeholder: last two words italic, in --plum, non-breaking.
    const words = text.split(" ");
    const tail = words.slice(-2).join(" ");
    const head = words.slice(0, -2).join(" ");
    return (
      <h1 id={id} className={className} data-slot="heading" data-empty={empty}>
        {head} <em className={styles.h1Italic}>{tail}</em>
      </h1>
    );
  }
  return (
    <h1 id={id} className={className} data-slot="heading">
      {text}
    </h1>
  );
}

function Heading2({
  slot,
  id,
  className,
  "data-slot": dataSlot,
}: {
  slot: TextSlot;
  id?: string;
  className: string;
  "data-slot": string;
}) {
  const empty = emptyAttr(slot);
  return (
    <h2
      id={id}
      className={className}
      data-slot={dataSlot}
      data-empty={empty}
    >
      {slotText(slot)}
    </h2>
  );
}

function Lora({
  slot,
  className,
  "data-slot": dataSlot,
}: {
  slot: TextSlot;
  className: string;
  "data-slot"?: string;
}) {
  return (
    <p
      className={className}
      data-slot={dataSlot}
      data-empty={emptyAttr(slot)}
    >
      {slotText(slot)}
    </p>
  );
}

function ParaText({
  slot,
  className,
  element: _el,
  italic,
  "data-slot": dataSlot,
}: {
  slot: TextSlot;
  className: string;
  element: "p";
  italic?: boolean;
  "data-slot"?: string;
}) {
  return (
    <p
      className={`${className}${italic ? ` ${styles.italic}` : ""}`}
      data-slot={dataSlot}
      data-empty={emptyAttr(slot)}
    >
      {slotText(slot)}
    </p>
  );
}

function SpanText({
  slot,
  className,
}: {
  slot: TextSlot;
  className: string;
}) {
  return (
    <span className={className} data-empty={emptyAttr(slot)}>
      {slotText(slot)}
    </span>
  );
}

function PersonName({ slot }: { slot: TextSlot }) {
  return (
    <p className={styles.personName} data-slot="personName" data-empty={emptyAttr(slot)}>
      {slotText(slot)}
    </p>
  );
}

function RoleLabel({ slot }: { slot: TextSlot }) {
  return (
    <p className={styles.personRole} data-slot="personRole" data-empty={emptyAttr(slot)}>
      {slotText(slot)}
    </p>
  );
}

function PersonBio({ slot }: { slot: TextSlot }) {
  return (
    <p className={styles.personBio} data-slot="personBio" data-empty={emptyAttr(slot)}>
      {slotText(slot)}
    </p>
  );
}

function PersonPhoto({ photo }: { photo: ImageSlot }) {
  const empty = photo.src == null ? "" : undefined;
  if (photo.src) {
    return (
      <span className={styles.personPhoto} data-slot="personPhoto">
        <Image
          src={photo.src}
          alt={photo.alt}
          width={92}
          height={92}
          className={styles.personPhotoImg}
        />
      </span>
    );
  }
  return (
    <span
      className={styles.personPhoto}
      aria-hidden="true"
      data-slot="personPhoto"
      data-empty={empty}
    >
      <PersonIcon />
    </span>
  );
}

function QuotePhoto({ photo }: { photo: ImageSlot }) {
  const empty = photo.src == null ? "" : undefined;
  if (photo.src) {
    return (
      <div
        className={styles.quotePhoto}
        role="img"
        aria-label={photo.alt || photo.label}
        data-slot="quotePhoto"
      >
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes="(min-width: 1100px) 480px, 100vw"
          className={styles.quotePhotoImg}
        />
      </div>
    );
  }
  return (
    <div
      className={styles.quotePhoto}
      role="img"
      aria-label={photo.label}
      data-slot="quotePhoto"
      data-empty={empty}
    >
      <ImageIcon />
      <span className={styles.slotLbl}>{photo.label}</span>
    </div>
  );
}

function GlimpsePhoto({ photo }: { photo: ImageSlot }) {
  const empty = photo.src == null ? "" : undefined;
  if (photo.src) {
    return (
      <div
        className={styles.photoCell}
        role="img"
        aria-label={photo.alt || photo.label}
        data-slot="photo"
      >
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes="(min-width: 1100px) 368px, (min-width: 700px) 220px, 296px"
          className={styles.photoImg}
        />
      </div>
    );
  }
  return (
    <div
      className={styles.photoCell}
      role="img"
      aria-label={photo.label}
      data-slot="photo"
      data-empty={empty}
    >
      <ImageIcon />
      <span className={styles.slotLbl}>{photo.label}</span>
    </div>
  );
}

function ImageIcon() {
  return (
    <svg
      aria-hidden="true"
      width="34"
      height="34"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <circle cx="9" cy="10" r="1.8" />
      <path d="m4 18 5.5-5 3.5 3 3-2.500 4 4" />
    </svg>
  );
}

function PersonIcon() {
  return (
    <svg
      aria-hidden="true"
      width="39"
      height="39"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="8.5" r="4" />
      <path d="M4.5 20c1-4 4-5.5 7.5-5.5s6.5 1.5 7.5 5.5" />
    </svg>
  );
}
