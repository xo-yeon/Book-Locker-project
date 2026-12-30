import { createGoogleProvider } from "./google";
import { createNlProvider } from "./nl";
import { BookProviderError, type Book, type BookProvider, type SearchResult } from "./types";

export async function searchBooks(query: string, page: number, providers: BookProvider[]): Promise<SearchResult> {
  let empty: SearchResult | null = null;
  for (const provider of providers) {
    try {
      const result = await provider.search(query, page);
      if (result.books.length) return result;
      empty ??= result;
    } catch (error) {
      console.warn(`book provider ${provider.id} failed: ${(error as Error).message}`);
    }
  }
  if (empty) return empty;
  throw new BookProviderError("all providers failed");
}

export async function findBook(isbn13: string, providers: BookProvider[]): Promise<Book | null> {
  let answered = false;
  for (const provider of providers) {
    try {
      const book = await provider.getByIsbn(isbn13);
      if (book) return book;
      answered = true;
    } catch (error) {
      console.warn(`book provider ${provider.id} failed: ${(error as Error).message}`);
    }
  }
  if (answered) return null;
  throw new BookProviderError("all providers failed");
}

export function defaultProviders(): BookProvider[] {
  const { NL_API_KEY, GOOGLE_BOOKS_API_KEY } = process.env;
  return [
    ...(NL_API_KEY ? [createNlProvider(NL_API_KEY)] : []),
    ...(GOOGLE_BOOKS_API_KEY ? [createGoogleProvider(GOOGLE_BOOKS_API_KEY)] : []),
  ];
}
