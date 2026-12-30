import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { listShelf } from "@/lib/library/store";
import Shelf from "./Shelf";

export const metadata = { title: "나의 서재 · 북 라커" };

export default async function LibraryPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/library");
  return <Shelf items={await listShelf(user.uid)} />;
}
