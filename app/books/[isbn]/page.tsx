import { notFound } from "next/navigation";
import { cache } from "react";
import BookCover from "@/components/BookCover";
import { defaultProviders, findBook } from "@/lib/books/service";
import { toIsbn13 } from "@/lib/books/normalize";
import styles from "./page.module.css";

const loadBook = cache((isbn13: string) => findBook(isbn13, defaultProviders()));

export default async function BookPage({ params }: { params: Promise<{ isbn: string }> }) {
  const { isbn } = await params;
  const isbn13 = toIsbn13(isbn);
  if (!isbn13 || isbn13 !== isbn) notFound();
  const book = await loadBook(isbn13);
  if (!book) notFound();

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
        </div>
      </header>
      {book.description && (
        <section>
          <h2>책 소개</h2>
          <p className={styles.description}>{book.description}</p>
        </section>
      )}
      {book.source === "nl" && <p className="muted">국립중앙도서관 OpenAPI</p>}
    </article>
  );
}
