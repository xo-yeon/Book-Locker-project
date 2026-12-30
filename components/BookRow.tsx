import Link from "next/link";
import type { Book } from "@/lib/books/types";
import BookCover from "./BookCover";
import styles from "./Book.module.css";

export type BookSummary = Pick<Book, "isbn13" | "title" | "authors" | "coverUrl">;

export default function BookRow({ books }: { books: BookSummary[] }) {
  return (
    <ul className={styles.row}>
      {books.map((book, index) => (
        <li key={`${book.isbn13}-${index}`} className={styles.item}>
          <Link href={`/books/${book.isbn13}`}>
            <BookCover url={book.coverUrl} title={book.title} />
            <p className={styles.title}>{book.title}</p>
            <p className={styles.author}>{book.authors}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
