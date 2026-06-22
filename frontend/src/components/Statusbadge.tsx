import type { OrderStatus } from "../types/api";

const STATUS_STYLES: Record<OrderStatus, string> = {
  CONFIRMED: "bg-blue-50 text-blue-700",
  PREPARING: "bg-amber-50 text-amber-700",
  READY: "bg-emerald-50 text-emerald-700",
  COMPLETED: "bg-stone-100 text-stone-600",
  CANCELLED: "bg-red-50 text-red-700",
};

const DOT_STYLES: Record<OrderStatus, string> = {
  CONFIRMED: "bg-blue-500",
  PREPARING: "bg-amber-500",
  READY: "bg-emerald-500",
  COMPLETED: "bg-stone-400",
  CANCELLED: "bg-red-500",
};

const LABELS: Record<OrderStatus, string> = {
  CONFIRMED: "Confirmed",
  PREPARING: "Preparing",
  READY: "Ready",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[status]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOT_STYLES[status]}`} />
      {LABELS[status]}
    </span>
  );
}