import { notFound } from "next/navigation";
import { cache } from "react";
import BookCover from "@/components/BookCover";
import Reviews from "@/components/Reviews";
import ShelfButton from "@/components/ShelfButton";
import { getSessionUser } from "@/lib/auth/session";
import { defaultProviders, findBook } from "@/lib/books/service";
import { toIsbn13 } from "@/lib/books/normalize";
import { loadBookView } from "@/lib/library/book-view";
import { getShelfItem, listReviews } from "@/lib/library/store";
import styles from "./page.module.css";

const loadBook = cache((isbn13: string) => findBook(isbn13, defaultProviders()));

// 서재나 리뷰를 못 읽어도 책 정보는 보여준다.
async function loadShelfItem(uid: string | undefined, isbn13: string) {
  if (!uid) return null;
  return getShelfItem(uid, isbn13).catch((error: Error) => {
    console.error(`shelf read failed: ${error.message}`);
    return undefined;
  });
}

async function loadReviews(uid: string | undefined, isbn13: string) {
  try {
    const reviews = await listReviews(isbn13);
    return {
      reviews: reviews.map(({ uid: author, nickname, rating, text }) => ({
        nickname,
        rating,
        text,
        mine: author === uid,
      })),
    };
  } catch (error) {
    console.error(`library read failed: ${(error as Error).message}`);
    return null;
  }
}

export default async function BookPage({ params }: { params: Promise<{ isbn: string }> }) {
  const { isbn } = await params;
  const isbn13 = toIsbn13(isbn);
  if (!isbn13 || isbn13 !== isbn) notFound();
  const user = await getSessionUser();
  const saved = await loadShelfItem(user?.uid, isbn13);
  const book = await loadBookView(() => loadBook(isbn13), saved ?? null);
  if (!book) notFound();
  const library = await loadReviews(user?.uid, isbn13);

  return (
    <article className="page">
      <header className={styles.head}>
        <BookCover url={book.coverUrl} title={book.title} author={book.authors} />
        <div>
          <h1>{book.title}</h1>
          <p>{book.authors}</p>
          <p className="muted">
            {book.publisher && `${book.publisher} · `}ISBN {book.isbn13}
          </p>
          {saved !== undefined && <ShelfButton isbn13={isbn13} status={saved?.status ?? null} />}
        </div>
      </header>
      {book.description && (
        <section>
          <h2 className="section-title">책 소개</h2>
          <p className={styles.description}>{book.description}</p>
        </section>
      )}
      {library ? (
        <Reviews key={user?.uid ?? "guest"} isbn13={isbn13} reviews={library.reviews} />
      ) : (
        <p className="error">리뷰를 불러오지 못했습니다.</p>
      )}
      {saved === undefined && <p className="error">서재를 불러오지 못했습니다.</p>}
      {book.source === "nl" && <p className="muted">국립중앙도서관 OpenAPI</p>}
    </article>
  );
}
