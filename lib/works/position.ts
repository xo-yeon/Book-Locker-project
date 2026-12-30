import type { Work } from "./schema";

export interface Position {
  chapter: number;
  block: number;
  updatedAt: number;
}

const within = (value: unknown, max: number) =>
  Number.isFinite(value) ? Math.min(max, Math.max(0, Math.trunc(value as number))) : 0;

export function clampPosition(
  work: Pick<Work, "kind" | "chapters" | "pages">,
  pos: Partial<Position> | null,
): Position {
  const length = work.kind === "comic" ? work.pages.length : work.chapters.length;
  return {
    chapter: within(pos?.chapter, Math.max(0, length - 1)),
    block: work.kind === "comic" ? 0 : within(pos?.block, 100_000),
    updatedAt: within(pos?.updatedAt, Number.MAX_SAFE_INTEGER),
  };
}

export function newerPosition(a: Position | null, b: Position | null): Position | null {
  if (!a || !b) return a ?? b;
  return b.updatedAt > a.updatedAt ? b : a;
}
