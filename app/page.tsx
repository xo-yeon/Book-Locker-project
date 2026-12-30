import Link from "next/link";
import BookRow from "@/components/BookRow";
import { getSessionUser } from "@/lib/auth/session";
import { STATUS_LABELS, type ShelfItem } from "@/lib/library/schema";
import { listShelf } from "@/lib/library/store";

export default async function HomePage() {
  const user = await getSessionUser();
  const items: ShelfItem[] = user ? await listShelf(user.uid) : [];
  const rows = (["reading", "want"] as const)
    .map((status) => ({ status, books: items.filter((item) => item.status === status) }))
    .filter((row) => row.books.length);

  return (
    <section className="page">
      <h1>북 라커</h1>
      {rows.map((row) => (
        <section key={row.status}>
          <h2>{STATUS_LABELS[row.status]}</h2>
          <BookRow books={row.books} />
        </section>
      ))}
      {!rows.length && (
        <p>
          <Link href="/search">책을 검색해 보세요.</Link>
        </p>
      )}
    </section>
  );
}
