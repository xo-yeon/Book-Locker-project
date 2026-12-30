import { beforeEach, expect, test, vi } from "vitest";
import { createPositionKeeper } from "@/lib/works/keeper";
import type { Position } from "@/lib/works/position";

const work = { slug: "w", kind: "text" as const, chapters: Array.from({ length: 12 }, () => ({ title: "" })), pages: [] };
const at = (chapter: number, updatedAt: number): Position => ({ chapter, block: 0, updatedAt });

let data: Record<string, Position>;
const store = {
  read: (key: string) => data[key] ?? null,
  write: (key: string, value: Position) => void (data[key] = value),
  remove: (key: string) => void delete data[key],
};
const save = vi.fn(async (_chapter: number, _block: number) => {});
let remote: Position | null;
const load = async () => remote;
const make = (options: { uid?: string; server?: Position | null; detached?: Position } = {}) =>
  createPositionKeeper({ work, server: null, store, save, load, now: () => 1000, ...options });

beforeEach(() => {
  vi.useFakeTimers();
  save.mockClear();
  data = {};
  remote = null;
});

test("로그인 전 위치는 처음 연 계정이 한 번만 가져가고 바로 서버에 올린다", () => {
  data["pos:guest:w"] = at(3, 500);
  expect(make({ uid: "a", server: at(1, 100) }).start()).toEqual(at(3, 500));
  vi.runAllTimers();
  expect(save).toHaveBeenCalledWith(3, 0);
  expect(data["pos:guest:w"]).toBeUndefined();
  expect(make({ uid: "b", server: at(9, 100) }).start()).toEqual(at(9, 100));
});

test("오래된 로그인 전 위치는 서버 위치를 덮지 않고 버린다", () => {
  data["pos:guest:w"] = at(3, 50);
  expect(make({ uid: "a", server: at(9, 100) }).start()).toEqual(at(9, 100));
  vi.runAllTimers();
  expect(save).not.toHaveBeenCalled();
  expect(data["pos:guest:w"]).toBeUndefined();
});

test("로그아웃한 화면은 위치를 유지하고 아무것도 남기지 않는다", () => {
  const keeper = make({ detached: at(10, 900) });
  expect(keeper.start()).toEqual(at(10, 900));
  expect(keeper.move(11, 0)?.chapter).toBe(11);
  vi.runAllTimers();
  expect(data).toEqual({});
  expect(save).not.toHaveBeenCalled();
});

test("옮기면 브라우저에 바로, 서버에는 1초 뒤 마지막 것만 저장한다", () => {
  const keeper = make({ uid: "a" });
  keeper.start();
  keeper.move(1, 0);
  keeper.move(2, 0);
  expect(data["pos:a:w"].chapter).toBe(2);
  expect(save).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1000);
  expect(save.mock.calls).toEqual([[2, 0]]);
});

test("다른 기기에서 더 읽었으면 돌아왔을 때 그 위치로 옮기고 낡은 위치는 올리지 않는다", async () => {
  const keeper = make({ uid: "a", server: at(2, 500) });
  keeper.start();
  remote = at(10, 800);
  const checking = keeper.refresh();
  expect(await checking).toEqual(at(10, 800));
  vi.runAllTimers();
  expect(save).not.toHaveBeenCalled();
  expect(data["pos:a:w"]).toEqual(at(10, 800));
});

test("서버가 더 새롭지 않으면 그대로 둔다", async () => {
  const keeper = make({ uid: "a", server: at(2, 500) });
  keeper.start();
  remote = at(2, 500);
  expect(await keeper.refresh()).toBeNull();
});

test("위치를 확인하는 동안 넘긴 쪽도 저장하고, 늦게 온 서버 위치는 버린다", async () => {
  const keeper = make({ uid: "a", server: at(1, 100) });
  keeper.start();
  remote = at(5, 2000);
  const checking = keeper.refresh();
  expect(keeper.move(2, 0)).toEqual(at(2, 1000));
  expect(await checking).toBeNull();
  vi.runAllTimers();
  expect(save).toHaveBeenLastCalledWith(2, 0);
});

test("같은 자리라도 다 읽음이 달라지면 저장한다", () => {
  const keeper = make({ uid: "a" });
  keeper.start();
  keeper.move(2, 0);
  expect(keeper.move(2, 0, 0, true)).toMatchObject({ done: true });
  vi.runAllTimers();
  expect(save).toHaveBeenLastCalledWith(2, 0, 0, true);
});
