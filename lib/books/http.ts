import { BookProviderError } from "./types";

// 오류 메시지에 URL을 넣지 않는다. URL에 API 키가 들어 있다.
export async function getText(url: URL, fetcher: typeof fetch): Promise<string> {
  try {
    const response = await fetcher(url, { cache: "no-store", signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new BookProviderError(`HTTP ${response.status}`);
    return await response.text();
  } catch (error) {
    if (error instanceof BookProviderError) throw error;
    throw new BookProviderError("request failed");
  }
}

export function parseJson(text: string): Record<string, unknown> {
  try {
    const value = JSON.parse(text);
    if (value && typeof value === "object") return value;
  } catch {}
  throw new BookProviderError("unexpected response");
}
