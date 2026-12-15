"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Medallion } from "@/components/Medallion/Medallion";
import { MandalaBackdrop } from "@/components/ui/Mandala/Mandala";
import { whatsappAttrs, whatsappEnabled, whatsappHref, whatsappLabel } from "@/lib/whatsapp";
import styles from "./RoadmapPaths.module.css";

// --- Icons (each single-path so they scale cleanly inside the medallion) ---
const IconHypno = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 12c0-1.1.9-2 2.1-2 1.5 0 2.9 1.4 2.9 3.4 0 2.5-2.2 4.6-5 4.6-3.5 0-6-2.8-6-6.5C6 7.4 9.1 4.5 13 4.5c4.1 0 7 3.1 7 7" />
  </svg>
);
const IconTasso = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3.5 12a8.5 8.5 0 1 0 2.7-6.2" />
    <path d="M3.5 4.5v4.3h4.3" />
    <path d="M12 7.5V12l3 2" />
  </svg>
);
const IconBornAgain = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 21v-9" />
    <path d="M12 13.5c0-3.3-2.3-5.5-6.5-5.5 0 3.5 2.3 5.5 6.5 5.5z" />
    <path d="M12 11c0-3.5 2.3-6.5 6.5-6.5 0 4.3-2.3 6.5-6.5 6.5z" />
  </svg>
);
const IconAwareness = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 5.5h16v10.5H10l-4.5 3.5V16H4z" />
    <path d="M8 9.5h8M8 12.5h5" />
  </svg>
);
const IconDecode = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="8" cy="15.5" r="4" />
    <path d="M11 12.5 20 3.5" />
    <path d="m16 7.5 2.5 2.5M13.5 10l2 2" />
  </svg>
);
const IconWorkshops = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 20c-4.3 0-8-2.2-9-6.2 2.8 0 4.8.9 6 2.2C8 12 9 7.5 12 4.5c3 3 4 7.5 3 11.5 1.2-1.3 3.2-2.2 6-2.2-1 4-4.7 6.2-9 6.2z" />
  </svg>
);

type Tab = "therapist" | "heal";

// -- IntersectionObserver hook -----------------------------------------------
// Adds `.inView` to a section when ~40% visible, once. The build sequence
// is gated on that class (brief §2). Part 4 §B also wants the finished
// state shown immediately if the section is already in view on first
// paint — we detect that via getBoundingClientRect on mount and add
// `.inViewImmediate` instead, which keeps the elements visible but
// bypasses the keyframe entirely.
function useBuildReveal() {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const alreadyInView = rect.top < window.innerHeight * 0.6 && rect.bottom > 0;
    if (alreadyInView) {
      el.classList.add(styles.inView, styles.inViewImmediate);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add(styles.inView);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return ref;
}

// ---------------------------------------------------------------------------

export function RoadmapPaths() {
  const [tab, setTab] = useState<Tab>("therapist");
  // §7: collapse the sticky tab strip once the hero scrolls out of
  // view. ≥1100px the tab row is hidden entirely, so this is a phone
  // / tablet concern only. We watch the hero section, not window
  // scrollY, so it works regardless of what sits above /programmes
  // in the layout.
  const heroRef = useRef<HTMLElement | null>(null);
  const [tabsCollapsed, setTabsCollapsed] = useState(false);
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setTabsCollapsed(!entry.isIntersecting),
      { threshold: 0, rootMargin: "-80px 0px 0px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <>
      {/* Harbour banner on the right, write-up on the left (Part 4 §B). On
          phone it stacks — banner strip up top, text column below — mirroring
          the HomeHero pattern. */}
      <section className={styles.hero} aria-labelledby="roadmap-h" ref={heroRef}>
        <Image
          src="/assets/media/hk-banner-2000.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className={styles.heroBanner}
        />
        <div className={styles.heroOverlay} aria-hidden="true" />
        <div className={styles.heroBottomFade} aria-hidden="true" />
        <div className={styles.heroInner}>
          <p className={styles.heroEyebrow}><span aria-hidden="true" className={styles.eyebrowLine} />Your roadmap</p>
          <h1 id="roadmap-h" className={styles.heroTitle}>
            Two paths.<br />
            <span className={styles.heroTitleItalic}>Choose yours.</span>
          </h1>
          <p className={styles.heroLead}>
            Train to become a certified therapist, or begin your own healing.
            Both start with understanding the subconscious mind.
          </p>
          {/* Laptop-only jump-pills — the phone/tablet tab row below does the
              same job and keeping both stacked them awkwardly (§B item 3). */}
          <div className={styles.heroActions}>
            <a href="#therapist" className={styles.heroPillTherapist}>Become a therapist <span aria-hidden="true">↓</span></a>
            <a href="#heal" className={styles.heroPillHeal}>Heal yourself <span aria-hidden="true">↓</span></a>
          </div>
        </div>
      </section>

      {/* Phone-only tabs */}
      <div
        className={`${styles.tabsWrap} ${tabsCollapsed ? styles.tabsCollapsed : ""}`}
        role="tablist"
        aria-label="Paths"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "therapist"}
          className={`${styles.tab} ${tab === "therapist" ? styles.tabActive : ""}`}
          onClick={() => setTab("therapist")}
        >
          Become a therapist
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "heal"}
          className={`${styles.tab} ${tab === "heal" ? styles.tabActive : ""}`}
          onClick={() => setTab("heal")}
        >
          Heal yourself
        </button>
      </div>

      <PathOne active={tab === "therapist"} />
      <PathTwo active={tab === "heal"} />

      <section className={styles.closing} aria-labelledby="closing-h">
        <h2 id="closing-h" className={styles.closingHead}>
          Not sure which path <span className={styles.closingHeadItalic}>is yours?</span>
        </h2>
        <p className={styles.closingLead}>
          Tell us a little about where you are, and we&rsquo;ll point you at what fits best.
        </p>
        <div className={styles.closingActions}>
          {whatsappEnabled() ? (
            <a href={whatsappHref()} {...whatsappAttrs()} className="btn--p3-wa">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.53.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.38-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35z" />
                <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.87 9.87 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2z" />
              </svg>
              {whatsappLabel()}
            </a>
          ) : (
            <Link href="/contact" className="btn--p3">Enquire</Link>
          )}
        </div>
      </section>
    </>
  );
}

