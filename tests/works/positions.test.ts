import { beforeEach, expect, test, vi } from "vitest";
import { createPositionService } from "@/lib/works/positions";

const user = { uid: "me", nickname: "n" };
const work = { slug: "dongbaek", kind: "text" as const, chapters: [{ title: "a" }, { title: "b" }], pages: [] };
const save = vi.fn();
const service = createPositionService(save, (slug) => (slug === work.slug ? work : undefined));

beforeEach(() => {
  save.mockReset();
});

test("비로그인은 저장하지 않는다", async () => {
  expect(await service(null, "dongbaek", 0, 0)).toEqual({ ok: false, error: "unauthorized" });
  expect(save).not.toHaveBeenCalled();
});

test.each(["nope", "../x", null])("없는 작품 %j 는 invalid", async (slug) => {
  expect(await service(user, slug, 0, 0)).toEqual({ ok: false, error: "invalid" });
  expect(save).not.toHaveBeenCalled();
});

test("범위 밖 값은 맞춰서 세션 uid로 저장한다", async () => {
  expect(await service(user, "dongbaek", 99, -1)).toEqual({ ok: true });
  expect(save).toHaveBeenCalledWith("me", "dongbaek", { chapter: 1, block: 0, updatedAt: expect.any(Number) });
});

test("저장 실패는 failed", async () => {
  save.mockRejectedValue(new Error("db"));
  expect(await service(user, "dongbaek", 0, 0)).toEqual({ ok: false, error: "failed" });
});

test("문단 안 위치도 저장한다", async () => {
  await service(user, "dongbaek", 0, 3, 0.5);
  expect(save).toHaveBeenCalledWith("me", "dongbaek", { chapter: 0, block: 3, offset: 0.5, updatedAt: expect.any(Number) });
});

test("다 읽음도 저장한다", async () => {
  await service(user, "dongbaek", 1, 3, 0, true);
  expect(save).toHaveBeenCalledWith("me", "dongbaek", { chapter: 1, block: 3, done: true, updatedAt: expect.any(Number) });
});
