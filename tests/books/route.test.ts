import { beforeEach, expect, test, vi } from "vitest";
import { BookProviderError } from "@/lib/books/types";

vi.mock("@/lib/books/service", () => ({ searchBooks: vi.fn(), defaultProviders: () => [] }));

const { searchBooks } = await import("@/lib/books/service");
const { GET } = await import("@/app/api/books/search/route");

const call = (qs: string) => GET(new Request(`http://test/api/books/search${qs}`));

beforeEach(() => {
  vi.mocked(searchBooks).mockReset();
});

test.each(["", "?q=", "?q=%20%20", `?q=${"a".repeat(101)}`, "?q=a&page=0", "?q=a&page=1.5", "?q=a&page=x"])(
  "잘못된 요청 %s 는 400",
  async (qs) => {
    expect((await call(qs)).status).toBe(400);
    expect(searchBooks).not.toHaveBeenCalled();
  },
);

test("공급처 실패는 502", async () => {
  vi.mocked(searchBooks).mockRejectedValue(new BookProviderError("x"));
  expect((await call("?q=a")).status).toBe(502);
});

test("검색어를 다듬어 넘기고 결과를 그대로 돌려준다", async () => {
  const result = { books: [], total: 0, source: "google" as const };
  vi.mocked(searchBooks).mockResolvedValue(result);
  const response = await call("?q=%20%ED%86%A0%EC%A7%80%20&page=2");
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual(result);
  expect(searchBooks).toHaveBeenCalledWith("토지", 2, []);
});
