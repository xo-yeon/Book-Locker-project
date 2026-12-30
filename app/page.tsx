import Link from "next/link";
import BookRow from "@/components/BookRow";
import { getSessionUser } from "@/lib/auth/session";
import { STATUS_LABELS, type ShelfItem } from "@/lib/library/schema";
import { listShelf } from "@/lib/library/store";

export default async function HomePage() {
  const user = await getSessionUser();
  // 서재를 못 읽어도 홈은 열린다.
  let failed = false;
  const items: ShelfItem[] = user
    ? await listShelf(user.uid).catch((error: Error) => {
        console.error(`shelf read failed: ${error.message}`);
        failed = true;
        return [];
      })
    : [];
  const rows = (["reading", "want"] as const)
    .map((status) => ({ status, books: items.filter((item) => item.status === status) }))
    .filter((row) => row.books.length);

  return (
    <section className="page">
      <h1>북 라커</h1>
      {failed && <p className="error">서재를 불러오지 못했습니다.</p>}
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
