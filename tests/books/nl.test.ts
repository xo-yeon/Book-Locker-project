import { expect, test, vi } from "vitest";
import { createNlProvider } from "@/lib/books/nl";
import { BookProviderError } from "@/lib/books/types";

const reply = (body: string) => vi.fn(async () => new Response(body)) as unknown as typeof fetch;

const record = {
  TITLE: "소년이 온다",
  AUTHOR: "지은이: 한강",
  PUBLISHER: "창비",
  EA_ISBN: "9788936434120",
  TITLE_URL: "http://cover/1.jpg",
  BOOK_INTRODUCTION: "소개",
};

test("응답을 Book으로 바꾸고 ISBN 없는 항목은 버린다", async () => {
  const fetcher = reply(JSON.stringify({ TOTAL_COUNT: "2", docs: [record, { ...record, EA_ISBN: "" }] }));
  const result = await createNlProvider("k", fetcher).search("소년", 1);
  expect(result).toEqual({
    total: 2,
    source: "nl",
    books: [
      {
        isbn13: "9788936434120",
        title: "소년이 온다",
        authors: "지은이: 한강",
        publisher: "창비",
        coverUrl: "https://cover/1.jpg",
        description: "소개",
        source: "nl",
      },
    ],
  });
  const url = String(vi.mocked(fetcher).mock.calls[0][0]);
  expect(url).toContain("result_style=json");
  expect(url).toContain("page_size=20");
});

test("승인 전 XML 오류는 BookProviderError", async () => {
  const fetcher = reply("<?xml version='1.0'?><result><error>021</error></result>");
  await expect(createNlProvider("k", fetcher).search("a", 1)).rejects.toBeInstanceOf(BookProviderError);
});

test("docs 배열이 없는 JSON은 BookProviderError", async () => {
  await expect(createNlProvider("k", reply('{"ERROR":"011"}')).search("a", 1)).rejects.toBeInstanceOf(
    BookProviderError,
  );
});

test("항목이 모두 ISBN이 없어도 총건수는 유지한다", async () => {
  const body = JSON.stringify({ TOTAL_COUNT: "300", docs: [{ ...record, EA_ISBN: "" }] });
  expect(await createNlProvider("k", reply(body)).search("옛책", 1)).toMatchObject({ books: [], total: 300 });
});
