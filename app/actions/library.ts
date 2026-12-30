"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/auth/session";
import { defaultProviders, findBook } from "@/lib/books/service";
import type { ActionResult } from "@/lib/library/schema";
import { createLibraryService } from "@/lib/library/service";
import { firestoreWriter } from "@/lib/library/store";

const service = createLibraryService(firestoreWriter, (isbn13) => findBook(isbn13, defaultProviders()));

async function done(result: Promise<ActionResult>): Promise<ActionResult> {
  const value = await result;
  if (value.ok) revalidatePath("/", "layout");
  return value;
}

export async function setShelf(isbn13: string, status: string) {
  return done(service.setShelf(await getSessionUser(), isbn13, status));
}

export async function removeShelf(isbn13: string) {
  return done(service.removeShelf(await getSessionUser(), isbn13));
}

export async function saveReview(isbn13: string, rating: number, text: string) {
  return done(service.saveReview(await getSessionUser(), isbn13, rating, text));
}

export async function deleteReview(isbn13: string) {
  return done(service.deleteReview(await getSessionUser(), isbn13));
}
