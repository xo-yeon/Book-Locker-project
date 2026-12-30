import "server-only";
import { adminDb } from "@/lib/firebase/admin";
import type { Review, ShelfItem } from "./schema";
import type { LibraryWriter } from "./service";

const shelf = (uid: string) => adminDb().collection("users").doc(uid).collection("shelf");
const reviews = (isbn13: string) => adminDb().collection("books").doc(isbn13).collection("reviews");

export async function getShelfItem(uid: string, isbn13: string): Promise<ShelfItem | null> {
  const doc = await shelf(uid).doc(isbn13).get();
  return (doc.data() as ShelfItem | undefined) ?? null;
}

export const firestoreWriter: LibraryWriter = {
  getShelfItem,
  setShelf: (uid, item) => shelf(uid).doc(item.isbn13).set(item),
  removeShelf: (uid, isbn13) => shelf(uid).doc(isbn13).delete(),
  setReview: (isbn13, review) => reviews(isbn13).doc(review.uid).set(review),
  removeReview: (isbn13, uid) => reviews(isbn13).doc(uid).delete(),
};

export async function listShelf(uid: string): Promise<ShelfItem[]> {
  const snapshot = await shelf(uid).orderBy("updatedAt", "desc").get();
  return snapshot.docs.map((doc) => doc.data() as ShelfItem);
}

export async function listReviews(isbn13: string): Promise<Review[]> {
  const snapshot = await reviews(isbn13).orderBy("updatedAt", "desc").limit(50).get();
  return snapshot.docs.map((doc) => doc.data() as Review);
}
