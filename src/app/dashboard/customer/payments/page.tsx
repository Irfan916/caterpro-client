import type { Metadata } from "next";
import LoadError from "@/components/dashboard/LoadError";
import Link from "next/link";
import { PaymentRowCells, TableShell } from "@/components/dashboard/BookingBits";
import { EmptyState } from "@/components/ui/bits";
import { getMyPayments } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Payment History" };
export const dynamic = "force-dynamic";

export default async function CustomerPaymentsPage() {
  await requireRole("customer", "/dashboard/customer/payments");
  const payments = await getMyPayments().catch(() => null);
  if (!payments) return <LoadError retryHref="/dashboard/customer/payments" />;

  const totalPaid = payments
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <>
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-secondary">Customer dashboard</p>
        <h1 className="mt-1.5 !text-4xl">Payment history</h1>
        <p className="font-hand mt-1 text-3xl leading-none text-primary">
          every payment, after every event — total {formatBDT(totalPaid)}
        </p>
      </header>
      <div className="mt-8">
        {payments.length === 0 ? (
          <EmptyState
            title="No payments yet"
            message="Payments appear here after a completed event is paid. Nothing is ever charged before your event."
            href="/dashboard/customer/bookings"
            cta="See My Bookings"
          />
        ) : (
          <TableShell
            caption="Your payment history"
            headers={["Booking", "Caterer", "Amount", "Status", "Method", "Transaction", "Date"]}
          >
            {payments.map((payment) => (
              <tr key={payment._id}>
                <td>
                  <Link href={`/dashboard/customer/bookings/${payment.bookingId}`} prefetch={false} className="font-semibold text-primary hover:underline">
                    View booking
                  </Link>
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
