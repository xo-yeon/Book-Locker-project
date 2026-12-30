export const SHELF_STATUSES = ["want", "reading", "done"] as const;
export type ShelfStatus = (typeof SHELF_STATUSES)[number];

export const STATUS_LABELS: Record<ShelfStatus, string> = { want: "읽고 싶음", reading: "읽는 중", done: "다 읽음" };

export const defaultTab = (items: { status: ShelfStatus }[]): ShelfStatus =>
  (["reading", "want", "done"] as const).find((status) => items.some((item) => item.status === status)) ?? "reading";

export const REVIEW_MAX = 1000;

export interface ShelfItem {
  isbn13: string;
  title: string;
  authors: string;
  coverUrl: string | null;
  status: ShelfStatus;
  updatedAt: number;
}

export interface Review {
  uid: string;
  nickname: string;
  rating: number;
  text: string;
  updatedAt: number;
}

export type ActionResult = { ok: true } | { ok: false; error: "unauthorized" | "invalid" | "failed" };