function PathDivider() {
  return (
    <svg
      className={styles.divider}
      width="132"
      height="12"
      viewBox="0 0 132 12"
      aria-hidden="true"
    >
      <path d="M0 6H52M80 6H132" stroke="#C9A878" strokeWidth="1" />
      <path d="M66 1.5 70.5 6 66 10.5 61.5 6z" fill="none" stroke="#B8925A" strokeWidth="1" />
      <circle cx="56" cy="6" r="1.2" fill="#B8925A" />
      <circle cx="76" cy="6" r="1.2" fill="#B8925A" />
    </svg>
  );
}

// ----- PATH ONE ------------------------------------------------------------

function PathOne({ active }: { active: boolean }) {
  const ref = useBuildReveal();
  return (
    <section
      id="therapist"
      className={`${styles.path} ${styles.pathTherapist} ${active ? styles.pathActive : styles.pathHiddenPhone}`}
      aria-labelledby="path1-h"
      ref={ref}
    >
      {/* Secondary anchor so Home's phone tap-rows (step 2 of the 14 Dec
         rebuild) can link to /programmes#path-one and land on the
         Become-a-therapist section regardless of this element's primary id. */}
      <span id="path-one" aria-hidden="true" />
      <OrnamentLeft variant="gold" />
      <div className={styles.pathInner}>
        <p className={styles.pathEyebrow}>
          <span aria-hidden="true" className={styles.eyebrowLineShort} />
          Path one · Graduation
          <span aria-hidden="true" className={styles.eyebrowLineShort} />
        </p>
        <h2 id="path1-h" className={styles.pathHead}>
          Become a <span className={styles.pathHeadItalic}>therapist</span>
        </h2>
        <PathDivider />
        <p className={styles.pathLead}>
          Integrated Clinical Hypnotherapy is the full career path to
          certification. TASSO is a separate international Post Graduate
          Diploma in Transpersonal Regression Therapy. Born Again
          completes either route.
        </p>

        {/* ----- Laptop canvas: 1160 x 600 -----
            Order: ICH → Born Again → TASSO, left to right. All three
            medallions the same size (150 vb) — no hierarchy, three
            cards reading as equals. ICH keeps the orbit ring and the
            gold mandala sits behind it; BA centres, the wave dips
            under it; TASSO on the right. Three equal 280px label
            columns at x=40 / 440 / 840. Mandala is 240 vb (1.6× the
            medallion) centred on ICH — right edge at x=300 leaves
            200px before BA starts at x=505, so the mandala never
            extends behind BA. */}
        <div className={`${styles.canvas} ${styles.canvasP1Lap}`} aria-hidden="false">
          <MandalaBackdrop
            variant="gold"
            revealClass={styles.fd2}
            style={{ ...abs(85, 105, 190, 190, 1160, 600), opacity: 0.32 }}
          />
          <svg
            className={styles.lines}
            viewBox="0 0 1160 600"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="p1lap-gold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1160" y2="600">
                <stop offset="0" stopColor="#E7CF9F" />
                <stop offset=".5" stopColor="#B8925A" />
                <stop offset="1" stopColor="#E7CF9F" />
              </linearGradient>
              <filter id="p1lap-blur" filterUnits="userSpaceOnUse" x="-20" y="-20" width="1200" height="640">
                <feGaussianBlur stdDeviation="5" />
              </filter>
            </defs>

            {/* Ghost twins (depth-of-field glow) — match the three
               primary paths one-for-one, translated ±12 along y. */}
            <g transform="translate(0 12)" opacity=".4">
              <path className={styles.dr5}  pathLength="1" d="M20 200 H120"                               fill="none" stroke="url(#p1lap-gold)" strokeWidth="2" strokeLinecap="round" />
              <path className={styles.dr12} pathLength="1" d="M240 200 C380 200, 400 260, 520 260"       fill="none" stroke="url(#p1lap-gold)" strokeWidth="2" strokeLinecap="round" />
              <path className={styles.dr20} pathLength="1" d="M640 260 C790 260, 810 200, 920 200"       fill="none" stroke="url(#p1lap-gold)" strokeWidth="2" strokeLinecap="round" />
            </g>
            <g transform="translate(0 -12)" opacity=".22">
              <path className={styles.dr12} pathLength="1" d="M240 200 C380 200, 400 260, 520 260"       fill="none" stroke="url(#p1lap-gold)" strokeWidth="2" strokeLinecap="round" />
              <path className={styles.dr20} pathLength="1" d="M640 260 C790 260, 810 200, 920 200"       fill="none" stroke="url(#p1lap-gold)" strokeWidth="2" strokeLinecap="round" />
            </g>

            {/* Entry line into ICH (left). */}
            <path className={styles.dr5} pathLength="1" d="M20 200 H120" fill="none" stroke="#C9A878" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#p1lap-blur)" />
            <path className={styles.dr5} pathLength="1" d="M20 200 H120" fill="none" stroke="url(#p1lap-gold)" strokeWidth="2" strokeLinecap="round" />
            <circle cx="20" cy="200" r="5" fill="#C9A878" />

            {/* ICH → Born Again wave (dips down into the centre). */}
            <path className={styles.dr12} pathLength="1" d="M240 200 C380 200, 400 260, 520 260" fill="none" stroke="#C9A878" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#p1lap-blur)" />
            <path className={styles.dr12} pathLength="1" d="M240 200 C380 200, 400 260, 520 260" fill="none" stroke="url(#p1lap-gold)" strokeWidth="2" strokeLinecap="round" />

            {/* Born Again → TASSO wave (rises back up to the right). */}
            <path className={styles.dr20} pathLength="1" d="M640 260 C790 260, 810 200, 920 200" fill="none" stroke="#C9A878" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#p1lap-blur)" />
            <path className={styles.dr20} pathLength="1" d="M640 260 C790 260, 810 200, 920 200" fill="none" stroke="url(#p1lap-gold)" strokeWidth="2" strokeLinecap="round" />
          </svg>

          {/* Travelling light — one along the full wave ICH → BA → TASSO. */}
          <span aria-hidden="true" className={`${styles.gl} ${styles.gl26} ${styles.glGold}`} style={{ offsetPath: "path('M120 200 H240 C380 200, 400 260, 520 260 H640 C790 260, 810 200, 920 200 H1040')" } as React.CSSProperties} />

          {/* Ripples around each medallion. */}
          <span aria-hidden="true" className={`${styles.rip} ${styles.ripGold}`} style={abs(120, 140, 120, 120, 1160, 600)} />
          <span aria-hidden="true" className={`${styles.rip} ${styles.ripGold} ${styles.ripDelay}`} style={abs(120, 140, 120, 120, 1160, 600)} />
          <span aria-hidden="true" className={`${styles.rip} ${styles.ripGold}`} style={abs(520, 200, 120, 120, 1160, 600)} />
          <span aria-hidden="true" className={`${styles.rip} ${styles.ripGold} ${styles.ripDelay}`} style={abs(520, 200, 120, 120, 1160, 600)} />
          <span aria-hidden="true" className={`${styles.rip} ${styles.ripGold}`} style={abs(920, 140, 120, 120, 1160, 600)} />
          <span aria-hidden="true" className={`${styles.rip} ${styles.ripGold} ${styles.ripDelay}`} style={abs(920, 140, 120, 120, 1160, 600)} />

          {/* Medallions — all three at 150 vb. ICH left (orbit ring +
             mandala behind), Born Again centre (wave dips under, y=260
             centre), TASSO right. Reveal L-to-R: pp1 ICH → pp16 BA →
             pp23 TASSO so the light flows in reading order. */}
          <span className={`${styles.pp1}`} style={abs(120, 140, 120, 120, 1160, 600)}>
            <Medallion variant="gold" orbit><IconHypno /></Medallion>
          </span>
          <span className={`${styles.pp16}`} style={abs(520, 200, 120, 120, 1160, 600)}>
            <Medallion variant="plum"><IconBornAgain /></Medallion>
          </span>
          <span className={`${styles.pp23}`} style={abs(920, 140, 120, 120, 1160, 600)}>
            <Medallion variant="gold"><IconTasso /></Medallion>
          </span>

          {/* Labels below each medallion, identical treatment, three
             equal 280px columns at x=40 / 440 / 840. Labels sit at
             y=340 — clears the ICH medallion (which extends to y=290)
             and all three connector segments (top out at y=240). */}
          <span className={`${styles.label} ${styles.fd2}`} style={labelAbs(40, 340, 280, 1160, 600)}>
            <span className={styles.labelKicker}>Start here</span>
            <span className={styles.labelTitle}>Integrated Clinical Hypnotherapy</span>
            <span className={styles.labelSub}>Levels 1 to 5 · 26 days</span>
            <span className={`${styles.kindPill} ${styles.kindPillGold}`}>Certification course</span>
            <Link href="/hypnotherapy" className={styles.labelLink}>Explore the five levels →</Link>
          </span>

          <span className={`${styles.label} ${styles.fd17}`} style={labelAbs(440, 340, 280, 1160, 600)}>
            <span className={`${styles.labelKicker} ${styles.labelKickerPlum}`}>Next step</span>
            <span className={styles.labelTitle}>Born Again</span>
            <span className={styles.labelSub}>Advanced course in inner child healing · 7 days. Open after Hypnotherapy or TASSO.</span>
            <Link href="/born-again" className={styles.labelLink}>Know more →</Link>
          </span>

          <span className={`${styles.label} ${styles.fd24}`} style={labelAbs(840, 340, 280, 1160, 600)}>
            <span className={styles.labelKicker}>Post Graduate Diploma</span>
            <span className={styles.labelTitle}>TASSO — Post Graduate Diploma</span>
            <span className={styles.labelSub}>Transpersonal Regression Therapy · 6 modules · 30 contact days · 1.5 years</span>
            <span className={`${styles.kindPill} ${styles.kindPillGold}`}>Certification course</span>
            <Link href="/tasso" className={styles.labelLink}>Explore TASSO →</Link>
          </span>
        </div>

        {/* ----- Phone canvas: 346 x 540 -----
            Vertical stack: ICH → Born Again → TASSO top-to-bottom.
            "Next step" (BA) reads under ICH; TASSO sits last as the
            Post Graduate Diploma option. Medallions all left-aligned
            on the same vertical line, labels all right, one alignment,
            one gutter. A single vertical gold stroke punctuated by
            each medallion. */}
        <div className={`${styles.canvas} ${styles.canvasP1Phone}`} aria-hidden="false">
          <svg
            className={styles.lines}
            viewBox="0 0 346 540"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="p1ph-gold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="346" y2="540">
                <stop offset="0" stopColor="#E7CF9F" />
                <stop offset=".5" stopColor="#B8925A" />
                <stop offset="1" stopColor="#E7CF9F" />
              </linearGradient>
              <filter id="p1ph-blur" filterUnits="userSpaceOnUse" x="-20" y="-20" width="386" height="580">
                <feGaussianBlur stdDeviation="5" />
              </filter>
            </defs>

            {/* Single vertical stroke running through the three medallion
               centres at x=48. Ghost twin translated right 10 for the
               depth glow. */}
            <g transform="translate(10 0)" opacity=".4">
              <path className={styles.dr5} pathLength="1" d="M48 10 V520" fill="none" stroke="url(#p1ph-gold)" strokeWidth="2" strokeLinecap="round" />
            </g>

            <path className={styles.dr5} pathLength="1" d="M48 10 V520" fill="none" stroke="#C9A878" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#p1ph-blur)" />
            <path className={styles.dr5} pathLength="1" d="M48 10 V520" fill="none" stroke="url(#p1ph-gold)" strokeWidth="2" strokeLinecap="round" />
          </svg>

          {/* Travelling light down the vertical stroke */}
          <span aria-hidden="true" className={`${styles.gl} ${styles.gl26} ${styles.glGold}`} style={{ offsetPath: "path('M48 10 V520')" } as React.CSSProperties} />

          {/* Medallions — all three at 96 vb, centred on x=48 (left
             column). ICH keeps the orbit ring; equal sizes on phone
             mirror the laptop no-hierarchy treatment. */}
          <span className={`${styles.pp1}`} style={abs(0, 10, 96, 96, 346, 540)}>
            <Medallion variant="gold" orbit><IconHypno /></Medallion>
          </span>
          <span className={`${styles.pp16}`} style={abs(0, 196, 96, 96, 346, 540)}>
            <Medallion variant="plum"><IconBornAgain /></Medallion>
          </span>
          <span className={`${styles.pp23}`} style={abs(0, 362, 96, 96, 346, 540)}>
            <Medallion variant="gold"><IconTasso /></Medallion>
          </span>

          {/* Labels — all labelLeft (one alignment), all gutter x=110
             (one gutter), identical kicker/title/sub/link treatment. */}
          <span className={`${styles.label} ${styles.labelLeft} ${styles.fd2}`} style={labelAbs(110, 8, 230, 346, 540)}>
            <span className={styles.labelKicker}>Start here</span>
            <span className={styles.labelTitleSmall}>Integrated Clinical Hypnotherapy</span>
            <span className={styles.labelSub}>Levels 1 to 5 · 26 days</span>
            <Link href="/hypnotherapy" className={styles.labelLink}>Explore →</Link>
          </span>

          <span className={`${styles.label} ${styles.labelLeft} ${styles.fd17}`} style={labelAbs(110, 190, 230, 346, 540)}>
            <span className={`${styles.labelKicker} ${styles.labelKickerPlum}`}>Next step</span>
            <span className={styles.labelTitleSmall}>Born Again</span>
            <span className={styles.labelSub}>Advanced course in inner child healing · 7 days. Open after Hypnotherapy or TASSO.</span>
            <Link href="/born-again" className={styles.labelLink}>Know more →</Link>
          </span>

          <span className={`${styles.label} ${styles.labelLeft} ${styles.fd24}`} style={labelAbs(110, 360, 230, 346, 540)}>
            <span className={styles.labelKicker}>Post Graduate Diploma</span>
            <span className={styles.labelTitleSmall}>TASSO — Post Graduate Diploma</span>
            <span className={styles.labelSub}>Transpersonal Regression Therapy · 6 modules · 30 contact days · 1.5 years</span>
            <Link href="/tasso" className={styles.labelLink}>Explore →</Link>
          </span>
        </div>

        {/* Phone-only row list, per docs/design/programmes-phone.html.
            Replaces the phone canvas at <1,100 via CSS. Three cards
            linked by short gold tick dividers: ICH → Born Again →
            TASSO with pills "Start here" / "Next step" / "Post Graduate
            Diploma". */}
        <div className={styles.phoneRows}>
          <p className={styles.phoneLead}>
            Integrated Clinical Hypnotherapy is the full career path to
            certification. Born Again follows it. TASSO is a separate
            Post Graduate Diploma.
          </p>
          <Link href="/hypnotherapy" className={`${styles.phoneRow} ${styles.phoneRowGold}`}>
            <span aria-hidden="true" className={`${styles.phoneMed} ${styles.phoneMedGold}`}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6E2D79" strokeWidth="1.6" strokeLinecap="round"><path d="M12 12c0-1.1.9-2 2-2a3 3 0 0 1 0 6 5 5 0 0 1-5-5 7 7 0 0 1 7-7 9 9 0 0 1 9 9" /></svg>
            </span>
            <span className={styles.phoneRowText}>
              <span className={`${styles.phonePill} ${styles.phonePillGold}`}>Start here</span>
              <b className={styles.phoneRowTitle}>Integrated Clinical Hypnotherapy</b>
              <span className={styles.phoneRowMeta}>Levels 1 to 5 · 26 days · Certification</span>
            </span>
            <span aria-hidden="true" className={styles.phoneChev}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#B8925A" strokeWidth="2" strokeLinecap="round"><path d="M9 6l6 6-6 6" /></svg>
            </span>
          </Link>
          <span aria-hidden="true" className={styles.phoneTick} />
          <Link href="/born-again" className={styles.phoneRow}>
            <span aria-hidden="true" className={`${styles.phoneMed} ${styles.phoneMedPlum}`}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6E2D79" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21v-9" /><path d="M12 12c0-4 3-7 7-7 0 4-3 7-7 7z" /><path d="M12 12c0-4-3-7-7-7 0 4 3 7 7 7z" /></svg>
            </span>
            <span className={styles.phoneRowText}>
              <span className={`${styles.phonePill} ${styles.phonePillPlum}`}>Next step</span>
              <b className={styles.phoneRowTitle}>Born Again</b>
              <span className={styles.phoneRowMeta}>Inner child healing · 7 days</span>
            </span>
            <span aria-hidden="true" className={styles.phoneChev}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#B8925A" strokeWidth="2" strokeLinecap="round"><path d="M9 6l6 6-6 6" /></svg>
            </span>
          </Link>
          <span aria-hidden="true" className={styles.phoneTick} />
          <Link href="/tasso" className={styles.phoneRow}>
            <span aria-hidden="true" className={styles.phoneMed}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6E2D79" strokeWidth="1.6" strokeLinecap="round"><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6" /><path d="M3 4v4h4" /><path d="M12 8v4l3 2" /></svg>
            </span>
            <span className={styles.phoneRowText}>
              <span className={`${styles.phonePill} ${styles.phonePillGold}`}>Post Graduate Diploma</span>
              <b className={styles.phoneRowTitle}>TASSO</b>
              <span className={styles.phoneRowMeta}>Transpersonal Regression Therapy · 6 modules · 1.5 years</span>
            </span>
            <span aria-hidden="true" className={styles.phoneChev}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#B8925A" strokeWidth="2" strokeLinecap="round"><path d="M9 6l6 6-6 6" /></svg>
            </span>
          </Link>
          <Link href="/hypnotherapy" className={`btn--p3 ${styles.phoneCta}`}>
            Start with Hypnotherapy →
          </Link>
        </div>

        {/* CTA layout mirrors #heal's: one outline button + a line of
           text with an inline link beside it, left-aligned on laptop.
           The previous pair of centred buttons sat on top of the TASSO
           card's "Explore TASSO →" link at 1440 (y 798 vs 803). */}
        <div className={styles.pathCta}>
          <Link href="/hypnotherapy" className="btn--p3-out">Start with Hypnotherapy →</Link>
          <span className={styles.pathCtaNote}>
            Or begin with the{" "}
            <Link href="/tasso" className={styles.inlineLink}>TASSO Post Graduate Diploma</Link>.
          </span>
        </div>
      </div>
    </section>
  );
}

