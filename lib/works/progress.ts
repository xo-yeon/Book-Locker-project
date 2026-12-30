import { clampPosition } from "./position";
import type { Work } from "./schema";

// 읽은 비율(0~100). 글은 문단 수, 만화는 쪽 수 기준.
export function progressPercent(
  work: Pick<Work, "kind" | "chapters" | "pages">,
  position: { chapter: number; block: number; done?: boolean },
): number {
  if (position.done) return 100;
  const { chapter, block } = clampPosition(work, position);
  if (work.kind === "comic") return Math.round(((chapter + 1) / work.pages.length) * 100);
  const counts = work.chapters.map((c) => c.blocks ?? 0);
  const total = counts.reduce((sum, n) => sum + n, 0);
  if (!total) return 0;
  const before = counts.slice(0, chapter).reduce((sum, n) => sum + n, 0);
  return Math.round(((before + Math.min(block, Math.max(0, counts[chapter] - 1))) / total) * 100);
}

export const isFinished = (
  work: Parameters<typeof progressPercent>[0],
  position: Parameters<typeof progressPercent>[1],
) => position.done === true || (work.kind === "comic" && progressPercent(work, position) === 100);
