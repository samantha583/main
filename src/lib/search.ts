import type { Prisma } from "@/generated/prisma/client";

/**
 * Builds a Prisma where-clause that matches the query against every field a
 * user would plausibly search: title, counterparty, category, tags, notes,
 * and the full text extracted from the uploaded document (so you can find a
 * specific word or clause buried inside a contract).
 */
export function buildSearchWhere(query: string): Prisma.ContractWhereInput {
  const q = query.trim();
  if (!q) return {};

  return {
    OR: [
      { title: { contains: q } },
      { counterparty: { contains: q } },
      { category: { contains: q } },
      { tags: { contains: q } },
      { notes: { contains: q } },
      { extractedText: { contains: q } },
    ],
  };
}

/** Pulls a short snippet of text around the first match, for search results. */
export function getSnippet(text: string | null, query: string, radius = 80): string | null {
  if (!text || !query.trim()) return null;
  const idx = text.toLowerCase().indexOf(query.trim().toLowerCase());
  if (idx === -1) return null;
  const start = Math.max(0, idx - radius);
  const end = Math.min(text.length, idx + query.length + radius);
  const prefix = start > 0 ? "…" : "";
  const suffix = end < text.length ? "…" : "";
  return prefix + text.slice(start, end).trim() + suffix;
}