// ----- PATH TWO ------------------------------------------------------------

function PathTwo({ active }: { active: boolean }) {
  const ref = useBuildReveal();
  return (
    <section
      id="heal"
      className={`${styles.path} ${styles.pathHeal} ${active ? styles.pathActive : styles.pathHiddenPhone}`}
      aria-labelledby="path2-h"
      ref={ref}
    >
      {/* See PathOne — secondary anchor for /programmes#path-two deep-link. */}
      <span id="path-two" aria-hidden="true" />
      <OrnamentRight variant="rose" />
      <div className={styles.pathInner}>
        <p className={`${styles.pathEyebrow} ${styles.pathEyebrowHeal}`}>
          <span aria-hidden="true" className={styles.eyebrowLineShort} />
          Path two · Self-healing
          <span aria-hidden="true" className={styles.eyebrowLineShort} />
        </p>
        <h2 id="path2-h" className={styles.pathHead}>
          Heal <span className={styles.pathHeadItalicRose}>yourself</span>
        </h2>
        <PathDivider />
        <p className={styles.pathLead}>At your own pace. No plan to practise needed.</p>

        {/* ----- Laptop canvas: 1160 x 430 ----- */}
        <div className={`${styles.canvas} ${styles.canvasP2Lap}`}>
          <MandalaBackdrop
            variant="rose"
            revealClass={styles.fd17}
            style={abs(280, -120, 600, 600, 1160, 430)}
          />
          <svg
            className={styles.lines}
            viewBox="0 0 1160 430"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="p2lap-rose" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1160" y2="430">
                <stop offset="0" stopColor="#EBA9A4" />
                <stop offset=".5" stopColor="#C9605A" />
                <stop offset="1" stopColor="#EBA9A4" />
              </linearGradient>
              <filter id="p2lap-blur" filterUnits="userSpaceOnUse" x="-20" y="-20" width="1200" height="470">
                <feGaussianBlur stdDeviation="5" />
              </filter>
            </defs>

            <g transform="translate(0 12)" opacity=".4">
              <path className={styles.dr5} pathLength="1" d="M20 140 H139" fill="none" stroke="url(#p2lap-rose)" strokeWidth="2" strokeLinecap="round" />
              <path className={styles.dr5} pathLength="1" d="M261 140 C392 140, 384 180, 511 180" fill="none" stroke="url(#p2lap-rose)" strokeWidth="2" strokeLinecap="round" />
              <path className={styles.dr20} pathLength="1" d="M649 180 C776 180, 772 140, 904 140" fill="none" stroke="url(#p2lap-rose)" strokeWidth="2" strokeLinecap="round" />
            </g>
            <g transform="translate(0 -12)" opacity=".22">
              <path className={styles.dr5} pathLength="1" d="M261 140 C392 140, 384 180, 511 180" fill="none" stroke="url(#p2lap-rose)" strokeWidth="2" strokeLinecap="round" />
              <path className={styles.dr20} pathLength="1" d="M649 180 C776 180, 772 140, 904 140" fill="none" stroke="url(#p2lap-rose)" strokeWidth="2" strokeLinecap="round" />
            </g>

            <path className={styles.dr5} pathLength="1" d="M20 140 H139" fill="none" stroke="#D36C67" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#p2lap-blur)" />
            <path className={styles.dr5} pathLength="1" d="M20 140 H139" fill="none" stroke="url(#p2lap-rose)" strokeWidth="2" strokeLinecap="round" />
            <circle cx="20" cy="140" r="5" fill="#D36C67" />

            <path className={styles.dr5} pathLength="1" d="M261 140 C392 140, 384 180, 511 180" fill="none" stroke="#D36C67" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#p2lap-blur)" />
            <path className={styles.dr5} pathLength="1" d="M261 140 C392 140, 384 180, 511 180" fill="none" stroke="url(#p2lap-rose)" strokeWidth="2" strokeLinecap="round" />

            <path className={styles.dr20} pathLength="1" d="M649 180 C776 180, 772 140, 904 140" fill="none" stroke="#D36C67" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#p2lap-blur)" />
            <path className={styles.dr20} pathLength="1" d="M649 180 C776 180, 772 140, 904 140" fill="none" stroke="url(#p2lap-rose)" strokeWidth="2" strokeLinecap="round" />
          </svg>

          <span aria-hidden="true" className={`${styles.gl} ${styles.gl34} ${styles.glRose}`} style={{ offsetPath: "path('M20 140 H261 C392 140, 384 180, 511 180 H649 C776 180, 772 140, 904 140 H1030')" } as React.CSSProperties} />

          {/* Ripples around DECODE awareness medallion */}
          <span aria-hidden="true" className={`${styles.rip} ${styles.ripRose}`} style={abs(139, 79, 122, 122, 1160, 430)} />
          <span aria-hidden="true" className={`${styles.rip} ${styles.ripRose} ${styles.ripDelay}`} style={abs(139, 79, 122, 122, 1160, 430)} />

          <span className={`${styles.pp1}`} style={abs(139, 79, 122, 122, 1160, 430)}>
            <Medallion variant="rose" orbit><IconAwareness /></Medallion>
          </span>
          <span className={`${styles.pp16}`} style={abs(511, 111, 138, 138, 1160, 430)}>
            <Medallion variant="rose" orbit><IconDecode /></Medallion>
          </span>
          <span className={`${styles.pp31}`} style={abs(904, 84, 112, 112, 1160, 430)}>
            <Medallion variant="rose"><IconWorkshops /></Medallion>
          </span>

          <span className={`${styles.label} ${styles.fd2}`} style={labelAbs(50, 240, 300, 1160, 430)}>
            <span className={`${styles.labelKicker} ${styles.labelKickerRose}`}>Discover</span>
            <span className={styles.labelTitle}>Free DECODE session</span>
            <span className={styles.labelSub}>A 2-hour talk · no commitment</span>
            <span className={`${styles.kindPill} ${styles.kindPillRose}`}>Free · start here</span>
            <Link href="/decode#awareness-sessions" className={styles.labelLink}>See the sessions →</Link>
          </span>

          <span className={`${styles.label} ${styles.fd17}`} style={labelAbs(430, 290, 300, 1160, 430)}>
            <span className={`${styles.labelKicker} ${styles.labelKickerRose}`}>Understand</span>
            <span className={styles.labelTitleBig}>DECODE</span>
            <span className={styles.labelSub}>Levels 1 to 4 · 7 days</span>
            <Link href="/decode" className={styles.labelLink}>Explore DECODE →</Link>
          </span>

          <span className={`${styles.label} ${styles.fd32}`} style={labelAbs(810, 232, 300, 1160, 430)}>
            <span className={`${styles.labelKicker} ${styles.labelKickerRose}`}>Go deeper</span>
            <span className={styles.labelTitle}>Workshops &amp; retreats</span>
            <span className={styles.labelSub}>Family Constellation, Hidden Colors and more</span>
            <Link href="/workshops" className={styles.labelLink}>See all workshops →</Link>
          </span>
        </div>

        {/* ----- Phone canvas: 346 x 424 ----- */}
        <div className={`${styles.canvas} ${styles.canvasP2Phone}`}>
          <MandalaBackdrop
            variant="rose"
            revealClass={styles.fd17}
            style={abs(114, 28, 360, 360, 346, 424)}
          />
          <svg
            className={styles.lines}
            viewBox="0 0 346 424"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="p2ph-rose" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="346" y2="424">
                <stop offset="0" stopColor="#EBA9A4" />
                <stop offset=".5" stopColor="#C9605A" />
                <stop offset="1" stopColor="#EBA9A4" />
              </linearGradient>
              <filter id="p2ph-blur" filterUnits="userSpaceOnUse" x="-20" y="-20" width="386" height="464">
                <feGaussianBlur stdDeviation="5" />
              </filter>
            </defs>

            <g transform="translate(5 9)" opacity=".4">
              <path className={styles.dr5} pathLength="1" d="M44 98 C44 136, 294 120, 294 158" fill="none" stroke="url(#p2ph-rose)" strokeWidth="2" strokeLinecap="round" />
              <path className={styles.dr20} pathLength="1" d="M294 258 C294 296, 44 280, 44 318" fill="none" stroke="url(#p2ph-rose)" strokeWidth="2" strokeLinecap="round" />
            </g>

            <path className={styles.dr5} pathLength="1" d="M44 98 C44 136, 294 120, 294 158" fill="none" stroke="#D36C67" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#p2ph-blur)" />
            <path className={styles.dr5} pathLength="1" d="M44 98 C44 136, 294 120, 294 158" fill="none" stroke="url(#p2ph-rose)" strokeWidth="2" strokeLinecap="round" />

            <path className={styles.dr20} pathLength="1" d="M294 258 C294 296, 44 280, 44 318" fill="none" stroke="#D36C67" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" filter="url(#p2ph-blur)" />
            <path className={styles.dr20} pathLength="1" d="M294 258 C294 296, 44 280, 44 318" fill="none" stroke="url(#p2ph-rose)" strokeWidth="2" strokeLinecap="round" />
          </svg>

          <span aria-hidden="true" className={`${styles.gl} ${styles.gl34} ${styles.glRose}`} style={{ offsetPath: "path('M44 98 C44 136, 294 120, 294 158 V258 C294 296, 44 280, 44 318')" } as React.CSSProperties} />

          <span aria-hidden="true" className={`${styles.rip} ${styles.ripRose}`} style={abs(0, 8, 88, 88, 346, 424)} />
          <span aria-hidden="true" className={`${styles.rip} ${styles.ripRose} ${styles.ripDelay}`} style={abs(0, 8, 88, 88, 346, 424)} />

          <span className={`${styles.pp1}`} style={abs(0, 8, 88, 88, 346, 424)}>
            <Medallion variant="rose" orbit><IconAwareness /></Medallion>
          </span>
          <span className={`${styles.pp16}`} style={abs(242, 156, 104, 104, 346, 424)}>
            <Medallion variant="rose" orbit><IconDecode /></Medallion>
          </span>
          <span className={`${styles.pp31}`} style={abs(0, 318, 88, 88, 346, 424)}>
            <Medallion variant="rose"><IconWorkshops /></Medallion>
          </span>

          <span className={`${styles.label} ${styles.labelLeft} ${styles.fd2}`} style={labelAbs(108, 2, 238, 346, 424)}>
            <span className={`${styles.labelKicker} ${styles.labelKickerRose}`}>Discover</span>
            <span className={styles.labelTitleSmall}>Free DECODE session</span>
            <span className={styles.labelSub}>2-hour talk · no commitment</span>
            <Link href="/decode#awareness-sessions" className={styles.labelLink}>See sessions →</Link>
          </span>

          <span className={`${styles.label} ${styles.labelRight} ${styles.fd17}`} style={labelAbs(0, 170, 226, 346, 424)}>
            <span className={`${styles.labelKicker} ${styles.labelKickerRose}`}>Understand</span>
            <span className={styles.labelTitleSmall}>DECODE</span>
            <span className={styles.labelSub}>Levels 1 to 4 · 7 days</span>
            <Link href="/decode" className={styles.labelLink}>Explore →</Link>
          </span>

          <span className={`${styles.label} ${styles.labelLeft} ${styles.fd32}`} style={labelAbs(108, 318, 238, 346, 424)}>
            <span className={`${styles.labelKicker} ${styles.labelKickerRose}`}>Go deeper</span>
            <span className={styles.labelTitleSmall}>Workshops &amp; retreats</span>
            <span className={styles.labelSub}>Family Constellation and more</span>
            <Link href="/workshops" className={styles.labelLink}>See all →</Link>
          </span>
        </div>

        {/* Phone-only row list for Path Two — DECODE + Workshops. */}
        <div className={styles.phoneRows}>
          <p className={styles.phoneLead}>
            For your own healing. These do not certify you as a therapist.
          </p>
          <Link href="/decode" className={`${styles.phoneRow} ${styles.phoneRowRose}`}>
            <span aria-hidden="true" className={`${styles.phoneMed} ${styles.phoneMedRose}`}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#A84B45" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21c-4-3-8-6.5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 10c0 4.5-4 8-8 11z" /><path d="M12 7.5V21" /></svg>
            </span>
            <span className={styles.phoneRowText}>
              <span className={`${styles.phonePill} ${styles.phonePillRose}`}>Free · start here</span>
              <b className={styles.phoneRowTitle}>DECODE</b>
              <span className={styles.phoneRowMeta}>The science of the subconscious, for self-healing</span>
            </span>
            <span aria-hidden="true" className={styles.phoneChev}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#B8925A" strokeWidth="2" strokeLinecap="round"><path d="M9 6l6 6-6 6" /></svg>
            </span>
          </Link>
          <Link href="/workshops" className={styles.phoneRow}>
            <span aria-hidden="true" className={`${styles.phoneMed} ${styles.phoneMedRose}`}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#A84B45" strokeWidth="1.6" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2" /></svg>
            </span>
            <span className={styles.phoneRowText}>
              <b className={styles.phoneRowTitle}>Workshops &amp; retreats</b>
              <span className={styles.phoneRowMeta}>Family Constellation, Hidden Colors, The Quest and more</span>
            </span>
            <span aria-hidden="true" className={styles.phoneChev}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#B8925A" strokeWidth="2" strokeLinecap="round"><path d="M9 6l6 6-6 6" /></svg>
            </span>
          </Link>
        </div>

        <div className={styles.pathCta}>
          <Link href="/decode#awareness-sessions" className="btn--p3-out">See free DECODE sessions →</Link>
          <span className={styles.pathCtaNote}>
            Many also take <Link href="/hypnotherapy/level-1" className={styles.inlineLink}>Hypnotherapy Level 1</Link> for their own growth.
          </span>
        </div>
      </div>
    </section>
  );
}

// ----- Helpers -------------------------------------------------------------

// Position an absolute element using the reference's pixel coords expressed
// as percentages of the canvas viewBox. Ensures medallions/labels scale with
// the canvas rather than staying at fixed px.
function abs(x: number, y: number, w: number, h: number, vbW: number, vbH: number): React.CSSProperties {
  return {
    position: "absolute",
    left: `${(x / vbW) * 100}%`,
    top: `${(y / vbH) * 100}%`,
    width: `${(w / vbW) * 100}%`,
    height: `${(h / vbH) * 100}%`,
  };
}

// Label positions use percentage x/y but text stays at its natural height.
function labelAbs(x: number, y: number, w: number, vbW: number, vbH: number): React.CSSProperties {
  return {
    position: "absolute",
    left: `${(x / vbW) * 100}%`,
    top: `${(y / vbH) * 100}%`,
    width: `${(w / vbW) * 100}%`,
  };
}

// Decorative ornament rings behind each path section (matches the dotted rings
// at the top-left / top-right of the reference sections).
function OrnamentLeft({ variant }: { variant: "gold" | "rose" }) {
  const stroke = variant === "gold" ? "#C9A878" : "#D36C67";
  const opacity = variant === "gold" ? ".45" : ".35";
  return (
    <svg className={styles.ornamentL} viewBox="0 0 520 520" aria-hidden="true">
      <circle cx="260" cy="260" r="258" fill="none" stroke={stroke} strokeOpacity={opacity} strokeDasharray="1 8" />
      <circle cx="260" cy="260" r="200" fill="none" stroke={stroke} strokeOpacity=".3" />
    </svg>
  );
}
function OrnamentRight({ variant }: { variant: "gold" | "rose" }) {
  const stroke = variant === "gold" ? "#C9A878" : "#D36C67";
  const opacity = variant === "gold" ? ".45" : ".35";
  return (
    <svg className={styles.ornamentR} viewBox="0 0 520 520" aria-hidden="true">
      <circle cx="260" cy="260" r="258" fill="none" stroke={stroke} strokeOpacity={opacity} strokeDasharray="1 8" />
      <circle cx="260" cy="260" r="200" fill="none" stroke={stroke} strokeOpacity=".22" />
    </svg>
  );
}
