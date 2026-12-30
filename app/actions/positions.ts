"use server";

import { getSessionUser } from "@/lib/auth/session";
import { getWork } from "@/lib/works/catalog";
import { createPositionService } from "@/lib/works/positions";
import { getPosition, savePositionDoc } from "@/lib/works/store";

const service = createPositionService(savePositionDoc, getWork);

export async function savePosition(slug: string, chapter: number, block: number, offset?: number, done?: boolean) {
  return service(await getSessionUser(), slug, chapter, block, offset, done);
}

export async function loadPosition(slug: string) {
  const user = await getSessionUser();
  if (!user || typeof slug !== "string" || !getWork(slug)) return null;
  return getPosition(user.uid, slug).catch(() => null);
}
