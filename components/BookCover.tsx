"use client";

import { useState } from "react";
import styles from "./Book.module.css";

export default function BookCover({ url, title }: { url: string | null; title: string }) {
  const [failed, setFailed] = useState<string | null>(null);
  if (!url || failed === url) return <div className={styles.placeholder}>{title}</div>;
  return (
    // 표지 주소의 호스트가 공급처마다 달라 next/image를 쓰지 않는다.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={styles.cover}
      src={url}
      alt={title}
      onError={() => setFailed(url)}
      ref={(img) => {
        // 하이드레이션 전에 이미 실패한 이미지는 onError가 오지 않는다.
        if (img?.complete && img.naturalWidth === 0) setFailed(url);
      }}
    />
  );
}
