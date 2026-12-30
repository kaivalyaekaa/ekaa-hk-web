"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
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
  compactSlotDates,
  daysBetween,
  fmtRange,
  fmtRangeYear,
  hkTodayIso,
  leadParts,
  modesLabel,
  monthOf,
  slotRows,
  slotsOf,
  splitPlace,
} from "@/lib/schedule";
import type { ScheduleItem, YearMonth } from "@/lib/schedule";
import { CalendarSheet, ScheduleCalendar } from "./ScheduleCalendar";
import styles from "./ScheduleView.module.css";

// Training Schedule (/schedule; called "Upcoming Programs" until 30 Dec
// 2026) — docs/design/upcoming/UPCOMING_BRIEF.md.
//
// Two views of the same list, Cards (the default) and Table. The calendar is
// not a view: on every screen a "Calendar" button floats at the bottom of the
// list. On phone and tablet a tap opens the calendar as a sheet. On laptop
// and desktop the calendar opens above the button when the mouse moves over
// it, and a click keeps it open. Picking a date there shows that date's
// programs. Only the programme chips filter the list.
//
// Every program shows its dates slot by slot (so split dates are never
// folded into one range), its location, trainer, seats and fee — whatever
// the session carries. Nothing is made up when a field is empty.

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
const IconPin = ({ size = 15, stroke = 1.6 }: IconProps) => (
  <svg {...svgProps(size, stroke)}><path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11z" /><circle cx="12" cy="10" r="2.6" /></svg>
);
const IconUser = ({ size = 15, stroke = 1.6 }: IconProps) => (
  <svg {...svgProps(size, stroke)}><circle cx="12" cy="8.5" r="4" /><path d="M4.5 20c1-4 4-5.5 7.5-5.5s6.5 1.5 7.5 5.5" /></svg>
);
const IconPeople = ({ size = 15, stroke = 1.6 }: IconProps) => (
  <svg {...svgProps(size, stroke)}><circle cx="9" cy="8.5" r="3.5" /><path d="M2.5 20c.8-3.6 3.3-5 6.5-5s5.7 1.4 6.5 5" /><path d="M16 5.2a3.5 3.5 0 0 1 0 6.6M18.5 15.4c1.6.7 2.6 2.2 3 4.6" /></svg>
);
const IconDown = ({ size = 15, stroke = 2.3 }: IconProps) => (
  <svg {...svgProps(size, stroke)}><path d="M6 9l6 6 6-6" /></svg>
);

// ---- the parts of one program ----------------------------------------------

function Kicker({ item }: { item: ScheduleItem }) {
  if (!item.familyLabel) return null;
  return (
    <span className={styles.kicker}>
      <span className={styles.kickerDot} aria-hidden="true" />
      {item.familyLabel}
    </span>
  );
}

/** Date (or Slot 1, Slot 2 …), Location, Trainer, Seats — label and value. */
function Facts({ item }: { item: ScheduleItem }) {
  const rows = slotRows(item.slots, formatTimeRange);
  const place = splitPlace(item.location);
  return (
    <dl className={styles.facts}>
      {rows.map((row, i) => (
        <div key={i} className={styles.fact}>
          <dt>{row.label ?? "Date"}</dt>
          <dd>
            <span className={styles.factMain}>{row.date}</span>
            <span className={styles.factSub}>{row.time} · <span className={styles.nowrap}>{row.mode}</span></span>
          </dd>
        </div>
      ))}
      <div className={styles.fact}><dt>Location</dt><dd><strong>{place.head}</strong>{place.rest}</dd></div>
      {item.trainer && <div className={styles.fact}><dt>Trainer</dt><dd>{item.trainer}</dd></div>}
      {item.seats && <div className={styles.fact}><dt>Seats</dt><dd>{item.seats}</dd></div>}
    </dl>
  );
}

