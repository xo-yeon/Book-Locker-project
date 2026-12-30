import { mkdir, readFile, writeFile } from "node:fs/promises";

// 개인 정보 없이 앱 이름만 알린다.
export const UA = "booklocker-ingest/0.1 (https://github.com/xo-yeon/Book-Locker-project)";
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
export const TODAY = new Date().toISOString().slice(0, 10);

export async function get(url) {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(url, { headers: { "user-agent": UA } });
    if (response.ok) return response;
    if (attempt === 6) throw new Error(`HTTP ${response.status} ${url}`);
    await sleep(attempt * 15000);
  }
}

export async function saveChapters(slug, chapters) {
  await mkdir(`public/works/${slug}`, { recursive: true });
  for (const [n, chapter] of chapters.entries())
    await writeFile(`public/works/${slug}/${n}.json`, JSON.stringify(chapter));
}

export async function addToCatalog(work) {
  const path = "content/catalog.json";
  const catalog = JSON.parse(await readFile(path, "utf8").catch(() => "[]"));
  const index = catalog.findIndex((w) => w.slug === work.slug);
  if (index < 0) catalog.push(work);
  else catalog[index] = work;
  await writeFile(path, JSON.stringify(catalog, null, 2) + "\n");
}
