import type { ActionResult } from "@/lib/library/schema";
import { clampPosition, type Position } from "./position";
import type { Work } from "./schema";

type Save = (uid: string, slug: string, position: Position) => Promise<unknown>;
type Find = (slug: string) => Pick<Work, "kind" | "chapters" | "pages"> | undefined;

export function createPositionService(save: Save, find: Find) {
  return async (user: { uid: string } | null, slug: unknown, chapter: unknown, block: unknown, offset?: unknown, done?: unknown): Promise<ActionResult> => {
    if (!user) return { ok: false, error: "unauthorized" };
    const work = typeof slug === "string" ? find(slug) : undefined;
    if (!work) return { ok: false, error: "invalid" };
    const position = clampPosition(work, { chapter: chapter as number, block: block as number, offset: offset as number, done: done === true });
    try {
      await save(user.uid, slug as string, { ...position, updatedAt: Date.now() });
      return { ok: true };
    } catch (error) {
      console.error(`position save failed: ${(error as Error).message}`);
      return { ok: false, error: "failed" };
    }
  };
}
