import type { Book, Source } from "@/lib/books/types";
import type { ShelfItem } from "./schema";

export type BookView = Omit<Book, "source"> & { source: Source | null };

// 담아 둔 책은 도서 API가 멈춰도 상태를 바꾸거나 뺄 수 있어야 한다.
export async function loadBookView(find: () => Promise<Book | null>, saved: ShelfItem | null): Promise<BookView | null> {
  const fallback = (): BookView | null =>
    saved && {
      isbn13: saved.isbn13,
      title: saved.title,
      authors: saved.authors,
      coverUrl: saved.coverUrl,
      publisher: "",
      description: null,
      source: null,
    };
  try {
    return (await find()) ?? fallback();
  } catch (error) {
    const view = fallback();
    if (view) return view;
    throw error;
  }
}
