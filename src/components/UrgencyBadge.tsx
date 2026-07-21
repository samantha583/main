import { getActionDate, getUrgency, URGENCY_CLASSES, URGENCY_LABEL } from "@/lib/dates";

export default function UrgencyBadge({
  endDate,
  noticeDays,
}: {
  endDate: string | Date | null;
  noticeDays: number | null;
}) {
  const end = endDate ? new Date(endDate) : null;
  const actionDate = getActionDate(end, noticeDays);
  const urgency = getUrgency(actionDate);

  if (urgency === "none") return null;

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${URGENCY_CLASSES[urgency]}`}
    >
      {URGENCY_LABEL[urgency]}
    </span>
  );
}
