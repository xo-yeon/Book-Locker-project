"use client";

import { useState } from "react";
import BookRow from "@/components/BookRow";
import styles from "@/components/Library.module.css";
import { defaultTab, SHELF_STATUSES, STATUS_LABELS, type ShelfItem, type ShelfStatus } from "@/lib/library/schema";

export default function Shelf({ items }: { items: ShelfItem[] }) {
  const [tab, setTab] = useState<ShelfStatus>(() => defaultTab(items));
  const shown = items.filter((item) => item.status === tab);

  return (
    <section className="page">
      <h1>내 서재</h1>
      <div className={styles.actions}>
        {SHELF_STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            className={tab === status ? styles.selected : styles.option}
            aria-pressed={tab === status}
            onClick={() => setTab(status)}
          >
            {STATUS_LABELS[status]} {items.filter((item) => item.status === status).length}
          </button>
        ))}
      </div>
      {shown.length ? <BookRow books={shown} /> : <p>북을 소장하고 있지 않습니다.</p>}
    </section>
  );
}
