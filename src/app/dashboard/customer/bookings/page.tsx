import type { Metadata } from "next";
import LoadError from "@/components/dashboard/LoadError";
import Link from "next/link";
import { CancelBookingButton, PayNowButton } from "@/components/dashboard/ActionButtons";
import { BookingStatusCell, BookingSummaryCell, TableShell } from "@/components/dashboard/BookingBits";
import { EmptyState } from "@/components/ui/bits";
import { getMyBookings } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "My Bookings" };
export const dynamic = "force-dynamic";

export default async function MyBookingsPage() {
  await requireRole("customer", "/dashboard/customer/bookings");
  const bookings = await getMyBookings().catch(() => null);
  if (!bookings) return <LoadError retryHref="/dashboard/customer/bookings" />;


  return (
    <>
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-secondary">Customer dashboard</p>
        <h1 className="mt-1.5 !text-4xl">My bookings</h1>
        <p className="font-hand mt-1 text-3xl leading-none text-primary">
          pay only when the event is done — that’s the house rule
        </p>
      </header>
      <div className="mt-8">
        {bookings.length === 0 ? (
          <EmptyState
            title="No bookings yet"
            message="When you book a package, it will live here — from pending request to the final payment after your event."
            href="/packages"
            cta="Browse Packages"
          />
        ) : (
          <TableShell
            caption="All your bookings"
            headers={["Package & event", "Caterer", "Status", "Total", "Actions"]}
          >
            {bookings.map((booking) => (
              <tr key={booking._id}>
                <td><BookingSummaryCell booking={booking} /></td>
                <td>
                  <p className="font-semibold">{booking.businessName || "CaterPro partner"}</p>
                  <p className="text-xs opacity-70">{booking.managerEmail}</p>
                </td>
                <td><BookingStatusCell booking={booking} /></td>
                <td className="font-display text-lg text-primary">{formatBDT(booking.totalAmount)}</td>
                <td>
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/dashboard/customer/bookings/${booking._id}`} prefetch={false} className="btn btn-outline btn-sm bg-white/60">
                      Details
                    </Link>
                    {booking.bookingStatus === "completed" && booking.paymentStatus !== "paid" && (
                      <PayNowButton bookingId={booking._id} amountLabel={formatBDT(booking.totalAmount)} />
                    )}
                    {booking.bookingStatus === "pending" && (
                      <CancelBookingButton id={booking._id} packageName={booking.packageName} />
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </TableShell>
        )}
      </div>
    </>
  );
}
