"use client";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <section className="page">
      <p className="error">정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</p>
      <button className="primary" onClick={retry}>
        다시 시도
      </button>
    </section>
  );
}