function Action({ item, onEnquire, solid, twoLines }: { item: ScheduleItem; onEnquire: (item: ScheduleItem) => void; solid?: boolean; twoLines?: boolean }) {
  if (item.closed) {
    return <span className={`${styles.closed} ${twoLines ? styles.closedTwo : ""}`}>Registration closed</span>;
  }
  return (
    <a href={item.enquireHref} className={`${styles.enquire} ${solid ? styles.enquireSolid : ""}`} onClick={() => onEnquire(item)}>
      Enquire<span className="sr-only">: {item.title}, {fmtRangeYear(item.first, item.last)}</span>
    </a>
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
      const seats = String(sessionParticipants(s) ?? "").trim();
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
        seats: seats || null,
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

  // The calendar. Below 1100px the floating button opens a sheet. From
  // 1100px it opens a panel above the button: "peek" while the mouse is over
  // the button or the panel, "pinned" after a click (until Escape, the close
  // button, a click elsewhere, or a second click on the button).
  const [sheetOpen, setSheetOpen] = useState(false);
  const closeSheet = useCallback(() => setSheetOpen(false), []);
  const pillRef = useRef<HTMLButtonElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);
  const [pop, setPop] = useState<"closed" | "peek" | "pinned">("closed");
  const popNow = useRef(pop);
  useEffect(() => { popNow.current = pop; }, [pop]);
  const [popPlace, setPopPlace] = useState<{ down: boolean; max: number }>({ down: false, max: 560 });
  const hoverTimer = useRef<number | null>(null);
  const clearHover = () => {
    if (hoverTimer.current) { window.clearTimeout(hoverTimer.current); hoverTimer.current = null; }
  };
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1100px)");
    const sync = () => { setWide(mq.matches); setPop("closed"); setSheetOpen(false); };
    sync();
    mq.addEventListener("change", sync);
    return () => { mq.removeEventListener("change", sync); clearHover(); };
  }, []);
  // The panel opens upwards, between the sticky header and the button. When
  // the button has come to rest high on the screen (end of the list) there
  // is more room under it, and the panel opens downwards.
  const placePop = () => {
    const box = dockRef.current?.getBoundingClientRect();
    if (!box) return;
    const above = box.top - 90 - 28;
    const below = window.innerHeight - box.bottom - 28;
    const down = above < 440 && below > above;
    setPopPlace({ down, max: Math.max(300, Math.floor(down ? below : above)) });
  };
  const onDockEnter = (e: ReactPointerEvent) => {
    if (!wide || e.pointerType !== "mouse") return;
    clearHover();
    // A short wait, so the calendar does not jump open when the mouse only
    // passes over the button.
    hoverTimer.current = window.setTimeout(() => {
      if (popNow.current !== "closed") return;
      placePop();
      setPop("peek");
    }, 130);
  };
  const onDockLeave = (e: ReactPointerEvent) => {
    if (!wide || e.pointerType !== "mouse") return;
    clearHover();
    hoverTimer.current = window.setTimeout(() => setPop((now) => (now === "peek" ? "closed" : now)), 300);
  };
  const onPillClick = () => {
    if (!wide) { setSheetOpen(true); return; }
    clearHover();
    if (pop === "pinned") { setPop("closed"); return; }
    placePop();
    setPop("pinned");
  };
  const closePop = useCallback(() => {
    const inside = dockRef.current?.contains(document.activeElement) ?? false;
    setPop("closed");
    if (inside) pillRef.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (pop === "closed") return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") closePop(); };
    const onDown = (e: PointerEvent) => {
      if (dockRef.current && e.target instanceof Node && !dockRef.current.contains(e.target)) setPop("closed");
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => { window.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, [pop, closePop]);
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
    setPop("closed");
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
      // Each slot's own dates, so split dates do not read as one stretch: "4 – 8 Jan + 10 Jan".
      const dates = Array.from(new Set(enquired.slots.map((slot) => fmtRange(slot.dateStart, slot.dateEnd, false)))).join(" + ");
      options.unshift({ value: enquired.session.programme, label: `${enquired.title} · ${dates}` });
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

  const calendar = (variant: "sheet" | "plain", headingId: string) => (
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
            <p className={styles.eyebrow}>Upcoming programmes</p>
            <h1 id="sched-h1" className={styles.h1}>Training <em>Schedule</em></h1>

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
            {/* ---- the list ---- */}
            <section className={styles.body} aria-labelledby="sch-h">
              <div className={styles.list}>
                <div className={styles.listHead}>
                  <h2 id="sch-h" className={styles.listTitle}>Upcoming dates</h2>
                  <span className={styles.count} aria-label={`${visible.length} ${visible.length === 1 ? "date" : "dates"}`}>{visible.length}</span>
                </div>

                {view === "cards" ? (
                  <ul className={styles.cards}>
                    {shown.map((item) => {
                      const lead = leadParts(item.first, item.last, item.slots.length);
                      return (
                        <li key={item.id} className={styles.cardItem}>
                          <article className={`${styles.fam} ${styles.card}`} data-fam={item.family}>
                            <div className={styles.cardHead}>
                              <div className={styles.lead} aria-hidden="true">
                                <span className={styles.leadMon}>{lead.month}</span>
                                <span className={styles.leadDay}>{lead.day}</span>
                                <span className={styles.leadFoot}>{lead.foot}</span>
                              </div>
                              <div className={styles.cardHeadText}>
                                <Kicker item={item} />
                                <h3 className={styles.cardTitle}>{item.title}</h3>
                              </div>
                            </div>
                            <Facts item={item} />
                            <div className={styles.cardFoot}>
                              {item.fee ? (
                                <p className={styles.price}>
                                  <span className={styles.priceLabel}>Fee</span>
                                  <span className={styles.priceAmt}>{item.fee.text}</span>
                                </p>
                              ) : <span />}
                              <Action item={item} onEnquire={onEnquire} solid />
                            </div>
                          </article>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <>
                    {/* Table for a wide list. With room (a laptop from about 1340px)
                        it has every column of ekaaindia.com/schedule, in the same
                        order: Program, Event, Date, Location, Trainer, Seats, Fee.
                        As the list narrows the program moves above the event, the
                        trainer under it, the seats under the location, and on a
                        tablet the date leads. The cells stay the same; only the
                        CSS grid areas move them. */}
                    <div className={styles.tableWide} role="table" aria-label="Upcoming dates">
                      <div className={styles.thead} role="row">
                        <span className={`${styles.th} ${styles.cFam}`} role="columnheader">Program</span>
                        <span className={`${styles.th} ${styles.cProg}`} role="columnheader">
                          <span className={styles.hWide}>Event</span><span className={styles.hNarrow}>Program</span>
                        </span>
                        <span className={`${styles.th} ${styles.cDate}`} role="columnheader">Date</span>
                        <span className={`${styles.th} ${styles.cLoc}`} role="columnheader">Location</span>
                        <span className={`${styles.th} ${styles.cTrainer}`} role="columnheader">Trainer</span>
                        <span className={`${styles.th} ${styles.cSeats}`} role="columnheader">Seats</span>
                        <span className={`${styles.th} ${styles.cFee}`} role="columnheader">Fee</span>
                        <span className={`${styles.th} ${styles.cAct}`} role="columnheader"><span className="sr-only">Enquire</span></span>
                      </div>
                      {shown.map((item) => {
                        const place = splitPlace(item.location);
                        const none = <span className={styles.tNone} aria-hidden="true">–</span>;
                        return (
                          <div key={item.id} className={`${styles.fam} ${styles.trow}`} data-fam={item.family} role="row">
                            <div className={styles.cFam} role="cell" data-col="program"><Kicker item={item} /></div>
                            <div className={styles.cProg} role="cell" data-col="event">
                              <span className={styles.progKick}><Kicker item={item} /></span>
                              <p className={styles.tTitle}>{item.title}</p>
                              {item.trainer && (
                                <p className={`${styles.tUnder} ${styles.underTrainer}`}><span className={styles.tIcon}><IconUser /></span>{item.trainer}</p>
                              )}
                            </div>
                            <div className={styles.cDate} role="cell" data-col="date">
                              {slotRows(item.slots, formatTimeRange).map((row, i) => (
                                <div key={i} className={styles.tSlot}>
                                  <p className={styles.tDate}>{row.date}</p>
                                  <p className={styles.tSmall}>
                                    {row.label && <><span className={styles.nowrap}>{row.label}</span> · </>}
                                    <span className={styles.nowrap}>{row.time}</span> · <span className={styles.nowrap}>{row.mode}</span>
                                  </p>
                                </div>
                              ))}
                            </div>
                            <div className={styles.cLoc} role="cell" data-col="location">
                              <p className={styles.tText}><span className={styles.tIcon}><IconPin /></span><span><strong>{place.head}</strong>{place.rest}</span></p>
                              {item.seats && (
                                <p className={`${styles.tUnder} ${styles.underSeats}`}><span className={styles.tIcon}><IconPeople /></span>{item.seats}</p>
                              )}
                            </div>
                            <div className={styles.cTrainer} role="cell" data-col="trainer">
                              {item.trainer ? <p className={styles.tText}>{item.trainer}</p> : none}
                            </div>
                            <div className={styles.cSeats} role="cell" data-col="seats">
                              {item.seats ? <p className={styles.tText}>{item.seats}</p> : none}
                            </div>
                            <div className={styles.cFee} role="cell" data-col="fee">
                              {item.fee ? <span className={styles.tFee}>{item.fee.text}</span> : none}
                            </div>
                            <div className={styles.cAct} role="cell" data-col="action"><Action item={item} onEnquire={onEnquire} twoLines /></div>
                          </div>
                        );
                      })}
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
                                    {compactSlotDates(item.slots).map((line, i) => (
                                      <span key={i} className={styles.crDay}>{line}</span>
                                    ))}
                                    <span className={styles.crWd}>{leadParts(item.first, item.last, item.slots.length).foot}</span>
                                  </span>
                                  <span className={styles.crProg}>
                                    <Kicker item={item} />
                                    <span className={styles.crTitle}>{item.title}</span>
                                    <span className={styles.crPlace}>{splitPlace(item.location).head} · <span className={styles.nowrap}>{modesLabel(item.slots)}</span></span>
                                    {item.closed && <span className={styles.crClosed}>Registration closed</span>}
                                  </span>
                                  <span className={styles.crFee}>
                                    {item.fee && <span className={styles.tFee}>{item.fee.text}</span>}
                                    <span className={styles.crChev} aria-hidden="true"><IconDown /></span>
                                  </span>
                                </button>
                              </h3>
                              <div id={`row-${item.id}`} className={styles.crMore} hidden={!open}>
                                <Facts item={item} />
                                <div className={styles.crMoreFoot}>
                                  <Action item={item} onEnquire={onEnquire} solid />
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
            </section>

            {/* ---- the floating Calendar button and what it opens. It floats
                 over the list only and comes to rest under it. ---- */}
            <div className={styles.dock}>
              <div
                ref={dockRef}
                className={`${styles.dockInner} ${wide && pop !== "closed" ? styles.dockOpen : ""} ${popPlace.down ? styles.dockDown : ""}`}
                onPointerEnter={onDockEnter}
                onPointerLeave={onDockLeave}
              >
                <button
                  type="button"
                  ref={pillRef}
                  className={styles.pill}
                  aria-haspopup={wide ? undefined : "dialog"}
                  aria-expanded={wide ? pop !== "closed" : undefined}
                  aria-controls={wide && pop !== "closed" ? "cal-pop" : undefined}
                  onClick={onPillClick}
                >
                  <IconCalendar />Calendar
                </button>
                {wide && pop !== "closed" && (
                  <div
                    id="cal-pop"
                    className={styles.pop}
                    role="region"
                    aria-label="Calendar"
                    data-mode={pop}
                    style={{ maxHeight: popPlace.max }}
                  >
                    <div className={styles.sheetHead}>
                      <p className={styles.sheetTitle}>Pick a date from the calendar</p>
                      <button type="button" aria-label="Close calendar" className={styles.sheetClose} onClick={closePop}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
                      </button>
                    </div>
                    {calendar("sheet", "cal-pop-h")}
                  </div>
                )}
              </div>
            </div>
            <CalendarSheet open={sheetOpen && !wide} onClose={closeSheet} returnFocus={pillRef}>
              {calendar("sheet", "cal-sheet-h")}
            </CalendarSheet>
          </>
        )}
      </div>

      {hasAny ? (
        /* ---- no date that suits you: form and WhatsApp ---- */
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
