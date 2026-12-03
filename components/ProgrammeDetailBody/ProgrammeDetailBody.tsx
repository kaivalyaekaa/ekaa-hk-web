import { DetailBanner, type Crumb } from "@/components/DetailBanner/DetailBanner";
import { ProgrammeInfo } from "@/components/ProgrammeInfo/ProgrammeInfo";
import { HealingNote } from "@/components/HealingNote/HealingNote";
import { ScheduleTable } from "@/components/ScheduleTable/ScheduleTable";
import { EnquiryForm } from "@/components/EnquiryForm/EnquiryForm";
import type { Programme, Session } from "@/lib/types";
import styles from "./ProgrammeDetailBody.module.css";

type Props = {
  programme: Programme;
  breadcrumb: Crumb[];
  sourcePage: string;
  sessions: Session[];
};

// Shared body for every programme detail page (Hypnotherapy L1-5, DECODE,
// TASSO modules, Born Again, L1 TTP). Each family's route composes this with
// its own breadcrumb trail so breadcrumb depth / labels differ without any
// branching inside the body.
export function ProgrammeDetailBody({ programme, breadcrumb, sourcePage, sessions }: Props) {
  return (
    <>
      <DetailBanner
        breadcrumb={breadcrumb}
        title={programme.fullName}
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

      <ScheduleTable programme={programme} sessions={sessions} />

      <section id="interest-form" className={styles.formSection}>
        <EnquiryForm
          programmeTitle={programme.shortName}
          programmeSlug={programme.slug}
          sourcePage={sourcePage}
        />
      </section>
    </>
  );
}
