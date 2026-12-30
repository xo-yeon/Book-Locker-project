const check13 = (first12: string) => {
  const sum = [...first12].reduce((acc, d, i) => acc + Number(d) * (i % 2 ? 3 : 1), 0);
  return String((10 - (sum % 10)) % 10);
};

const isIsbn10 = (value: string) =>
  [...value].reduce((acc, d, i) => acc + (d === "X" ? 10 : Number(d)) * (10 - i), 0) % 11 === 0;

export function toIsbn13(raw: string): string | null {
  const value = raw.replace(/[\s-]/g, "").toUpperCase();
  if (/^\d{13}$/.test(value)) return check13(value.slice(0, 12)) === value[12] ? value : null;
  if (/^\d{9}[\dX]$/.test(value) && isIsbn10(value)) {
    const head = `978${value.slice(0, 9)}`;
    return head + check13(head);
  }
  return null;
}

const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

export function cleanText(raw: string): string {
  return raw
    .replace(/<br\s*\/?>|<\/(p|div|li)>/gi, "\n")
    .replace(/<\/?[a-z][^>]*>/gi, "")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, name: string) => {
      if (name[0] !== "#") return Object.hasOwn(entities, name.toLowerCase()) ? entities[name.toLowerCase()] : match;
      const code = name[1].toLowerCase() === "x" ? parseInt(name.slice(2), 16) : Number(name.slice(1));
      return code <= 0x10ffff ? String.fromCodePoint(code) : match;
    })
    .trim();
}

export function toHttps(url: string | undefined): string | null {
  if (!url || !/^https?:\/\//i.test(url)) return null;
  return url.replace(/^http:/i, "https:");
}
