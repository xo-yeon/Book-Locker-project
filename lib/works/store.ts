import "server-only";
import { adminDb } from "@/lib/firebase/admin";
import type { Position } from "./position";

const positions = (uid: string) => adminDb().collection("users").doc(uid).collection("positions");

export const savePositionDoc = (uid: string, slug: string, position: Position) => positions(uid).doc(slug).set(position);

export async function getPosition(uid: string, slug: string): Promise<Position | null> {
  return ((await positions(uid).doc(slug).get()).data() as Position | undefined) ?? null;
}

// 최근에 읽은 순서
export async function listReading(uid: string): Promise<{ slug: string; position: Position }[]> {
  const snapshot = await positions(uid).orderBy("updatedAt", "desc").limit(20).get();
  return snapshot.docs.map((doc) => ({ slug: doc.id, position: doc.data() as Position }));
}
