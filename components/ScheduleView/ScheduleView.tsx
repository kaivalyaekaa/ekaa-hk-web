"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import type { Programme, ProgrammeFamily, Session } from "@/lib/types";
import {
  formatTimeRange,
  sessionEarliestDate,
  sessionEvent,
  sessionFeePill,
  sessionLatestDate,
  sessionLocation,
  sessionParticipants,
} from "@/lib/sessions";
import { programmeId } from "@/lib/programmes";
import { whatsappAttrs, whatsappEnabled, whatsappHref, whatsappLabel } from "@/lib/whatsapp";
import { InterestForm } from "@/components/InterestForm/InterestForm";
import {
  assignLanes,
  compactDateLines,
  daysBetween,
  fmtRange,
  hkTodayIso,
  modesLabel,
  monthOf,
  slotsOf,
  splitPlace,
  tileParts,
  whenLines,
} from "@/lib/schedule";
import type { ScheduleItem, YearMonth } from "@/lib/schedule";
import { CalendarSheet, ScheduleCalendar } from "./ScheduleCalendar";
import styles from "./ScheduleView.module.css";

// Upcoming Programs — docs/design/upcoming/UPCOMING_BRIEF.md.
//
// Two views of the same list, Cards (the default) and Table. The calendar is
// not a view: from 1280px it is a panel that stays beside the list while the
// page scrolls; below that a "Calendar" button floats above the bottom bar
// and opens the same calendar as a sheet. Picking a date shows that date's
// programs inside the calendar. Only the programme chips filter the list.
//
// Nothing about seats is shown unless a session carries a real limit in
// `participantsText` ("Up to 20"); "Not Limited" is left out.

type Props = {
  sessions: Session[];
  programmes: Programme[];
  programmeFamilies: ProgrammeFamily[];
  /** Today in Hong Kong as the server saw it, so the first paint and the
      server HTML agree. The browser's own date takes over after mount. */
  today: string;
};

type View = "cards" | "table";

const FAMILY_ORDER = ["hypnotherapy", "decode", "tasso", "born-again", "workshops"];
const PAGE_CARDS = 6;     // fills one, two and three columns evenly
const PAGE_TABLE = 8;
const VIEW_KEY = "ekaa-schedule-view";
const FORM_HEADING = "Tell us what you\u2019re interested in";

// ---- icons -----------------------------------------------------------------

type IconProps = { size?: number; stroke?: number };
const svgProps = (size: number, stroke: number) => ({
  width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
  strokeWidth: stroke, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true,
});
const IconCalendar = ({ size = 18, stroke = 1.9 }: IconProps) => (
  <svg {...svgProps(size, stroke)}><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
);
const IconCards = ({ size = 16, stroke = 1.9 }: IconProps) => (
  <svg {...svgProps(size, stroke)}><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>
);
const IconRows = ({ size = 16, stroke = 1.9 }: IconProps) => (
  <svg {...svgProps(size, stroke)}><path d="M3 6h18M3 12h18M3 18h18" /></svg>
);
const IconPin = ({ size = 16, stroke = 1.6 }: IconProps) => (
  <svg {...svgProps(size, stroke)}><path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11z" /><circle cx="12" cy="10" r="2.6" /></svg>
);
const IconUser = ({ size = 16, stroke = 1.6 }: IconProps) => (
  <svg {...svgProps(size, stroke)}><circle cx="12" cy="8.5" r="4" /><path d="M4.5 20c1-4 4-5.5 7.5-5.5s6.500 1.500 7.500 5.500" /></svg>
);
const IconPeople = ({ size = 16, stroke = 1.6 }: IconProps) => (
  <svg {...svgProps(size, stroke)}><circle cx="9" cy="8.5" r="3.5" /><path d="M2.5 20c.8-3.600 3.300-5 6.500-5s5.700 1.400 6.500 5" /><path d="M16 5.200a3.500 3.500 0 0 1 0 6.600M18.500 15.400c1.600.700 2.600 2.200 3 4.600" /></svg>
);
const IconDown = ({ size = 15, stroke = 2.3 }: IconProps) => (
  <svg {...svgProps(size, stroke)}><path d="M6 9l6 6 6-6" /></svg>
);

// ---- the parts of one program ----------------------------------------------

