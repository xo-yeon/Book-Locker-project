import data from "@/content/catalog.json";
import { checkWork, type Work } from "./schema";

// 만료 근거가 빠진 작품이 있으면 빌드가 실패한다.
export const catalog = data as Work[];
for (const work of catalog) {
  const problems = checkWork(work);
  if (problems.length) throw new Error(`catalog ${work.slug}: ${problems.join(", ")}`);
}

export const getWork = (slug: string) => catalog.find((work) => work.slug === slug);
