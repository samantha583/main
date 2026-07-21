import { differenceInCalendarDays } from "date-fns";

export type Urgency = "overdue" | "urgent" | "soon" | "upcoming" | "none";

/**
 * The date that actually matters for renewal alerts: the notice deadline if
 * one is set (endDate minus noticeDays), otherwise the end date itself.
 */
export function getActionDate(
  endDate: Date | null,
  noticeDays: number | null,
): Date | null {
  if (!endDate) return null;
  if (!noticeDays) return endDate;
  const action = new Date(endDate);
  action.setDate(action.getDate() - noticeDays);
  return action;
}

export function getUrgency(actionDate: Date | null): Urgency {
  if (!actionDate) return "none";
  const days = differenceInCalendarDays(actionDate, new Date());
  if (days < 0) return "overdue";
  if (days <= 7) return "urgent";
  if (days <= 30) return "soon";
  if (days <= 90) return "upcoming";
  return "none";
}

export const URGENCY_LABEL: Record<Urgency, string> = {
  overdue: "Overdue",
  urgent: "Due within 7 days",
  soon: "Due within 30 days",
  upcoming: "Due within 90 days",
  none: "No action needed",
};

export const URGENCY_CLASSES: Record<Urgency, string> = {
  overdue: "bg-red-100 text-red-800 border-red-300 dark:bg-red-950 dark:text-red-300 dark:border-red-800",
  urgent: "bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-950 dark:text-orange-300 dark:border-orange-800",
  soon: "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800",
  upcoming: "bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800",
  none: "bg-gray-100 text-gray-600 border-gray-300 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700",
};

export function formatDate(date: Date | string | null): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
