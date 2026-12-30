import Link from "next/link";

export default function HomePage() {
  return (
    <section className="page">
      <h1>북 라커</h1>
      <p>
        <Link href="/search">책을 검색해 보세요.</Link>
      </p>
    </section>
  );
}
