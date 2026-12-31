import type { Metadata } from "next";
import LoadError from "@/components/dashboard/LoadError";
import { AdvanceEventButton } from "@/components/dashboard/ActionButtons";
import { BookingStatusCell, BookingSummaryCell, TableShell } from "@/components/dashboard/BookingBits";
import { EmptyState } from "@/components/ui/bits";
import { getManagerEvents } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Confirmed Events" };
export const dynamic = "force-dynamic";

export default async function ManagerEventsPage() {
  await requireRole("manager", "/dashboard/manager/events");
  const events = await getManagerEvents().catch(() => null);
  if (!events) return <LoadError retryHref="/dashboard/manager/events" />;


  return (
    <>
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-secondary">Manager dashboard</p>
        <h1 className="mt-1.5 !text-4xl">Confirmed events</h1>
        <p className="font-hand mt-1 text-3xl leading-none text-primary">
          confirmed → preparation → in progress → completed, one honest step at a time
        </p>
      </header>
      <div className="mt-8">
        {events.length === 0 ? (
          <EmptyState
            title="No confirmed events yet"
            message="Accept a booking request and it moves here, ready for preparation day."
            href="/dashboard/manager/bookings"
            cta="See Booking Requests"
          />
        ) : (
          <TableShell
            caption="Your confirmed events"
            headers={["Package & event", "Customer", "Status", "Total", "Next step"]}
          >
            {events.map((booking) => (
              <tr key={booking._id}>
                <td><BookingSummaryCell booking={booking} /></td>
                <td>
                  <p className="font-semibold">{booking.customerName || "Customer"}</p>
                  <p className="text-xs opacity-70">{booking.customerEmail}</p>
                  {booking.customerPhone && <p className="text-xs opacity-70">{booking.customerPhone}</p>}
                </td>
                <td><BookingStatusCell booking={booking} /></td>
                <td className="font-display text-lg text-primary">{formatBDT(booking.totalAmount)}</td>
                <td>
                  {booking.bookingStatus === "completed" && booking.paymentStatus !== "paid" ? (
                    <span className="text-sm font-semibold text-secondary">
                      Completed — awaiting customer payment
                    </span>
                  ) : (
                    <AdvanceEventButton id={booking._id} status={booking.bookingStatus} />
                  )}
                </td>
              </tr>
            ))}
          </TableShell>
        )}
      </div>
      <p className="mt-4 text-sm opacity-75">
        Note: you can never mark a booking as paid yourself — payment happens
        only when the customer pays online after completion.
      </p>
    </>
  );
}
