import { DetailBanner, type Crumb } from "@/components/DetailBanner/DetailBanner";
import { ProgrammeInfo } from "@/components/ProgrammeInfo/ProgrammeInfo";
import { HealingNote } from "@/components/HealingNote/HealingNote";
import { SessionsBlock } from "@/components/SessionsBlock/SessionsBlock";
import { InterestForm } from "@/components/InterestForm/InterestForm";
import { programmeId } from "@/lib/programmes";
import type { Programme, Session } from "@/lib/types";
import styles from "./ProgrammeDetailBody.module.css";

type Props = {
  programme: Programme;
  /** Breadcrumb trail deepest-last, e.g. Home · Hypnotherapy · Level 1. */
  breadcrumb: Crumb[];
  sourcePage: string;
  sessions: Session[];
  /** Nav label of the family ("Hypnotherapy", "DECODE", "TASSO", "Born Again"). */
  programmeNavLabel: string;
  /** Override the h1 (default: programme.fullName). Born Again uses
      "Born Again" for a cleaner h1 and passes fullName as subtitle. */
  titleOverride?: string;
  subtitle?: string;
};

// Shared body for every programme detail page (Hypnotherapy L1-5, DECODE
// levels/awareness/masterclass, TASSO modules, Born Again, L1 TTP). Part 4
// §D rewrite: beige rounded panels retired, every sub-section lives on
// hairlines and whitespace. The sessions block + interest form are now
// the P3-shaped shared components rather than the Part 1 ScheduleTable +
// EnquiryForm.
export function ProgrammeDetailBody({
  programme,
  breadcrumb,
  sourcePage,
  sessions,
  programmeNavLabel,
  titleOverride,
  subtitle,
}: Props) {
  return (
    <>
      <DetailBanner
        breadcrumb={breadcrumb}
        title={titleOverride ?? programme.fullName}
        subtitle={subtitle}
        description={programme.description}
        factChips={programme.factChips}
      />

      <ProgrammeInfo
        learn={programme.learn}
        benefits={programme.benefits}
        curriculum={programme.curriculum}
      />

      {programme.notes && (
        <HealingNote
          title="A note on the healing sessions between levels"
          body={programme.notes}
        />
      )}

      <SessionsBlock
        sessions={sessions}
        programmeNavLabel={programmeNavLabel}
        programmeFullName={programme.fullName}
        heading={`Upcoming ${programme.shortName} sessions in Hong Kong`}
      />

      <section id="interest-form" className={styles.formSection}>
        <InterestForm
          programmeTitle={programme.shortName}
          programmeSlug={programmeId(programme)}
          sourcePage={sourcePage}
        />
      </section>
    </>
  );
}
