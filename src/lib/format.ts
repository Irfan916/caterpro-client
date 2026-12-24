export function formatBDT(amount: number): string {
  return `৳${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(amount || 0)}`;
}

export function formatDate(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka",
  }).format(d);
}

export function initials(name?: string | null): string {
  if (!name) return "CP";
  return name.split(/\s+/).filter(Boolean).slice(0, 2)
    .map((p) => p[0]!.toUpperCase()).join("") || "CP";
}

export function statusLabel(status: string): string {
  return status.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function statusBadgeClass(status: string): string {
  switch (status) {
    case "confirmed":
    case "completed":
    case "paid":
      return "badge-success";
    case "pending":
    case "preparation":
      return "badge-warning";
    case "in-progress":
      return "badge-info";
    case "rejected":
    case "cancelled":
    case "failed":
      return "badge-error";
    default:
      return "badge-ghost";
  }
}

/** The happy path a booking walks, for the progress timeline. */
export const BOOKING_STEPS = [
  { key: "pending", label: "Request sent" },
  { key: "confirmed", label: "Confirmed" },
  { key: "preparation", label: "Preparation" },
  { key: "in-progress", label: "In progress" },
  { key: "completed", label: "Completed" },
  { key: "paid", label: "Paid" },
] as const;
