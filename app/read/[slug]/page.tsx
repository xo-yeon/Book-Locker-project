import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getWork } from "@/lib/works/catalog";
import { getPosition } from "@/lib/works/store";
import ComicViewer from "./ComicViewer";
import TextViewer from "./TextViewer";

export default async function WorkPage({ params }: { params: Promise<{ slug: string }> }) {
  const work = getWork((await params).slug);
  if (!work) notFound();
  const user = await getSessionUser();
  // 서버 위치를 못 읽어도 작품은 열린다.
  const saved = user
    ? await getPosition(user.uid, work.slug).catch((error: Error) => {
        console.error(`position read failed: ${error.message}`);
        return null;
      })
    : null;
  const Viewer = work.kind === "comic" ? ComicViewer : TextViewer;

  return (
    <article className="page">
      <h1>{work.title}</h1>
      <p className="muted">{work.author}</p>
      <Viewer key={work.slug} work={work} saved={saved} />
      <footer className="muted">
        <p>
          {work.rights} (확인일 {work.checkedAt}) ·{" "}
          <a href={work.sourceUrl} target="_blank" rel="noreferrer">
            출처
          </a>
        </p>
      </footer>
    </article>
  );
}
