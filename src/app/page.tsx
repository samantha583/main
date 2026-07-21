import Link from "next/link";
import { prisma } from "@/lib/db";
import { serializeContract } from "@/lib/types";
import { getActionDate, getUrgency, formatDate, type Urgency } from "@/lib/dates";
import UrgencyBadge from "@/components/UrgencyBadge";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const contracts = await prisma.contract.findMany({
    orderBy: { updatedAt: "desc" },
  });
  const serialized = contracts.map(serializeContract);

  const withUrgency = serialized.map((c) => {
    const actionDate = getActionDate(c.endDate ? new Date(c.endDate) : null, c.noticeDays);
    return { contract: c, actionDate, urgency: getUrgency(actionDate) };
  });

  const counts: Record<Urgency, number> = {
    overdue: 0,
    urgent: 0,
    soon: 0,
    upcoming: 0,
    none: 0,
  };
  for (const { urgency } of withUrgency) counts[urgency]++;

  const needsAttention = withUrgency
    .filter((w) => w.urgency !== "none")
    .sort((a, b) => (a.actionDate?.getTime() ?? 0) - (b.actionDate?.getTime() ?? 0))
    .slice(0, 10);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-black/60 dark:text-white/60 mt-1">
          A quick view of every contract that needs your attention.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Overdue" value={counts.overdue} tone="red" />
        <StatCard label="Due within 7 days" value={counts.urgent} tone="orange" />
        <StatCard label="Due within 30 days" value={counts.soon} tone="amber" />
        <StatCard label="Due within 90 days" value={counts.upcoming} tone="blue" />
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-medium">Needs attention</h2>
          <Link href="/contracts" className="text-sm text-blue-600 hover:underline">
            View all contracts →
          </Link>
        </div>

        {needsAttention.length === 0 ? (
          <p className="text-sm text-black/60 dark:text-white/60 border rounded-lg border-black/10 dark:border-white/10 p-6 text-center">
            {serialized.length === 0
              ? "No contracts yet. Add your first one to get started."
              : "Nothing needs attention in the next 90 days. Nice."}
          </p>
        ) : (
          <div className="divide-y divide-black/10 dark:divide-white/10 border rounded-lg border-black/10 dark:border-white/10">
            {needsAttention.map(({ contract }) => (
              <Link
                key={contract.id}
                href={`/contracts/${contract.id}`}
                className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-black/[0.03] dark:hover:bg-white/[0.05]"
              >
                <div className="min-w-0">
                  <p className="font-medium truncate">{contract.title}</p>
                  <p className="text-sm text-black/60 dark:text-white/60 truncate">
                    {contract.counterparty ?? "No counterparty set"} · Ends {formatDate(contract.endDate)}
                    {contract.noticeDays ? ` · ${contract.noticeDays} days' notice required` : ""}
                  </p>
                </div>
                <UrgencyBadge endDate={contract.endDate} noticeDays={contract.noticeDays} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "red" | "orange" | "amber" | "blue";
}) {
  const toneClasses: Record<typeof tone, string> = {
    red: "text-red-700 dark:text-red-400",
    orange: "text-orange-700 dark:text-orange-400",
    amber: "text-amber-700 dark:text-amber-400",
    blue: "text-blue-700 dark:text-blue-400",
  };
  return (
    <div className="rounded-lg border border-black/10 dark:border-white/10 p-4">
      <p className={`text-3xl font-semibold ${toneClasses[tone]}`}>{value}</p>
      <p className="text-sm text-black/60 dark:text-white/60 mt-1">{label}</p>
    </div>
  );
}
