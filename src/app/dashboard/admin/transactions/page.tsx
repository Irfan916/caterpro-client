import type { Metadata } from "next";
import Link from "next/link";
import { FiCreditCard } from "react-icons/fi";
import { PaymentRowCells, TableShell } from "@/components/dashboard/BookingBits";
import LoadError from "@/components/dashboard/LoadError";
import StatCard from "@/components/dashboard/StatCard";
import { EmptyState } from "@/components/ui/bits";
import { getAdminTransactions } from "@/lib/api";
import { formatBDT, statusLabel } from "@/lib/format";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Transactions (Admin)" };
export const dynamic = "force-dynamic";

const STATUSES = ["", "pending", "paid", "failed", "refunded"];

export default async function AdminTransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireRole("admin", "/dashboard/admin/transactions");
  const { status } = await searchParams;
  const result = await getAdminTransactions(status).catch(() => null);
  if (!result) return <LoadError retryHref="/dashboard/admin/transactions" />;
  const { payments, totalRevenue } = result;

  return (
    <>
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-secondary">Admin dashboard</p>
        <h1 className="mt-1.5 !text-4xl">Transactions</h1>
        <p className="font-hand mt-1 text-3xl leading-none text-primary">money that moved after meals that happened</p>
      </header>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total revenue" value={formatBDT(totalRevenue)} icon={FiCreditCard} hint={status ? `Filtered: ${statusLabel(status)}` : "All paid transactions"} />
        <StatCard label="Transactions shown" value={String(payments.length)} icon={FiCreditCard} />
      </div>

      <nav className="mt-7 flex flex-wrap gap-2" aria-label="Filter transactions by status">
        {STATUSES.map((s) => (
          <Link
            key={s || "all"}
            href={s ? `/dashboard/admin/transactions?status=${s}` : "/dashboard/admin/transactions"}
            prefetch={false}
            aria-current={(status ?? "") === s ? "page" : undefined}
            className={`btn btn-sm ${(status ?? "") === s ? "btn-primary" : "btn-ghost"}`}
          >
            {s ? statusLabel(s) : "All"}
          </Link>
        ))}
      </nav>

      <div className="mt-5">
        {payments.length === 0 ? (
          <EmptyState
            title="No transactions here yet"
            message="Payments appear after completed events are paid by customers."
            href="/dashboard/admin/bookings"
            cta="See All Bookings"
          />
        ) : (
          <TableShell
            caption="All payment transactions"
            headers={["Customer", "Manager", "Amount", "Status", "Method", "Transaction", "Date"]}
          >
            {payments.map((payment) => (
              <tr key={payment._id}>
                <td>
                  <p className="font-semibold">{payment.customerName || "Customer"}</p>
                  <p className="text-xs opacity-70">{payment.customerEmail}</p>
                </td>
                <td className="text-sm">{payment.managerEmail}</td>
                <PaymentRowCells payment={payment} />
              </tr>
            ))}
          </TableShell>
        )}
      </div>
    </>
  );
}