function Tile({ item }: { item: ScheduleItem }) {
  const t = tileParts(item.first, item.last, item.slots.length);
  return (
    <div className={styles.tile} aria-hidden="true">
      <span className={`${styles.tileMon} ${t.month.length > 3 ? styles.tileMonLong : ""}`}>{t.month}</span>
      <span className={`${styles.tileNum} ${item.first === item.last ? "" : styles.tileNumRange}`}>{t.nums}</span>
      <span className={styles.tileFoot}>{t.foot}</span>
    </div>
  );
}

/** "10 am – 6 pm · On-site": each part stays on one line, breaks fall between parts. */
function Dots({ parts }: { parts: string[] }) {
  return (
    <>
      {parts.map((part, i) => (
        <span key={i}>{i > 0 && " · "}<span className={styles.nowrap}>{part}</span></span>
      ))}
    </>
  );
}

function When({ item, className }: { item: ScheduleItem; className: string }) {
  const w = whenLines(item.slots, formatTimeRange);
  return (
    <>
      <p className={className}><Dots parts={w.head} /></p>
      {w.lines.map((line) => (
        <p key={line.label} className={className}><strong>{line.label}</strong> · <Dots parts={line.parts} /></p>
      ))}
    </>
  );
}

function Venue({ item }: { item: ScheduleItem }) {
  const place = splitPlace(item.location);
  return (
    <p className={styles.metaLine}>
      <span className={styles.metaIcon}><IconPin /></span>
      <span className={styles.metaText}><strong>{place.head}</strong>{place.rest}</span>
    </p>
  );
}

function Seats({ item }: { item: ScheduleItem }) {
  if (!item.seats) return null;
  return (
    <p className={styles.metaLine}>
      <span className={styles.metaIcon}><IconPeople /></span>
      <span className={styles.metaText}>{item.seats}</span>
    </p>
  );
}

function Trainer({ item }: { item: ScheduleItem }) {
  if (!item.trainer) return null;
  return (
    <p className={styles.trainer}>
      <span className={styles.metaIcon}><IconUser /></span>
      <span className={styles.metaText}>{item.trainer}</span>
    </p>
  );
}

function Fee({ item }: { item: ScheduleItem }) {
  if (!item.fee) return null;
  return <span className={item.fee.kind === "free" ? styles.feeFree : styles.fee}>{item.fee.text}</span>;
}

function Action({ item, onEnquire, twoLines }: { item: ScheduleItem; onEnquire: (item: ScheduleItem) => void; twoLines?: boolean }) {
  if (item.closed) {
    return <span className={`${styles.closed} ${twoLines ? styles.closedTwo : ""}`}>Registration closed</span>;
  }
  return (
    <a href={item.enquireHref} className={styles.enquire} onClick={() => onEnquire(item)}>
      Enquire<span className="sr-only">: {item.title}, {fmtRange(item.first, item.last, true)}</span>
    </a>
  );
}

function Kicker({ item, dot }: { item: ScheduleItem; dot?: boolean }) {
  if (!item.familyLabel) return null;
  return (
    <span className={styles.kicker}>
      {dot && <span className={styles.kickerDot} aria-hidden="true" />}
      {item.familyLabel}
    </span>
  );
}

// ---- main ------------------------------------------------------------------

