import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { serializeContract } from "@/lib/types";
import { formatDate, getActionDate, getUrgency, URGENCY_LABEL } from "@/lib/dates";
import UrgencyBadge from "@/components/UrgencyBadge";
import DeleteContractButton from "@/components/DeleteContractButton";

export const dynamic = "force-dynamic";

export default async function ContractDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const contract = await prisma.contract.findUnique({ where: { id } });
  if (!contract) notFound();

  const c = serializeContract(contract);
  const actionDate = getActionDate(c.endDate ? new Date(c.endDate) : null, c.noticeDays);
  const urgency = getUrgency(actionDate);
  const tags = c.tags ? c.tags.split(",").map((t) => t.trim()).filter(Boolean) : [];

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-semibold">{c.title}</h1>
            <span className="text-xs uppercase tracking-wide rounded-full border border-black/10 dark:border-white/15 px-2 py-0.5">
              {c.status}
            </span>
            {c.aiExtracted && (
              <span className="text-xs rounded-full border border-purple-300 text-purple-700 dark:border-purple-800 dark:text-purple-400 px-2 py-0.5">
                ✨ AI-extracted
              </span>
            )}
          </div>
          {c.counterparty && <p className="text-black/60 dark:text-white/60 mt-1">{c.counterparty}</p>}
        </div>
        <div className="flex gap-2 shrink-0">
          <Link
            href={`/contracts/${c.id}/edit`}
            className="rounded-md border border-black/10 dark:border-white/15 px-4 py-2 text-sm font-medium hover:bg-black/[0.03] dark:hover:bg-white/[0.05]"
          >
            Edit
          </Link>
          <DeleteContractButton id={c.id} title={c.title} />
        </div>
      </div>

      {urgency !== "none" && (
        <div className="rounded-lg border border-black/10 dark:border-white/10 p-4 flex items-center gap-3">
          <UrgencyBadge endDate={c.endDate} noticeDays={c.noticeDays} />
          <p className="text-sm">
            {URGENCY_LABEL[urgency]}
            {actionDate ? ` — action date ${formatDate(actionDate)}` : ""}
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <Field label="Category" value={c.category ?? "—"} />
        <Field label="Start date" value={formatDate(c.startDate)} />
        <Field label="End date" value={formatDate(c.endDate)} />
        <Field label="Renewal date" value={formatDate(c.renewalDate)} />
        <Field label="Notice period" value={c.noticeDays ? `${c.noticeDays} days` : "—"} />
        <Field label="Auto-renews" value={c.autoRenew ? "Yes" : "No"} />
        <Field label="Value" value={c.value ? `${c.currency ?? ""} ${c.value.toLocaleString()}` : "—"} />
      </div>

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="text-xs rounded-full bg-black/[0.05] dark:bg-white/10 px-2.5 py-1"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {c.notes && (
        <div>
          <h2 className="font-medium mb-1">Notes</h2>
          <p className="text-sm whitespace-pre-wrap text-black/70 dark:text-white/70">{c.notes}</p>
        </div>
      )}

      <div>
        <h2 className="font-medium mb-2">Document</h2>
        {c.fileName ? (
          <a
            href={`/api/contracts/${c.id}/file`}
            className="inline-flex items-center gap-2 rounded-md border border-black/10 dark:border-white/15 px-4 py-2 text-sm font-medium hover:bg-black/[0.03] dark:hover:bg-white/[0.05]"
          >
            ⬇ Download {c.fileName}
          </a>
        ) : (
          <p className="text-sm text-black/50 dark:text-white/50">No document uploaded.</p>
        )}
      </div>

      <p className="text-xs text-black/40 dark:text-white/40">
        Last updated {formatDate(c.updatedAt)} · Created {formatDate(c.createdAt)}
      </p>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-black/40 dark:text-white/40">{label}</p>
      <p className="text-sm mt-0.5">{value}</p>
    </div>
  );
}
