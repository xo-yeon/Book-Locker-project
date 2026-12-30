"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import BookRow from "@/components/BookRow";
import { PAGE_SIZE, type SearchResult } from "@/lib/books/types";

type State = { key: string; result?: SearchResult; failed?: boolean };

export default function SearchView() {
  const router = useRouter();
  const params = useSearchParams();
  const query = (params.get("q") ?? "").trim();
  const page = Math.max(1, Math.trunc(Number(params.get("page"))) || 1);
  const [attempt, setAttempt] = useState(0);
  const key = `${query}\n${page}\n${attempt}`;
  const [state, setState] = useState<State>({ key: "" });

  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    fetch(`/api/books/search?${new URLSearchParams({ q: query, page: String(page) })}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        setState({ key, result: await response.json() });
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ key, failed: true });
      });
    return () => controller.abort();
  }, [key, query, page]);

  const go = (q: string, p: number) => router.push(`/search?${new URLSearchParams({ q, page: String(p) })}`);
  const loading = query !== "" && state.key !== key;
  const result = loading ? undefined : state.result;

  return (
    <section className="page">
      <h1 className="page-title">찾아보기</h1>
      <form
        style={{ display: "flex", justifyContent: "center", gap: 10 }}
        key={query}
        onSubmit={(event) => {
          event.preventDefault();
          const q = String(new FormData(event.currentTarget).get("q")).trim();
          if (!q) return;
          if (q === query && page === 1) setAttempt((n) => n + 1);
          else go(q, 1);
        }}
      >
        <input name="q" defaultValue={query} maxLength={100} placeholder="책 제목을 입력하세요" aria-label="검색어" style={{ flex: "0 1 420px", minWidth: 0 }} />
        <button className="primary">검색</button>
      </form>

      {loading && <p className="muted">검색 중…</p>}
      {!loading && query && state.failed && <p className="error">검색에 실패했습니다. 잠시 후 다시 시도해 주세요.</p>}
      {query && result && (
        <>
          {result.books.length === 0 ? (
            <p>
              {page * PAGE_SIZE < result.total
                ? "이 쪽에는 표시할 책이 없습니다. 다음 쪽을 확인해 주세요."
                : `'${query}'에 대한 도서 검색 결과가 없습니다.`}
            </p>
          ) : (
            <BookRow books={result.books} />
          )}
          {result.source === "nl" && <p className="muted">국립중앙도서관 OpenAPI</p>}
          {page > 1 && <button onClick={() => go(query, page - 1)}>이전</button>}{" "}
          {page * PAGE_SIZE < result.total && <button onClick={() => go(query, page + 1)}>다음</button>}
        </>
      )}
    </section>
  );
}
