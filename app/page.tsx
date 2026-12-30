import Link from "next/link";
import BookRow from "@/components/BookRow";
import Spread from "@/components/Spread";
import WorkRow from "@/components/WorkRow";
import { getSessionUser } from "@/lib/auth/session";
import { STATUS_LABELS, type ShelfItem } from "@/lib/library/schema";
import { listShelf } from "@/lib/library/store";
import { catalog, getWork } from "@/lib/works/catalog";
import { getPosition, listReadingSlugs } from "@/lib/works/store";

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
  const slugs = user ? await listReadingSlugs(user.uid).catch(() => []) : [];
  const reading = slugs.map(getWork).filter((work) => work !== undefined);
  const current = reading[0];
  const position = user && current ? await getPosition(user.uid, current.slug).catch(() => null) : null;
  const featured = current ?? getWork("dongbaek") ?? catalog[0];
  const rows = (["reading", "want"] as const)
    .map((status) => ({ status, books: items.filter((item) => item.status === status) }))
    .filter((row) => row.books.length);

  return (
    <section className="page">
      <h1 className="sr-only">북 라커</h1>
      {failed && <p className="error">서재를 불러오지 못했습니다.</p>}
      <Spread work={featured} position={position} />
      {reading.length > 1 && (
        <section>
          <h2 className="section-title">이어 읽기</h2>
          <WorkRow works={reading.slice(1)} />
        </section>
      )}
      {rows.map((row) => (
        <section key={row.status}>
          <h2 className="section-title">{STATUS_LABELS[row.status]}</h2>
          <BookRow books={row.books} />
        </section>
      ))}
      <section>
        <h2 className="section-title">
          <span lang="ko-Hani">韓國文學</span>
          <small>한국 문학</small>
        </h2>
        <WorkRow works={catalog.filter((work) => work.kind === "text" && work.lang === "ko")} />
      </section>
      <p style={{ textAlign: "center" }}>
        <Link href="/read">읽을거리 모두 보기</Link> · <Link href="/search">책 찾아보기</Link>
      </p>
    </section>
  );
}
