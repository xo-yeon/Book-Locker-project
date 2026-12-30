import { Suspense } from "react";
import SearchView from "./SearchView";

export const metadata = { title: "검색 · 북 라커" };

export default function SearchPage() {
  return (
    <Suspense>
      <SearchView />
    </Suspense>
  );
}
