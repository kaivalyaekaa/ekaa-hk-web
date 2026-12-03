import type { Metadata } from "next";
import { Header } from "@/components/Header/Header";
import { Footer } from "@/components/Footer/Footer";
import { BottomBar } from "@/components/BottomBar/BottomBar";
import { WhatsAppFloat } from "@/components/WhatsAppFloat/WhatsAppFloat";
import { LongTextBanner } from "@/components/LongTextBanner/LongTextBanner";
import { EmptyPageNotice } from "@/components/EmptyPageNotice/EmptyPageNotice";
import { books } from "@/content/books";

export const metadata: Metadata = {
  title: "Books — EKAA Hong Kong",
  description: "Books written and recommended by the EKAA team.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/books" },
};

export default function BooksPage() {
  if (books.length === 0) {
    return (
      <>
        <Header />
        <main id="main">
          <LongTextBanner
            eyebrow="Books"
            title="Books from the EKAA bookshelf"
            lead="Written and recommended by our trainers and directors."
            breadcrumb={[{ label: "Home", href: "/" }, { label: "Books" }]}
          />
          <EmptyPageNotice
            message="The book list is being finalised. Reach out if you'd like a reading recommendation to start with."
            ctaLabel="Ask for a recommendation →"
          />
        </main>
        <Footer />
        <BottomBar />
        <WhatsAppFloat />
      </>
    );
  }
  return null;
}
