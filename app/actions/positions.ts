"use server";

import { getSessionUser } from "@/lib/auth/session";
import { getWork } from "@/lib/works/catalog";
import { createPositionService } from "@/lib/works/positions";
import { savePositionDoc } from "@/lib/works/store";

const service = createPositionService(savePositionDoc, getWork);

export async function savePosition(slug: string, chapter: number, block: number) {
  return service(await getSessionUser(), slug, chapter, block);
}
