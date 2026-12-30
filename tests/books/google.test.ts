import { expect, test, vi } from "vitest";
import { createGoogleProvider } from "@/lib/books/google";
import { BookProviderError } from "@/lib/books/types";

const reply = (body: unknown, status = 200) =>
  vi.fn(async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;

const item = (ids: { type: string; identifier: string }[], extra = {}) => ({
  volumeInfo: { title: "소년이 온다", authors: ["한강"], publisher: "창비", industryIdentifiers: ids, ...extra },
});

test("응답을 Book으로 바꾸고 ISBN 없는 항목은 버린다", async () => {
  const fetcher = reply({
    totalItems: 3,
    items: [
      item([{ type: "ISBN_10", identifier: "8936434128" }], {
        imageLinks: { thumbnail: "http://img/1.jpg" },
        description: "<p>소개</p>",
      }),
      item([{ type: "OTHER", identifier: "x" }]),
      item([]),
    ],
  });
  const result = await createGoogleProvider("k", fetcher).search("소년", 2);
  expect(result).toEqual({
    total: 3,
    source: "google",
    books: [
      {
        isbn13: "9788936434120",
        title: "소년이 온다",
        authors: "한강",
        publisher: "창비",
        coverUrl: "https://img/1.jpg",
        description: "소개",
        source: "google",
      },
    ],
  });
  const [url, init] = vi.mocked(fetcher).mock.calls[0];
  expect(String(url)).toContain("startIndex=20");
  expect(init?.cache).toBe("no-store");
});

test("items가 없으면 빈 목록", async () => {
  const result = await createGoogleProvider("k", reply({ totalItems: 0 })).search("없는책", 1);
  expect(result.books).toEqual([]);
});

test("429는 BookProviderError이고 메시지에 키가 없다", async () => {
  const error = await createGoogleProvider("SECRET", reply({}, 429)).search("a", 1).catch((e) => e);
  expect(error).toBeInstanceOf(BookProviderError);
  expect(error.message).not.toContain("SECRET");
});

test("네트워크 실패도 BookProviderError", async () => {
  const fetcher = vi.fn(async () => {
    throw new Error("https://x?key=SECRET");
  }) as unknown as typeof fetch;
  const error = await createGoogleProvider("SECRET", fetcher).search("a", 1).catch((e) => e);
  expect(error).toBeInstanceOf(BookProviderError);
  expect(error.message).not.toContain("SECRET");
});

test("getByIsbn은 일치하는 책만 돌려준다", async () => {
  const fetcher = reply({ totalItems: 1, items: [item([{ type: "ISBN_13", identifier: "9788936434120" }])] });
  const provider = createGoogleProvider("k", fetcher);
  expect((await provider.getByIsbn("9788936434120"))?.isbn13).toBe("9788936434120");
  expect(await provider.getByIsbn("9788936433598")).toBeNull();
});

test("항목이 모두 ISBN이 없어도 총건수는 유지한다", async () => {
  const result = await createGoogleProvider("k", reply({ totalItems: 300, items: [item([])] })).search("옛책", 1);
  expect(result).toMatchObject({ books: [], total: 300 });
});
