import { beforeEach, expect, test, vi } from "vitest";
import { createLibraryService } from "@/lib/library/service";

const ISBN = "9788936434120";
const user = { uid: "me", nickname: "소연" };
const book = {
  isbn13: ISBN,
  title: "소년이 온다",
  authors: "한강",
  publisher: "창비",
  coverUrl: "https://c/1.jpg",
  description: "긴 소개",
  source: "google" as const,
};

const store = {
  getShelfItem: vi.fn(),
  setShelf: vi.fn(),
  removeShelf: vi.fn(),
  setReview: vi.fn(),
  removeReview: vi.fn(),
};
const findBook = vi.fn();
const service = createLibraryService(store, findBook);

beforeEach(() => {
  vi.resetAllMocks();
  findBook.mockResolvedValue(book);
});

test("로그인하지 않으면 아무것도 쓰지 않는다", async () => {
  const unauthorized = { ok: false, error: "unauthorized" };
  expect(await service.setShelf(null, ISBN, "want")).toEqual(unauthorized);
  expect(await service.removeShelf(null, ISBN)).toEqual(unauthorized);
  expect(await service.saveReview(null, ISBN, 5, "")).toEqual(unauthorized);
  expect(await service.deleteReview(null, ISBN)).toEqual(unauthorized);
  for (const fn of [...Object.values(store), findBook]) expect(fn).not.toHaveBeenCalled();
});

test.each([
  ["abc", "want"],
  ["9788936434120/x", "want"],
  [ISBN, "sold"],
  [ISBN, undefined],
  [null, "want"],
])("setShelf(%j, %j)는 invalid", async (isbn, status) => {
  expect(await service.setShelf(user, isbn, status)).toEqual({ ok: false, error: "invalid" });
  expect(store.setShelf).not.toHaveBeenCalled();
});

test.each([
  [0, "a"],
  [6, "a"],
  [3.5, "a"],
  ["5", "a"],
  [5, "a".repeat(1001)],
  [5, 3],
])("saveReview(rating %j)의 잘못된 값은 invalid", async (rating, text) => {
  expect(await service.saveReview(user, ISBN, rating, text)).toEqual({ ok: false, error: "invalid" });
  expect(store.setReview).not.toHaveBeenCalled();
});

test("서재에는 공급처가 준 정보만, 책소개 없이 저장한다", async () => {
  expect(await service.setShelf(user, ISBN, "reading")).toEqual({ ok: true });
  expect(store.setShelf).toHaveBeenCalledWith("me", {
    isbn13: ISBN,
    title: "소년이 온다",
    authors: "한강",
    coverUrl: "https://c/1.jpg",
    status: "reading",
    updatedAt: expect.any(Number),
  });
});

test("없는 책은 invalid", async () => {
  findBook.mockResolvedValue(null);
  expect(await service.setShelf(user, ISBN, "want")).toEqual({ ok: false, error: "invalid" });
});

test("리뷰와 삭제는 항상 세션 uid로 쓴다", async () => {
  await service.saveReview(user, ISBN, 4, "  좋아요  ");
  expect(store.setReview).toHaveBeenCalledWith(ISBN, {
    uid: "me",
    nickname: "소연",
    rating: 4,
    text: "좋아요",
    updatedAt: expect.any(Number),
  });
  await service.deleteReview(user, ISBN);
  expect(store.removeReview).toHaveBeenCalledWith(ISBN, "me");
  await service.removeShelf(user, ISBN);
  expect(store.removeShelf).toHaveBeenCalledWith("me", ISBN);
});

test("저장이나 조회가 실패하면 failed", async () => {
  const failed = { ok: false, error: "failed" };
  store.removeShelf.mockRejectedValue(new Error("db"));
  expect(await service.removeShelf(user, ISBN)).toEqual(failed);
  findBook.mockRejectedValue(new Error("api"));
  expect(await service.setShelf(user, ISBN, "want")).toEqual(failed);
});

test("이미 담은 책은 도서 API 없이 상태만 바꾼다", async () => {
  const saved = { isbn13: ISBN, title: "저장된 제목", authors: "a", coverUrl: null, status: "want", updatedAt: 1 };
  store.getShelfItem.mockResolvedValue(saved);
  findBook.mockRejectedValue(new Error("api down"));
  expect(await service.setShelf(user, ISBN, "done")).toEqual({ ok: true });
  expect(findBook).not.toHaveBeenCalled();
  expect(store.setShelf).toHaveBeenCalledWith("me", { ...saved, status: "done", updatedAt: expect.any(Number) });
});
