import { notFound } from "next/navigation";
import { cache } from "react";
import BookCover from "@/components/BookCover";
import Reviews from "@/components/Reviews";
import ShelfButton from "@/components/ShelfButton";
import { getSessionUser } from "@/lib/auth/session";
import { defaultProviders, findBook } from "@/lib/books/service";
import { toIsbn13 } from "@/lib/books/normalize";
import { getShelfItem, listReviews } from "@/lib/library/store";
import styles from "./page.module.css";

const loadBook = cache((isbn13: string) => findBook(isbn13, defaultProviders()));

// 서재나 리뷰를 못 읽어도 책 정보는 보여준다.
async function loadLibrary(uid: string | undefined, isbn13: string) {
  try {
    const [shelf, reviews] = await Promise.all([uid ? getShelfItem(uid, isbn13) : null, listReviews(isbn13)]);
    return {
      status: shelf?.status ?? null,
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
  const book = await loadBook(isbn13);
  if (!book) notFound();
  const user = await getSessionUser();
  const library = await loadLibrary(user?.uid, isbn13);

  return (
    <article className="page">
      <header className={styles.head}>
        <BookCover url={book.coverUrl} title={book.title} />
        <div>
          <h1>{book.title}</h1>
          <p>{book.authors}</p>
          <p className="muted">
            {book.publisher} · ISBN {book.isbn13}
          </p>
          {library && <ShelfButton isbn13={isbn13} status={library.status} />}
        </div>
      </header>
      {book.description && (
        <section>
          <h2>책 소개</h2>
          <p className={styles.description}>{book.description}</p>
        </section>
      )}
      {library ? (
        <Reviews key={user?.uid ?? "guest"} isbn13={isbn13} reviews={library.reviews} />
      ) : (
        <p className="error">서재와 리뷰를 불러오지 못했습니다.</p>
      )}
      {book.source === "nl" && <p className="muted">국립중앙도서관 OpenAPI</p>}
    </article>
  );
}
