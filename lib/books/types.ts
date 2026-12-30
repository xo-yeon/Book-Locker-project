export type Source = "nl" | "google";

export interface Book {
  isbn13: string;
  title: string;
  authors: string;
  publisher: string;
  coverUrl: string | null;
  description: string | null;
  source: Source;
}

export interface SearchResult {
  books: Book[];
  total: number;
  source: Source;
}

export interface BookProvider {
  id: Source;
  search(query: string, page: number): Promise<SearchResult>;
  getByIsbn(isbn13: string): Promise<Book | null>;
}

export class BookProviderError extends Error {}

export const PAGE_SIZE = 20;
