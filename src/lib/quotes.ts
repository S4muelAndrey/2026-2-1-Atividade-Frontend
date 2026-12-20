export const QUOTES_STORAGE_KEY = "quotes";
export const AUTHORS_STORAGE_KEY = "authors";

export type Quote = {
  id: number;
  quote: string;
  author: string;
};

type DummyJsonQuotesResponse = {
  quotes: Quote[];
  total: number;
  skip: number;
  limit: number;
};

function isValidQuote(value: unknown): value is Quote {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<Quote>;
  return (
    typeof candidate.id === "number" &&
    typeof candidate.quote === "string" &&
    typeof candidate.author === "string"
  );
}

export async function fetchQuotesFromApi(limit = 20): Promise<Quote[]> {
  const response = await fetch(`https://dummyjson.com/quotes?limit=${limit}`);

  if (!response.ok) {
    throw new Error("Não foi possível carregar as frases da API.");
  }

  const data = (await response.json()) as DummyJsonQuotesResponse;
  return Array.isArray(data.quotes) ? data.quotes.filter(isValidQuote) : [];
}

export function getStoredQuotes(): Quote[] | null {
  try {
    const raw = localStorage.getItem(QUOTES_STORAGE_KEY);
    if (raw === null) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return null;
    }

    return parsed.filter(isValidQuote);
  } catch {
    return null;
  }
}

export function saveStoredQuotes(quotes: Quote[]): void {
  localStorage.setItem(QUOTES_STORAGE_KEY, JSON.stringify(quotes));
}

export function getStoredAuthors(): string[] {
  try {
    const raw = localStorage.getItem(AUTHORS_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(
      (item): item is string =>
        typeof item === "string" && item.trim().length > 0,
    );
  } catch {
    return [];
  }
}

export function saveStoredAuthors(authors: string[]): void {
  localStorage.setItem(AUTHORS_STORAGE_KEY, JSON.stringify(authors));
}

export function mergeAuthors(existing: string[], incoming: string[]): string[] {
  const map = new Map<string, string>();

  for (const rawAuthor of [...existing, ...incoming]) {
    const trimmed = rawAuthor.trim();
    if (!trimmed) {
      continue;
    }

    const key = trimmed.toLowerCase();
    if (!map.has(key)) {
      map.set(key, trimmed);
    }
  }

  return Array.from(map.values()).sort((a, b) =>
    a.localeCompare(b, "pt-BR", { sensitivity: "base" }),
  );
}

export function nextQuoteId(quotes: Quote[]): number {
  if (quotes.length === 0) {
    return 1;
  }

  return Math.max(...quotes.map((item) => item.id)) + 1;
}
