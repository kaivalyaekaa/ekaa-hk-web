import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { LongTextBanner } from "@/components/LongTextBanner/LongTextBanner";
import { LongTextPage, type TocEntry } from "@/components/LongTextPage/LongTextPage";
import { EmptyPageNotice } from "@/components/EmptyPageNotice/EmptyPageNotice";
import { roadmap } from "@/content/roadmap";
import { isPagePublished } from "@/lib/content";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Roadmap to Professionalism",
  description:
    "The path from Level 1 to certified Integrated Clinical Hypnotherapist: training, internship cases, final certification.",
  // 16 Dec: /roadmap is unpublished; keep the page out of the index
  // so search engines don't surface the empty-state version while the
  // page is dark. Same pattern as /trainers / /therapists.
  robots: { index: false, follow: true },
  alternates: { canonical: "/roadmap" },
  openGraph: {
    url: "/roadmap",
    title: "Roadmap to Professionalism",
    description:
      "Training, internship cases and final certification — the EKAA path to becoming a certified hypnotherapist.",
    images: ["/assets/media/og-image.jpg"],
  },
};

const toc: TocEntry[] = [
  { id: "steps",         title: "Three steps" },
  { id: "internship",    title: "Internship programme" },
  { id: "requirements",  title: "Internship requirements" },
  { id: "cases",         title: "What makes a completed case" },
  { id: "repeater",      title: "Repeater policy" },
  { id: "refund",        title: "Refund policy" },
  { id: "tasso",         title: "Post Graduate Diploma" },
];

export default function RoadmapPage() {
  const published = isPagePublished("certificationPath");
  if (!published) {
    return (
      <>
        <Header />
        <main id="main">
          <LongTextBanner
            eyebrow="Professional journey"
            title="Roadmap to Professionalism"
            lead={roadmap.leadQuote}
            breadcrumb={[{ label: "Home", href: "/" }, { label: "Roadmap" }]}
          />
          <EmptyPageNotice
            message="Our certification roadmap page is being prepared for Hong Kong. Register your interest and we'll share it with you as soon as it's ready."
          />
        </main>
        <Footer />
        <BottomBar />
        <WhatsAppFloat />
      </>
    );
  }
  return (
    <>
      <Header />
      <main id="main">
        <LongTextBanner
          eyebrow="Professional journey"
          title="Roadmap to Professionalism"
          lead={roadmap.leadQuote}
          breadcrumb={[{ label: "Home", href: "/" }, { label: "Roadmap" }]}
        />

        <LongTextPage toc={toc}>
          {/* Three steps */}
          <section id="steps" className={styles.stepsSection}>
            <h2 className={styles.sectionTitle}>Three steps to professional certification</h2>
            <ol className={styles.steps}>
              {roadmap.steps.map((s, i) => (
                <li key={s.title} className={styles.step}>
                  <span aria-hidden="true" className={styles.stepNum}>{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className={styles.stepTitle}>{s.title}</h3>
                    <p className={styles.stepBody}>{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Internship programme */}
          <section id="internship" className={styles.block}>
            <h2 className={styles.sectionTitle}>Objective of the Internship Programme</h2>
            <p className={styles.para}>{roadmap.internshipObjectiveIntro}</p>
            <ul className={styles.dashes}>
              {roadmap.internshipObjectivePoints.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          </section>

          {/* Internship requirements table */}
          <section id="requirements" className={styles.block}>
            <h2 className={styles.sectionTitle}>Internship Requirements</h2>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">After</th>
                  <th scope="col">Submit to</th>
                  <th scope="col">Cases</th>
                  <th scope="col">Mode</th>
                </tr>
              </thead>
              <tbody>
                {roadmap.internshipTable.map((r) => (
                  <tr key={r.after}>
                    <td>{r.after}</td>
                    <td className={styles.tdMuted}>{r.submit}</td>
                    <td>{r.cases}</td>
                    <td className={styles.tdMuted}>{r.mode}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {/* phone compact */}
            <table className={styles.tablePhone}>
              <thead>
                <tr>
                  <th scope="col">After</th>
                  <th scope="col">Cases</th>
                  <th scope="col">Mode</th>
                </tr>
              </thead>
              <tbody>
                {roadmap.internshipTable.map((r) => (
                  <tr key={r.after}>
                    <td>{r.after}</td>
                    <td>{r.cases}</td>
                    <td className={styles.tdMuted}>{r.mode}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={styles.tableNote}>{roadmap.internshipTableNote}</p>
          </section>

          {/* Completed cases */}
          <section id="cases" className={styles.block}>
            <h2 className={styles.sectionTitle}>What comprises a completed case?</h2>
            <p className={styles.para}>{roadmap.completedCases.intro}</p>
            <div className={styles.caseGrid}>
              {roadmap.completedCases.items.map((c) => (
                <div key={c.title} className={styles.casePanel}>
                  <p className={styles.caseTitle}>{c.title}</p>
                  <p className={styles.caseBody}>{c.body}</p>
                </div>
              ))}
            </div>
            <blockquote className={styles.quote}>{roadmap.completedCases.closingQuote}</blockquote>
          </section>

          {/* Repeater */}
          <section id="repeater" className={styles.block}>
            <h2 className={styles.sectionTitle}>{roadmap.repeaterPolicy.title}</h2>
            <p className={styles.para}>{roadmap.repeaterPolicy.body}</p>
          </section>

          {/* Refund */}
          <section id="refund" className={styles.block}>
            <h2 className={styles.sectionTitle}>{roadmap.refundPolicy.title}</h2>
            <ul className={styles.dashes}>
              {roadmap.refundPolicy.points.map((pt) => (<li key={pt}>{pt}</li>))}
            </ul>
          </section>

          {/* TASSO link row */}
          <section id="tasso" className={styles.tassoRow}>
            <div>
              <p className={styles.tassoTitle}>{roadmap.tassoLinkRow.title}</p>
              <p className={styles.tassoBody}>{roadmap.tassoLinkRow.body}</p>
            </div>
            <Link href={roadmap.tassoLinkRow.href} className={styles.tassoCta}>
              {roadmap.tassoLinkRow.cta}
            </Link>
          </section>
        </LongTextPage>
      </main>
      <Footer />
      <BottomBar />
      <WhatsAppFloat />
    </>
  );
}
