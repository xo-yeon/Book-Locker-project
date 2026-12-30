import WorkRow from "@/components/WorkRow";
import { catalog } from "@/lib/works/catalog";

export const metadata = { title: "읽을거리 · 북 라커" };

type Item = (typeof catalog)[number];
const shelves = [
  { hanja: "韓國文學", title: "한국 문학", match: (w: Item) => w.kind === "text" && w.lang === "ko" },
  { hanja: "英米古典", title: "영문학", match: (w: Item) => w.kind === "text" && w.lang === "en" },
  { hanja: "漫畵", title: "만화", match: (w: Item) => w.kind === "comic" },
];

export default function ReadPage() {
  return (
    <section className="page">
      <h1 className="page-title">읽을거리</h1>
      <p className="muted" style={{ textAlign: "center" }}>
        저작권 보호기간이 끝난 작품입니다.
      </p>
      {shelves.map((shelf) => (
        <section key={shelf.title}>
          <h2 className="section-title">
            <span lang="ko-Hani">{shelf.hanja}</span>
            <small>{shelf.title}</small>
          </h2>
          <WorkRow works={catalog.filter(shelf.match)} />
        </section>
      ))}
    </section>
  );
}
