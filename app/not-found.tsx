import Link from "next/link";

export default function NotFound() {
  return (
    <section className="page">
      <h1 className="page-title">찾는 쪽이 없습니다</h1>
      <p style={{ textAlign: "center" }}>페이지를 찾을 수 없습니다.</p>
      <p style={{ textAlign: "center" }}>
        <Link href="/">첫머리</Link> · <Link href="/read">읽을거리</Link>
      </p>
    </section>
  );
}
