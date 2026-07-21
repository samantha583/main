import Link from "next/link";
import { prisma } from "@/lib/db";
import { serializeContract } from "@/lib/types";
import { formatDate } from "@/lib/dates";
import UrgencyBadge from "@/components/UrgencyBadge";

export const dynamic = "force-dynamic";

export default async function ContractsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; category?: string }>;
}) {
  const { status, category } = await searchParams;

  const contracts = await prisma.contract.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(category ? { category } : {}),
    },
    orderBy: { updatedAt: "desc" },
  });
  const serialized = contracts.map(serializeContract);

  const categories = Array.from(
    new Set(
      (await prisma.contract.findMany({ select: { category: true } }))
        .map((c) => c.category)
        .filter((c): c is string => Boolean(c)),
    ),
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Contract Repository</h1>
        <Link
          href="/contracts/new"
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + New Contract
        </Link>
      </div>

      <div className="flex flex-wrap gap-2 text-sm">
        <FilterLink label="All statuses" param="status" value={undefined} current={status} category={category} />
        {["active", "draft", "expired", "terminated"].map((s) => (
          <FilterLink key={s} label={s} param="status" value={s} current={status} category={category} />
        ))}
        {categories.length > 0 && (
          <>
            <span className="mx-2 text-black/20 dark:text-white/20">|</span>
            <FilterLink label="All categories" param="category" value={undefined} current={category} status={status} />
            {categories.map((c) => (
              <FilterLink key={c} label={c} param="category" value={c} current={category} status={status} />
            ))}
          </>
        )}
      </div>

      {serialized.length === 0 ? (
        <p className="text-sm text-black/60 dark:text-white/60 border rounded-lg border-black/10 dark:border-white/10 p-8 text-center">
          No contracts match. {status || category ? "Try clearing filters, or " : ""}
          <Link href="/contracts/new" className="text-blue-600 hover:underline">
            add your first contract
          </Link>
          .
        </p>
      ) : (
        <div className="divide-y divide-black/10 dark:divide-white/10 border rounded-lg border-black/10 dark:border-white/10">
          {serialized.map((contract) => (
            <Link
              key={contract.id}
              href={`/contracts/${contract.id}`}
              className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-black/[0.03] dark:hover:bg-white/[0.05]"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-medium truncate">{contract.title}</p>
                  <span className="text-xs uppercase tracking-wide text-black/40 dark:text-white/40">
                    {contract.status}
                  </span>
                </div>
                <p className="text-sm text-black/60 dark:text-white/60 truncate">
                  {contract.counterparty ?? "No counterparty"}
                  {contract.category ? ` · ${contract.category}` : ""}
                  {contract.endDate ? ` · Ends ${formatDate(contract.endDate)}` : ""}
                </p>
              </div>
              <UrgencyBadge endDate={contract.endDate} noticeDays={contract.noticeDays} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function FilterLink({
  label,
  param,
  value,
  current,
  status,
  category,
}: {
  label: string;
  param: "status" | "category";
  value: string | undefined;
  current: string | undefined;
  status?: string;
  category?: string;
}) {
  const params = new URLSearchParams();
  if (param === "status") {
    if (value) params.set("status", value);
    if (category) params.set("category", category);
  } else {
    if (status) params.set("status", status);
    if (value) params.set("category", value);
  }
  const active = current === value || (!current && !value);
  const href = params.toString() ? `/contracts?${params}` : "/contracts";

  return (
    <Link
      href={href}
      className={`rounded-full border px-3 py-1 capitalize ${
        active
          ? "border-blue-600 bg-blue-600 text-white"
          : "border-black/10 dark:border-white/10 hover:bg-black/[0.03] dark:hover:bg-white/[0.05]"
      }`}
    >
      {label}
    </Link>
  );
}
