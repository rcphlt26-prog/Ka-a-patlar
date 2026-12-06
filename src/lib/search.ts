export type SearchEntry = {
  slug: string;
  title: string;
  description: string;
  categorySlug: string;
  categoryTitle: string;
  keywords: string[];
  live: boolean;
};

/** Türkçe karakterleri ve büyük/küçük harf farkını yok sayan normalizasyon. */
export function normalize(value: string): string {
  return value
    .toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .trim();
}

function scoreEntry(entry: SearchEntry, tokens: string[]): number {
  const title = normalize(entry.title);
  const category = normalize(entry.categoryTitle);
  const description = normalize(entry.description);
  const keywords = entry.keywords.map(normalize);

  let total = 0;
  for (const token of tokens) {
    let score = 0;
    if (title.includes(token)) {
      score += title.split(/\s+/).some((w) => w.startsWith(token)) ? 5 : 3;
    }
    if (keywords.some((k) => k.includes(token))) score += 3;
    if (category.includes(token)) score += 1;
    if (description.includes(token)) score += 1;
    // Her sözcük bir yerde eşleşmeli (AND mantığı).
    if (score === 0) return 0;
    total += score;
  }
  return total;
}

export function searchCalculators(
  entries: SearchEntry[],
  query: string,
): SearchEntry[] {
  const tokens = normalize(query).split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];

  return entries
    .map((entry) => ({ entry, score: scoreEntry(entry, tokens) }))
    .filter((r) => r.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.entry.title.localeCompare(b.entry.title, "tr-TR"),
    )
    .map((r) => r.entry);
}
