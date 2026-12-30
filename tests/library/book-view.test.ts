import { expect, test } from "vitest";
import { loadBookView } from "@/lib/library/book-view";

const saved = { isbn13: "9788936434120", title: "저장된 제목", authors: "한강", coverUrl: null, status: "want" as const, updatedAt: 1 };
const down = async () => {
  throw new Error("down");
};
const none = async () => null;

test("공급처가 실패하거나 책을 몰라도 서재에 담은 책은 보여준다", async () => {
  for (const find of [down, none]) {
    expect(await loadBookView(find, saved)).toMatchObject({ isbn13: saved.isbn13, title: "저장된 제목", description: null });
  }
});

test("담지 않은 책은 실패와 없음을 구분한다", async () => {
  await expect(loadBookView(down, null)).rejects.toThrow("down");
  expect(await loadBookView(none, null)).toBeNull();
});
