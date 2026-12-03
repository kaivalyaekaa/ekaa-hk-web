import type { Book } from "@/lib/types";

// Books library for /books and /books/[slug]. Empty at launch → /books is
// unpublished. Add entries and flip pages.books.published to turn it on.
export const books: Book[] = [];
