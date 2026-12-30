import { expect, test } from "vitest";
import { findBook, searchBooks } from "@/lib/books/service";
import { BookProviderError, type Book, type BookProvider, type Source } from "@/lib/books/types";

const book = (source: Source): Book => ({
  isbn13: "9788936434120",
  title: "t",
  authors: "a",
  publisher: "p",
  coverUrl: null,
  description: null,
  source,
});

const provider = (id: Source, books: Book[] | "throw"): BookProvider => ({
  id,
  async search() {
    if (books === "throw") throw new BookProviderError("x");
    return { books, total: books.length, source: id };
  },
  async getByIsbn() {
    if (books === "throw") throw new BookProviderError("x");
    return books[0] ?? null;
  },
});

test("첫 공급처가 실패하면 둘째를 쓴다", async () => {
  const r = await searchBooks("a", 1, [provider("nl", "throw"), provider("google", [book("google")])]);
  expect(r.source).toBe("google");
});

test("첫 공급처가 0건이면 둘째를 시도한다", async () => {
  const r = await searchBooks("a", 1, [provider("nl", []), provider("google", [book("google")])]);
  expect(r.source).toBe("google");
});

test("모두 실패하면 BookProviderError", async () => {
  await expect(searchBooks("a", 1, [provider("nl", "throw")])).rejects.toBeInstanceOf(BookProviderError);
  await expect(searchBooks("a", 1, [])).rejects.toBeInstanceOf(BookProviderError);
});

test("모두 0건이면 빈 결과", async () => {
  const r = await searchBooks("a", 1, [provider("nl", []), provider("google", [])]);
  expect(r).toMatchObject({ books: [], total: 0 });
});

test("findBook: 실패를 넘기고 찾는다. 모두 실패면 throw, 없으면 null", async () => {
  expect((await findBook("x", [provider("nl", "throw"), provider("google", [book("google")])]))?.source).toBe("google");
  await expect(findBook("x", [provider("nl", "throw")])).rejects.toBeInstanceOf(BookProviderError);
  expect(await findBook("x", [provider("nl", []), provider("google", [])])).toBeNull();
});

test("한 곳이 실패하고 다른 곳이 0건이면 '없음'이 아니라 실패", async () => {
  const providers = [provider("nl", "throw"), provider("google", [])];
  await expect(findBook("x", providers)).rejects.toBeInstanceOf(BookProviderError);
  await expect(searchBooks("a", 1, providers)).rejects.toBeInstanceOf(BookProviderError);
});

test("보여줄 책이 없는 쪽이면 총건수가 있는 결과를 남긴다", async () => {
  const filtered: BookProvider = { ...provider("nl", []), search: async () => ({ books: [], total: 300, source: "nl" }) };
  expect((await searchBooks("a", 1, [filtered, provider("google", [])])).total).toBe(300);
});
