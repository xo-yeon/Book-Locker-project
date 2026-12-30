import { getText, parseJson } from "./http";
import { cleanText, toHttps, toIsbn13 } from "./normalize";
import { BookProviderError, PAGE_SIZE, type Book, type BookProvider } from "./types";

type Record_ = Partial<
  Record<"TITLE" | "AUTHOR" | "PUBLISHER" | "EA_ISBN" | "TITLE_URL" | "BOOK_INTRODUCTION", string>
>;

function toBook(record: Record_): Book | null {
  const isbn13 = toIsbn13(record.EA_ISBN ?? "");
  if (!isbn13 || !record.TITLE) return null;
  return {
    isbn13,
    title: cleanText(record.TITLE),
    authors: cleanText(record.AUTHOR ?? ""),
    publisher: cleanText(record.PUBLISHER ?? ""),
    coverUrl: toHttps(record.TITLE_URL),
    description: record.BOOK_INTRODUCTION ? cleanText(record.BOOK_INTRODUCTION) : null,
    source: "nl",
  };
}

export function createNlProvider(key: string, fetcher: typeof fetch = fetch): BookProvider {
  async function request(params: Record<string, string>) {
    const url = new URL("https://www.nl.go.kr/seoji/SearchApi.do");
    url.search = new URLSearchParams({
      cert_key: key,
      result_style: "json",
      page_size: String(PAGE_SIZE),
      ...params,
    }).toString();
    const body = parseJson(await getText(url, fetcher)) as { TOTAL_COUNT?: string; docs?: Record_[] };
    // 최상위 모양이 문서에 없어 docs로 가정한다. 키 승인 후 실제 응답으로 확인한다.
    if (!Array.isArray(body.docs)) throw new BookProviderError("unexpected response");
    const books = body.docs.map(toBook).filter((b): b is Book => b !== null);
    return { books, total: body.docs.length ? Number(body.TOTAL_COUNT) || books.length : 0 };
  }

  return {
    id: "nl",
    async search(query, page) {
      return { ...(await request({ title: query, page_no: String(page) })), source: "nl" };
    },
    async getByIsbn(isbn13) {
      const { books } = await request({ isbn: isbn13, page_no: "1" });
      return books.find((b) => b.isbn13 === isbn13) ?? null;
    },
  };
}
