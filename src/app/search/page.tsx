import Link from "next/link";
import { prisma } from "@/lib/db";
import { serializeContract } from "@/lib/types";
import { buildSearchWhere, getSnippet } from "@/lib/search";
import { formatDate } from "@/lib/dates";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;

  const contracts = q.trim()
    ? (await prisma.contract.findMany({ where: buildSearchWhere(q), orderBy: { updatedAt: "desc" } })).map(
        serializeContract,
      )
    : [];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Search</h1>
        <p className="text-sm text-black/60 dark:text-white/60 mt-1">
          Find any word or clause across all your contracts — titles, counterparties, tags, notes, and the full text of
          uploaded documents.
        </p>
      </div>

      <form action="/search" method="GET" className="flex gap-2">
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="e.g. “auto-renew”, “indemnification”, a vendor name…"
          className="flex-1 rounded-md border border-black/10 dark:border-white/15 bg-transparent px-4 py-2 text-sm outline-none focus:border-blue-500"
          autoFocus
        />
        <button
          type="submit"
          className="rounded-md bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Search
        </button>
      </form>

      {q.trim() && (
        <div>
          <p className="text-sm text-black/60 dark:text-white/60 mb-3">
            {contracts.length} result{contracts.length === 1 ? "" : "s"} for “{q}”
          </p>

          {contracts.length === 0 ? (
            <p className="text-sm border rounded-lg border-black/10 dark:border-white/10 p-6 text-center text-black/60 dark:text-white/60">
              No matches. Try a different word or phrase.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {contracts.map((contract) => {
                const snippet =
                  getSnippet(contract.extractedText, q) ??
                  getSnippet(contract.notes, q) ??
                  null;
                return (
                  <Link
                    key={contract.id}
                    href={`/contracts/${contract.id}`}
                    className="block rounded-lg border border-black/10 dark:border-white/10 p-4 hover:bg-black/[0.03] dark:hover:bg-white/[0.05]"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-medium">{contract.title}</p>
                      <p className="text-xs text-black/40 dark:text-white/40 shrink-0">
                        Updated {formatDate(contract.updatedAt)}
                      </p>
                    </div>
                    <p className="text-sm text-black/60 dark:text-white/60">
                      {contract.counterparty ?? "No counterparty"}
                      {contract.category ? ` · ${contract.category}` : ""}
                    </p>
                    {snippet && (
                      <p className="text-sm mt-2 bg-yellow-50 dark:bg-yellow-950/40 rounded px-2 py-1 text-black/80 dark:text-white/80">
                        …{highlightMatch(snippet, q)}
                      </p>
                    )}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function highlightMatch(snippet: string, query: string): React.ReactNode {
  const idx = snippet.toLowerCase().indexOf(query.trim().toLowerCase());
  if (idx === -1) return snippet;
  return (
    <>
      {snippet.slice(0, idx)}
      <mark className="bg-yellow-300 dark:bg-yellow-600 rounded px-0.5">
        {snippet.slice(idx, idx + query.trim().length)}
      </mark>
      {snippet.slice(idx + query.trim().length)}
    </>
  );
}
