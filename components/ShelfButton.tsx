"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { removeShelf, setShelf } from "@/app/actions/library";
import { SHELF_STATUSES, STATUS_LABELS, type ActionResult, type ShelfStatus } from "@/lib/library/schema";
import { useAuth } from "./AuthProvider";
import styles from "./Library.module.css";

export default function ShelfButton({ isbn13, status }: { isbn13: string; status: ShelfStatus | null }) {
  const { user } = useAuth();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);

  function run(action: () => Promise<ActionResult>) {
    const login = `/login?next=/books/${isbn13}`;
    if (!user) return router.push(login);
    setFailed(false);
    startTransition(async () => {
      const result = await action().catch((): ActionResult => ({ ok: false, error: "failed" }));
      if (result.ok) return;
      if (result.error === "unauthorized") {
        router.push(login);
        router.refresh();
      } else setFailed(true);
    });
  }

  return (
    <div className={styles.actions}>
      {SHELF_STATUSES.map((value) => (
        <button
          key={value}
          type="button"
          className={status === value ? styles.selected : styles.option}
          aria-pressed={status === value}
          disabled={pending}
          onClick={() => run(() => setShelf(isbn13, value))}
        >
          {STATUS_LABELS[value]}
        </button>
      ))}
      {status && (
        <button type="button" className={styles.option} disabled={pending} onClick={() => run(() => removeShelf(isbn13))}>
          서재에서 빼기
        </button>
      )}
      {failed && <span className="error">저장에 실패했습니다.</span>}
    </div>
  );
}
