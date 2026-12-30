import { defaultProviders, searchBooks } from "@/lib/books/service";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const query = (params.get("q") ?? "").trim();
  const page = Number(params.get("page") ?? "1");
  if (!query || query.length > 100 || !Number.isInteger(page) || page < 1) {
    return Response.json({ error: "invalid request" }, { status: 400 });
  }
  try {
    return Response.json(await searchBooks(query, page, defaultProviders()));
  } catch (error) {
    console.error((error as Error).message);
    return Response.json({ error: "search failed" }, { status: 502 });
  }
}
