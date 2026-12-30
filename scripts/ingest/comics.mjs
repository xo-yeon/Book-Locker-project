import { mkdir } from "node:fs/promises";
import sharp from "sharp";
import { addToCatalog, get, sleep, TODAY } from "./common.mjs";

const vieuxBois = Array.from({ length: 96 }, (_, i) => `Histoire de Mr Vieux Bois - par Töpffer - bpt6k9117448q (${String(i + 1).padStart(2, "0")} of 96).jpg`)
  // 앞뒤의 표지와 백지를 뺀다.
  .slice(1, 93);

const works = [
  {
    slug: "little-nemo-1905", lang: "en", title: "Little Nemo in Slumberland (1905)", author: "Winsor McCay",
    authorDeathYear: 1934, firstPublished: 1905, category: "Little_Nemo_in_Slumberland",
    files: ["Little Nemo 1905-10-15.jpg", "Little Nemo in Slumberland (1905-10-22).jpeg", "Little Nemo 1905-10-29.jpg", "Little Nemo 1905-11-05.jpg", "Little Nemo 1905-11-12.jpg", "Little Nemo 1905-11-26.jpg", "Little Nemo 1905-12-10.jpg", "Little Nemo 1905-12-17.jpg", "Little Nemo 1905-12-24.jpg"],
  },
  {
    slug: "rarebit-fiend", lang: "en", title: "Dream of the Rarebit Fiend", author: "Winsor McCay",
    authorDeathYear: 1934, firstPublished: 1905, category: "Dream_of_the_Rarebit_Fiend",
    files: ["Dream of the Rarebit Fiend 1905-01-28.png", "Winsor McCay - Dream of the Rarebit Fiend 1905-03-04.png", "Winsor McCay - Dream of the Rarebit Fiend (1909-06-05).jpg", "Winsor McCay - Dream of the Rarebit Fiend 1910-08-21.png", "Winsor McCay - Dream of the Rarebit Fiend 1913-05-25.png"],
  },
  {
    slug: "vieux-bois", lang: "fr", title: "Histoire de M. Vieux Bois", author: "Rodolphe Töpffer",
    authorDeathYear: 1846, firstPublished: 1837, category: "Histoire_de_Monsieur_Vieux_Bois", files: vieuxBois,
    // 펼친면의 왼쪽은 빈 종이라 오른쪽 면만 남긴다.
    rightHalf: true,
  },
];

for (const { category, files, rightHalf, ...work } of works) {
  await mkdir(`public/works/${work.slug}`, { recursive: true });
  const pages = [];
  for (let start = 0; start < files.length; start += 40) {
    const names = files.slice(start, start + 40);
    const query = new URLSearchParams({ action: "query", titles: names.map((n) => `File:${n}`).join("|"), prop: "imageinfo", iiprop: "url|extmetadata", iiurlwidth: "1600", iiextmetadatafilter: "LicenseShortName", format: "json", formatversion: "2" });
    const body = await (await get(`https://commons.wikimedia.org/w/api.php?${query}`)).json();
    const byTitle = new Map(body.query.pages.map((p) => [p.title.slice(5), p.imageinfo?.[0]]));
    for (const name of names) {
      const info = byTitle.get(name.normalize("NFC"));
      if (!info) throw new Error(`없는 파일: ${name}`);
      const license = info.extmetadata?.LicenseShortName?.value;
      if (license !== "Public domain" && license !== "CC0") throw new Error(`${name}: 라이선스 ${license}`);
      const bytes = Buffer.from(await (await get(info.thumburl)).arrayBuffer());
      let image = sharp(bytes);
      if (rightHalf) {
        const meta = await image.metadata();
        const left = Math.round(meta.width * 0.495);
        image = image.extract({ left, top: 0, width: meta.width - left, height: meta.height });
      }
      const { width, height } = await image.resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 72 }).toFile(`public/works/${work.slug}/${pages.length}.webp`);
      pages.push({ width, height });
      await sleep(1500);
    }
  }
  await addToCatalog({
    ...work, kind: "comic",
    sourceUrl: `https://commons.wikimedia.org/wiki/Category:${category}`,
    rights: `${work.firstPublished}년 발표, 저작자 ${work.authorDeathYear}년 사망. Wikimedia Commons의 퍼블릭 도메인 표시 확인.`,
    checkedAt: TODAY, chapters: [], pages,
  });
  console.log(work.title, pages.length);
}
