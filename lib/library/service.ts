import { toIsbn13 } from "@/lib/books/normalize";
import type { Book } from "@/lib/books/types";
import { REVIEW_MAX, SHELF_STATUSES, type ActionResult, type Review, type ShelfItem, type ShelfStatus } from "./schema";

export interface LibraryWriter {
  getShelfItem(uid: string, isbn13: string): Promise<ShelfItem | null>;
  setShelf(uid: string, item: ShelfItem): Promise<unknown>;
  removeShelf(uid: string, isbn13: string): Promise<unknown>;
  setReview(isbn13: string, review: Review): Promise<unknown>;
  removeReview(isbn13: string, uid: string): Promise<unknown>;
}

type User = { uid: string; nickname: string } | null;

const invalid: ActionResult = { ok: false, error: "invalid" };

// 액션의 인자는 브라우저에서 오므로 타입을 믿지 않는다.
export function createLibraryService(store: LibraryWriter, findBook: (isbn13: string) => Promise<Book | null>) {
  async function run(
    user: User,
    isbn: unknown,
    write: (user: NonNullable<User>, isbn13: string) => Promise<ActionResult | void>,
  ): Promise<ActionResult> {
    if (!user) return { ok: false, error: "unauthorized" };
    if (typeof isbn !== "string" || toIsbn13(isbn) !== isbn) return invalid;
    try {
      return (await write(user, isbn)) ?? { ok: true };
    } catch (error) {
      console.error(`library write failed: ${(error as Error).message}`);
      return { ok: false, error: "failed" };
    }
  }

  return {
    setShelf: (user: User, isbn: unknown, status: unknown) =>
      run(user, isbn, async ({ uid }, isbn13) => {
        if (!SHELF_STATUSES.includes(status as ShelfStatus)) return invalid;
        const saved = await store.getShelfItem(uid, isbn13);
        const book = saved ?? (await findBook(isbn13));
        if (!book) return invalid;
        const { title, authors, coverUrl } = book;
        await store.setShelf(uid, {
          isbn13,
          title,
          authors,
          coverUrl,
          status: status as ShelfStatus,
          updatedAt: Date.now(),
        });
      }),
    removeShelf: (user: User, isbn: unknown) =>
      run(user, isbn, async ({ uid }, isbn13) => {
        await store.removeShelf(uid, isbn13);
      }),
    saveReview: (user: User, isbn: unknown, rating: unknown, text: unknown) =>
      run(user, isbn, async ({ uid, nickname }, isbn13) => {
        const valid =
          typeof rating === "number" && Number.isInteger(rating) && rating >= 1 && rating <= 5;
        if (!valid || typeof text !== "string" || text.trim().length > REVIEW_MAX) return invalid;
        await store.setReview(isbn13, { uid, nickname, rating, text: text.trim(), updatedAt: Date.now() });
      }),
    deleteReview: (user: User, isbn: unknown) =>
      run(user, isbn, async ({ uid }, isbn13) => {
        await store.removeReview(isbn13, uid);
      }),
  };
}