export function ScheduleView({ sessions, programmes, programmeFamilies, today: serverToday }: Props) {
  // Composite id → names. Keyed on programmeId, not the bare slug:
  // Hypnotherapy and DECODE both have a `level-1`.
  const programmeMeta = useMemo(() => {
    const labels: Record<string, string> = {};
    programmeFamilies.forEach((f) => { labels[f.slug] = f.navLabel; });
    const map = new Map<string, { fullName: string; family: string; label: string }>();
    programmes.forEach((p) => {
      map.set(programmeId(p), { fullName: p.fullName, family: p.family, label: labels[p.family] ?? p.family });
    });
    // Workshops live in content/workshops.ts; their sessions carry
    // `workshops/<slug>` ids.
    sessions.forEach((s) => {
      if (!map.has(s.programme) && s.programme.startsWith("workshops/")) {
        map.set(s.programme, { fullName: s.event ?? s.programme.slice("workshops/".length), family: "workshops", label: "Workshops" });
      }
    });
    return map;
  }, [programmes, programmeFamilies, sessions]);

  const [today, setToday] = useState(serverToday);
  useEffect(() => {
    const now = hkTodayIso();
    setToday((prev) => (prev === now ? prev : now));
  }, []);

  // Every upcoming program, earliest first, with its calendar line.
  const items = useMemo<ScheduleItem[]>(() => {
    const upcoming = sessions
      .filter((s) => s.published && sessionEarliestDate(s) >= today)
      .sort((a, b) => sessionEarliestDate(a).localeCompare(sessionEarliestDate(b)));
    const base = upcoming.map((s) => {
      const meta = programmeMeta.get(s.programme) ?? { fullName: s.programme, family: "", label: "" };
      const slots = slotsOf(s);
      const days = Array.from(new Set(slots.flatMap((slot) => daysBetween(slot.dateStart, slot.dateEnd)))).sort();
      const seats = String(sessionParticipants(s));
      const params = new URLSearchParams();
      params.set("p", s.programme);
      params.set("s", s.id);
      params.set("d", slots[0].dateStart);
      const item: ScheduleItem = {
        id: s.id,
        session: s,
        family: meta.family,
        familyLabel: meta.label,
        title: sessionEvent(s, meta.fullName),
        slots,
        first: sessionEarliestDate(s),
        last: sessionLatestDate(s),
        days,
        lane: 0,
        location: sessionLocation(s),
        trainer: s.trainer && s.trainer.trim() ? s.trainer.trim() : null,
        fee: sessionFeePill(s),
        seats: seats && seats !== "Not Limited" ? seats : null,
        closed: Boolean(s.registrationClosed),
        enquireHref: `#interest-form?${params.toString()}`,
      };
      return item;
    });
    const lanes = assignLanes(base);
    return base.map((item) => ({ ...item, lane: lanes.get(item.id) ?? 0 }));
  }, [sessions, programmeMeta, today]);

  // Programme chips: only the families that have a date.
  const families = useMemo(() => {
    const labels = new Map<string, string>();
    items.forEach((item) => { if (item.family) labels.set(item.family, item.familyLabel); });
    return FAMILY_ORDER.filter((f) => labels.has(f)).map((f) => ({ slug: f, label: labels.get(f) as string }));
  }, [items]);
  const [familyChoice, setFamilyChoice] = useState("all");
  const family = families.some((f) => f.slug === familyChoice) ? familyChoice : "all";
  const visible = useMemo(() => (family === "all" ? items : items.filter((item) => item.family === family)), [items, family]);

  // View: Cards first; a visitor's last choice is remembered on this device.
  const [view, setView] = useState<View>("cards");
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(VIEW_KEY);
      if (saved === "table" || saved === "cards") setView(saved);
    } catch { /* storage can be blocked; Cards it is */ }
  }, []);
  const chooseView = (next: View) => {
    setView(next);
    try { window.localStorage.setItem(VIEW_KEY, next); } catch { /* not remembered, still works */ }
  };

  const [showAll, setShowAll] = useState(false);
  const pageSize = view === "cards" ? PAGE_CARDS : PAGE_TABLE;
  const shown = showAll ? visible : visible.slice(0, pageSize);
  const canShowMore = !showAll && visible.length > shown.length;

  // Calendar. Until the visitor picks, the picked date is the first date
  // that has a program, and the month shown is that date's month.
  const [pickedChoice, setPickedChoice] = useState<string | null>(null);
  const picked = pickedChoice && visible.some((item) => item.days.includes(pickedChoice)) ? pickedChoice : visible[0]?.first ?? null;
  const [monthChoice, setMonthChoice] = useState<YearMonth | null>(null);
  const month = monthChoice ?? monthOf(picked ?? today);

  const chooseFamily = (slug: string) => {
    setFamilyChoice(slug);
    setPickedChoice(null);
    setMonthChoice(null);
    setShowAll(false);
  };

  // Phone table: one row open at a time.
  const [openRow, setOpenRow] = useState<string | null>(null);

  // Sheet (below 1280px) and the form that sits behind a button below 1100px.
  const [sheetOpen, setSheetOpen] = useState(false);
  const closeSheet = useCallback(() => setSheetOpen(false), []);
  const pillRef = useRef<HTMLButtonElement>(null);
  const [formOpen, setFormOpen] = useState(false);

  // Enquire: show the form, bring it into view and put the cursor in it.
  // The link itself is a plain #interest-form?… anchor, so the form's own
  // `hashchange` listener fills in the session it is about.
  const [enquired, setEnquired] = useState<ScheduleItem | null>(null);
  const formTimer = useRef<number | null>(null);
  const goToForm = useCallback(() => {
    setFormOpen(true);
    if (formTimer.current) window.clearTimeout(formTimer.current);
    formTimer.current = window.setTimeout(() => {
      const section = document.getElementById("interest-form");
      if (!section) return;
      // Below 1100px the form opens under its button: land on the form
      // itself, not on the "No date that suits you?" heading above it.
      const form = document.getElementById("band-form");
      const target = form && window.matchMedia("(max-width: 1099.98px)").matches ? form : section;
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
      section.querySelector<HTMLElement>("select, input:not([type=hidden]):not([tabindex='-1'])")?.focus({ preventScroll: true });
    }, 80);
  }, []);
  useEffect(() => () => { if (formTimer.current) window.clearTimeout(formTimer.current); }, []);
  const onEnquire = useCallback((item: ScheduleItem) => {
    setEnquired(item);
    setSheetOpen(false);
    goToForm();
  }, [goToForm]);

  // Arriving with an Enquire link already in the address.
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash.startsWith("#interest-form")) return;
    const q = hash.indexOf("?");
    const id = q >= 0 ? new URLSearchParams(hash.slice(q + 1)).get("s") : null;
    const item = id ? items.find((i) => i.id === id) : undefined;
    if (item) setEnquired(item);
    goToForm();
    // Once, on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // "Which programme?" — the families, plus the exact program an Enquire
  // button was pressed on, so the visitor sees what they asked about.
  const dropdown = useMemo(() => {
    const options: Array<{ value: string; label: string }> = programmeFamilies
      .filter((f) => f.published)
      .map((f) => ({ value: f.slug as string, label: f.navLabel }));
    if (enquired) {
      options.unshift({ value: enquired.session.programme, label: `${enquired.title} · ${fmtRange(enquired.first, enquired.last, false)}` });
    }
    options.push({ value: "", label: "Not sure yet" });
    return { label: "Which programme?", options };
  }, [programmeFamilies, enquired]);

  const hasAny = items.length > 0;

  const whatsappButton = (
    <a
      href={whatsappHref()}
      {...whatsappAttrs()}
      className={whatsappEnabled() ? `btn--p3-wa ${styles.waBtn}` : `btn--p3-out ${styles.waBtn}`}
    >
      {whatsappEnabled() && (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.53.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.38-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35z" />
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.87 9.87 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2z" />
        </svg>
      )}
      {whatsappLabel()}
    </a>
  );

  const calendar = (variant: "panel" | "sheet" | "plain", headingId: string) => (
    <ScheduleCalendar
      items={visible}
      month={month}
      onMonth={setMonthChoice}
      picked={picked}
      onPick={setPickedChoice}
      today={today}
      variant={variant}
      onEnquire={onEnquire}
      headingId={headingId}
    />
  );

  return (
    <div className={styles.page}>
      <div className={styles.listScope}>
        {/* ---- title, programme chips, view switch ---- */}
        <section className={styles.hero} aria-labelledby="sched-h1">
          <div className={styles.art} aria-hidden="true">
            <span className={styles.artPic}>
              <Image
                src="/assets/media/hk-banner-2000.webp"
                alt=""
                fill
                priority
                sizes="(min-width: 1680px) 1260px, (min-width: 1100px) 990px, (min-width: 700px) 1290px, 840px"
                className={styles.artImg}
              />
            </span>
            <span className={styles.artFade} />
          </div>
          <div className={styles.heroText}>
            <p className={styles.eyebrow}>Event calendar</p>
            <h1 id="sched-h1" className={styles.h1}>Upcoming <em>Programs</em></h1>

            {hasAny ? (
              <div className={styles.controls}>
                {families.length > 1 && (
                  <div className={styles.chips} role="group" aria-label="Filter by programme">
                    <button type="button" className={styles.chip} aria-pressed={family === "all"} onClick={() => chooseFamily("all")}>All</button>
                    {families.map((f) => (
                      <button key={f.slug} type="button" className={`${styles.fam} ${styles.chip}`} data-fam={f.slug} aria-pressed={family === f.slug} onClick={() => chooseFamily(f.slug)}>
                        <span className={styles.chipDot} aria-hidden="true" />
                        {f.label}
                      </button>
                    ))}
                  </div>
                )}
                <div className={styles.seg} role="group" aria-label="View">
                  <button type="button" className={styles.segBtn} aria-pressed={view === "cards"} onClick={() => chooseView("cards")}><IconCards />Cards</button>
                  <button type="button" className={styles.segBtn} aria-pressed={view === "table"} onClick={() => chooseView("table")}><IconRows />Table</button>
                </div>
              </div>
            ) : (
              <>
                <h2 className={styles.emptyTitle}>No dates yet</h2>
                <p className={styles.emptyLine}>
                  Hong Kong dates for the coming months will be announced soon. Leave your
                  details below and we&rsquo;ll be in touch as batches open.
                </p>
              </>
            )}
          </div>
        </section>

        {hasAny && (
          <>
            {/* ---- the list, and the calendar panel beside it from 1280px ---- */}
            <section className={styles.body} aria-labelledby="sch-h">
              <div className={styles.list}>
                <div className={styles.listHead}>
                  <h2 id="sch-h" className={styles.listTitle}>Upcoming dates</h2>
                  <span className={styles.count} aria-label={`${visible.length} ${visible.length === 1 ? "date" : "dates"}`}>{visible.length}</span>
                </div>

                {view === "cards" ? (
                  <ul className={styles.cards}>
                    {shown.map((item) => (
                      <li key={item.id} className={styles.cardItem}>
                        <article className={`${styles.fam} ${styles.card}`} data-fam={item.family}>
                          <div className={styles.cardTop}>
                            <Tile item={item} />
                            <div className={styles.cardMain}>
                              <div className={styles.cardKick}><Kicker item={item} /><Fee item={item} /></div>
                              <h3 className={styles.cardTitle}>
                                {item.title}
                                <span className="sr-only">, {fmtRange(item.first, item.last, true)}</span>
                              </h3>
                              <When item={item} className={styles.when} />
                            </div>
                          </div>
                          <Venue item={item} />
                          <Seats item={item} />
                          <div className={styles.cardFoot}>
                            <Trainer item={item} />
                            <Action item={item} onEnquire={onEnquire} />
                          </div>
                        </article>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <>
                    {/* Table for a wide list: Date, Program (trainer under it), Location, Fee, Enquire. */}
                    <div className={styles.tableWide} role="table" aria-label="Upcoming dates">
                      <div className={styles.thead} role="row">
                        <span className={`${styles.th} ${styles.cDate}`} role="columnheader">Date</span>
                        <span className={`${styles.th} ${styles.cProg}`} role="columnheader">Program</span>
                        <span className={`${styles.th} ${styles.cLoc}`} role="columnheader">Location</span>
                        <span className={`${styles.th} ${styles.cFee}`} role="columnheader">Fee</span>
                        <span className={`${styles.th} ${styles.cAct}`} role="columnheader"><span className="sr-only">Enquire</span></span>
                      </div>
                      {shown.map((item) => (
                        <div key={item.id} className={`${styles.fam} ${styles.trow}`} data-fam={item.family} role="row">
                          <div className={styles.cDate} role="cell">
                            <p className={styles.tDate}>{fmtRange(item.first, item.last, item.slots.length === 1)}</p>
                            <When item={item} className={styles.tSmall} />
                          </div>
                          <div className={styles.cProg} role="cell">
                            <Kicker item={item} dot />
                            <p className={styles.tTitle}>{item.title}</p>
                            {item.trainer && (
                              <p className={styles.tTrainer}><span className={styles.metaIcon}><IconUser size={15} /></span><span className={styles.metaText}>{item.trainer}</span></p>
                            )}
                          </div>
                          <div className={styles.cLoc} role="cell">
                            <Venue item={item} />
                            <Seats item={item} />
                          </div>
                          <div className={styles.cFee} role="cell"><Fee item={item} /></div>
                          <div className={styles.cAct} role="cell"><Action item={item} onEnquire={onEnquire} twoLines /></div>
                        </div>
                      ))}
                    </div>

                    {/* Table for a narrow list (phone): Date, Program, Fee. A row opens for the rest. */}
                    <div className={styles.tableCompact}>
                      <div className={styles.cthead} aria-hidden="true">
                        <span>Date</span><span>Program</span><span>Fee</span>
                      </div>
                      <ul className={styles.crows}>
                        {shown.map((item) => {
                          const open = openRow === item.id;
                          return (
                            <li key={item.id} className={`${styles.fam} ${styles.crow}`} data-fam={item.family}>
                              <h3 className={styles.crowHead}>
                                <button type="button" className={styles.crowBtn} aria-expanded={open} aria-controls={`row-${item.id}`} onClick={() => setOpenRow(open ? null : item.id)}>
                                  <span className={styles.crDate}>
                                    {compactDateLines(item.first, item.last).map((line) => (
                                      <span key={line} className={styles.crDay}>{line}</span>
                                    ))}
                                    <span className={styles.crWd}>{tileParts(item.first, item.last, item.slots.length).foot}</span>
                                  </span>
                                  <span className={styles.crProg}>
                                    <Kicker item={item} dot />
                                    <span className={styles.crTitle}>{item.title}</span>
                                    <span className={styles.crPlace}>{splitPlace(item.location).head} · <span className={styles.nowrap}>{modesLabel(item.slots)}</span></span>
                                    {item.closed && <span className={styles.crClosed}>Registration closed</span>}
                                  </span>
                                  <span className={styles.crFee}>
                                    <Fee item={item} />
                                    <span className={styles.crChev} aria-hidden="true"><IconDown /></span>
                                  </span>
                                </button>
                              </h3>
                              <div id={`row-${item.id}`} className={styles.crMore} hidden={!open}>
                                <When item={item} className={styles.when} />
                                <Venue item={item} />
                                <Seats item={item} />
                                <div className={styles.cardFoot}>
                                  <Trainer item={item} />
                                  <Action item={item} onEnquire={onEnquire} />
                                </div>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </>
                )}

                {canShowMore && (
                  <p className={styles.showAllWrap}>
                    <button type="button" className={styles.showAll} onClick={() => setShowAll(true)}>
                      Show all {visible.length} dates<IconDown size={14} stroke={2.4} />
                    </button>
                  </p>
                )}
              </div>

              <aside className={styles.panel} aria-label="Calendar">
                {calendar("panel", "cal-panel-h")}
              </aside>
            </section>

            {/* ---- below 1280px: the floating Calendar button and its sheet.
                 It floats over the list only and comes to rest under it. ---- */}
            <div className={styles.dock}>
              <button type="button" ref={pillRef} className={styles.pill} aria-haspopup="dialog" onClick={() => setSheetOpen(true)}>
                <IconCalendar />Calendar
              </button>
            </div>
            <CalendarSheet open={sheetOpen} onClose={closeSheet} returnFocus={pillRef}>
              {calendar("sheet", "cal-sheet-h")}
            </CalendarSheet>
          </>
        )}
      </div>

      {hasAny ? (
        <>
          {/* ---- no date that suits you: form and WhatsApp ---- */}
          <section id="interest-form" className={styles.band} aria-labelledby="band-h">
            <div className={styles.bandInner}>
              <div className={styles.bandIntro}>
                <h2 id="band-h" className={styles.bandTitle}>No date that suits you?</h2>
                <p className={styles.bandLine}>
                  Leave your details and we&rsquo;ll tell you when the next batch opens.
                </p>
                <div className={styles.bandBtns}>
                  <button type="button" className={`btn--p3 ${styles.formToggle}`} aria-expanded={formOpen} aria-controls="band-form" onClick={() => setFormOpen((o) => !o)}>
                    {FORM_HEADING}<IconDown />
                  </button>
                  {whatsappButton}
                </div>
              </div>
              <div id="band-form" className={`${styles.bandForm} ${formOpen ? styles.bandFormOpen : ""}`}>
                <InterestForm sourcePage="/schedule" heading={FORM_HEADING} dropdown={dropdown} withMessage variant="band" />
              </div>
            </div>
          </section>
        </>
      ) : (
        /* ---- no dates yet: an empty month and the form ---- */
        <section className={styles.emptyBody}>
          <div className={styles.emptyCal}>{calendar("plain", "cal-empty-h")}</div>
          <div id="interest-form" className={styles.emptyForm}>
            <InterestForm sourcePage="/schedule" heading={FORM_HEADING} dropdown={dropdown} withMessage variant="flush" />
          </div>
        </section>
      )}
    </div>
  );
}
