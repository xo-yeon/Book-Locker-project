import { getText, parseJson } from "./http";
import { cleanText, toHttps, toIsbn13 } from "./normalize";
import { PAGE_SIZE, type Book, type BookProvider } from "./types";

interface Volume {
  volumeInfo?: {
    title?: string;
    authors?: string[];
    publisher?: string;
    description?: string;
    imageLinks?: { thumbnail?: string };
    industryIdentifiers?: { type: string; identifier: string }[];
  };
}

function toBook({ volumeInfo: info }: Volume): Book | null {
  const ids = info?.industryIdentifiers ?? [];
  const id = ids.find((i) => i.type === "ISBN_13") ?? ids.find((i) => i.type === "ISBN_10");
  const isbn13 = id ? toIsbn13(id.identifier) : null;
  if (!isbn13 || !info?.title) return null;
  return {
    isbn13,
    title: cleanText(info.title),
    authors: cleanText((info.authors ?? []).join(", ")),
    publisher: cleanText(info.publisher ?? ""),
    coverUrl: toHttps(info.imageLinks?.thumbnail),
    description: info.description ? cleanText(info.description) : null,
    source: "google",
  };
}

export function createGoogleProvider(key: string, fetcher: typeof fetch = fetch): BookProvider {
  async function request(q: string, startIndex: number) {
    const url = new URL("https://www.googleapis.com/books/v1/volumes");
    url.search = new URLSearchParams({
      q,
      startIndex: String(startIndex),
      maxResults: String(PAGE_SIZE),
      key,
    }).toString();
    const body = parseJson(await getText(url, fetcher)) as { totalItems?: number; items?: Volume[] };
    const books = (body.items ?? []).map(toBook).filter((b): b is Book => b !== null);
    // ISBN 없는 항목을 거른 쪽이 비어도 다음 쪽은 남아 있을 수 있다.
    return { books, total: body.items?.length ? (body.totalItems ?? books.length) : 0 };
  }

  return {
    id: "google",
    async search(query, page) {
      return { ...(await request(query, (page - 1) * PAGE_SIZE)), source: "google" };
    },
    async getByIsbn(isbn13) {
      const { books } = await request(`isbn:${isbn13}`, 0);
      return books.find((b) => b.isbn13 === isbn13) ?? null;
    },
  };
}
