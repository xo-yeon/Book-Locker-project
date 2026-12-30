import { createGoogleProvider } from "./google";
import { createNlProvider } from "./nl";
import { BookProviderError, type Book, type BookProvider, type SearchResult } from "./types";

export async function searchBooks(query: string, page: number, providers: BookProvider[]): Promise<SearchResult> {
  let empty: SearchResult | null = null;
  let failed = false;
  for (const provider of providers) {
    try {
      const result = await provider.search(query, page);
      if (result.books.length) return result;
      if (!empty || result.total > empty.total) empty = result;
    } catch (error) {
      failed = true;
      console.warn(`book provider ${provider.id} failed: ${(error as Error).message}`);
    }
  }
  // 한 곳이라도 답을 못 했으면 "결과 없음"이라고 말할 수 없다.
  if (empty && (!failed || empty.total > 0)) return empty;
  throw new BookProviderError("all providers failed");
}

export async function findBook(isbn13: string, providers: BookProvider[]): Promise<Book | null> {
  let failed = false;
  for (const provider of providers) {
    try {
      const book = await provider.getByIsbn(isbn13);
      if (book) return book;
    } catch (error) {
      failed = true;
      console.warn(`book provider ${provider.id} failed: ${(error as Error).message}`);
    }
  }
  if (!failed && providers.length) return null;
  throw new BookProviderError("all providers failed");
}

export function defaultProviders(): BookProvider[] {
  const { NL_API_KEY, GOOGLE_BOOKS_API_KEY } = process.env;
  return [
    ...(NL_API_KEY ? [createNlProvider(NL_API_KEY)] : []),
    ...(GOOGLE_BOOKS_API_KEY ? [createGoogleProvider(GOOGLE_BOOKS_API_KEY)] : []),
  ];
}
