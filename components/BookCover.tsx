"use client";

import { useState } from "react";
import Cover from "./Cover";

export default function BookCover({ url, title, author }: { url: string | null; title: string; author?: string }) {
  const [failed, setFailed] = useState<string | null>(null);
  if (!url || failed === url) return <Cover title={title} author={author} />;
  return (
    <Cover
      title={title}
      image={
        // 표지 주소의 호스트가 공급처마다 달라 next/image를 쓰지 않는다.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt={title}
          onError={() => setFailed(url)}
          ref={(img) => {
            // 하이드레이션 전에 이미 실패한 이미지는 onError가 오지 않는다.
            if (img?.complete && img.naturalWidth === 0) setFailed(url);
          }}
        />
      }
    />
  );
}
