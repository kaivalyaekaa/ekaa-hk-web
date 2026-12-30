import type { Metadata } from "next";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { ScheduleBanners } from "@/components/ScheduleBanners/ScheduleBanners";
import { ScheduleView } from "@/components/ScheduleView/ScheduleView";
import { eventBanners } from "@/content/eventBanners";
import { sessions } from "@/content/sessions";
import { programmes } from "@/content/programmes";
import { programmeFamilies } from "@/content/programmeFamilies";
import { hkTodayIso } from "@/lib/schedule";

export const metadata: Metadata = {
  title: "Upcoming Programs",
  description: "Upcoming EKAA programmes and workshops in Hong Kong.",
  alternates: { canonical: "/schedule" },
  openGraph: {
    url: "/schedule",
    title: "Upcoming Programs",
    description: "Upcoming EKAA programmes and workshops in Hong Kong.",
    images: ["/assets/media/og-image.jpg"],
  },
};

export default function SchedulePage() {
  return (
    <>
      <Header />
      <main id="main">
        <ScheduleBanners banners={eventBanners} />
        {/* The title, the programme chips and the list are all in ScheduleView. */}
        <ScheduleView
          sessions={sessions}
          programmes={programmes}
          programmeFamilies={programmeFamilies}
          today={hkTodayIso()}
        />
      </main>
      <Footer />
      <BottomBar />
      <WhatsAppFloat />
    </>
  );
}
