import type { Metadata } from "next";
import { FiClock, FiCreditCard } from "react-icons/fi";
import { BookingSummaryCell, PaymentRowCells, TableShell } from "@/components/dashboard/BookingBits";
import LoadError from "@/components/dashboard/LoadError";
import StatCard from "@/components/dashboard/StatCard";
import { EmptyState, StatusBadge } from "@/components/ui/bits";
import { getManagerPayments } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Payments & Revenue" };
export const dynamic = "force-dynamic";

export default async function ManagerPaymentsPage() {
  await requireRole("manager", "/dashboard/manager/payments");
  const data = await getManagerPayments().catch(() => null);
  if (!data) return <LoadError retryHref="/dashboard/manager/payments" />;
  const awaitingAmount = data.awaitingPayment.reduce((s, b) => s + b.totalAmount, 0);

  return (
    <>
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-secondary">Manager dashboard</p>
        <h1 className="mt-1.5 !text-4xl">Payments & revenue</h1>
        <p className="font-hand mt-1 text-3xl leading-none text-primary">earned after the event, every taka accounted for</p>
      </header>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Revenue received" value={formatBDT(data.totalRevenue)} icon={FiCreditCard} />
        <StatCard label="Awaiting payment" value={formatBDT(awaitingAmount)} icon={FiClock} hint={`${data.awaitingPayment.length} completed event(s)`} />
        <StatCard label="Transactions" value={String(data.payments.length)} icon={FiCreditCard} />
      </div>

      <h2 className="mt-10 !text-3xl">Completed, awaiting payment</h2>
      <div className="mt-4">
        {data.awaitingPayment.length === 0 ? (
          <p className="card-paper rounded-2xl border-dashed p-6 text-center text-sm opacity-80" style={{ borderStyle: "dashed" }}>
            Nothing outstanding — every completed event has been paid. 
            <span className="font-hand ml-2 text-2xl text-primary">beautiful.</span>
          </p>
        ) : (
          <TableShell caption="Completed bookings awaiting payment" headers={["Package & event", "Customer", "Status", "Amount due"]}>
            {data.awaitingPayment.map((booking) => (
              <tr key={booking._id}>
                <td><BookingSummaryCell booking={booking} /></td>
                <td>
                  <p className="font-semibold">{booking.customerName || "Customer"}</p>
                  <p className="text-xs opacity-70">{booking.customerEmail}</p>
                </td>
                <td><StatusBadge status={booking.paymentStatus} /></td>
                <td className="font-display text-lg text-primary">{formatBDT(booking.totalAmount)}</td>
              </tr>
            ))}
          </TableShell>
        )}
      </div>

      <h2 className="mt-10 !text-3xl">Transactions</h2>
      <div className="mt-4">
        {data.payments.length === 0 ? (
          <EmptyState
            title="No transactions yet"
            message="When customers pay after their events, each payment will be recorded here."
            href="/dashboard/manager/events"
            cta="See Confirmed Events"
          />
        ) : (
          <TableShell
            caption="Your payment transactions"
            headers={["Customer", "Amount", "Status", "Method", "Transaction", "Date"]}
          >
            {data.payments.map((payment) => (
              <tr key={payment._id}>
                <td>
                  <p className="font-semibold">{payment.customerName || "Customer"}</p>
                  <p className="text-xs opacity-70">{payment.customerEmail}</p>
                </td>
                <PaymentRowCells payment={payment} />
              </tr>
            ))}
          </TableShell>
        )}
      </div>
    </>
  );
}
