import type { Work } from "./schema";

export interface Position {
  chapter: number;
  block: number;
  offset?: number; // 긴 문단 안에서 어디쯤인지. 0이면 남기지 않는다.
  done?: boolean; // 마지막 쪽까지 읽었는지
  updatedAt: number;
}

const within = (value: unknown, max: number) =>
  Number.isFinite(value) ? Math.min(max, Math.max(0, Math.trunc(value as number))) : 0;

export function clampPosition(
  work: Pick<Work, "kind" | "chapters" | "pages">,
  pos: Partial<Position> | null,
): Position {
  const length = work.kind === "comic" ? work.pages.length : work.chapters.length;
  const offset = work.kind !== "comic" && Number.isFinite(pos?.offset) ? Math.min(0.9999, pos!.offset!) : 0;
  return {
    ...(offset > 0 && { offset }),
    ...(pos?.done === true && { done: true }),
    chapter: within(pos?.chapter, Math.max(0, length - 1)),
    block: work.kind === "comic" ? 0 : within(pos?.block, 100_000),
    updatedAt: within(pos?.updatedAt, Number.MAX_SAFE_INTEGER),
  };
}

export function newerPosition(a: Position | null, b: Position | null): Position | null {
  if (!a || !b) return a ?? b;
  return b.updatedAt > a.updatedAt ? b : a;
}
