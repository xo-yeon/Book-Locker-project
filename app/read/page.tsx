import WorkRow from "@/components/WorkRow";
import { catalog } from "@/lib/works/catalog";

export const metadata = { title: "읽기 · 북 라커" };

const shelves = [
  { title: "한국 문학", match: (w: (typeof catalog)[number]) => w.kind === "text" && w.lang === "ko" },
  { title: "English", match: (w: (typeof catalog)[number]) => w.kind === "text" && w.lang === "en" },
  { title: "만화", match: (w: (typeof catalog)[number]) => w.kind === "comic" },
];

export default function ReadPage() {
  return (
    <section className="page">
      <h1>읽기</h1>
      <p className="muted">저작권 보호기간이 끝난 작품입니다.</p>
      {shelves.map((shelf) => (
        <section key={shelf.title}>
          <h2>{shelf.title}</h2>
          <WorkRow works={catalog.filter(shelf.match)} />
        </section>
      ))}
    </section>
  );
}
