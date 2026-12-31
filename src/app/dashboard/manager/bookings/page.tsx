import type { Metadata } from "next";
import LoadError from "@/components/dashboard/LoadError";
import Link from "next/link";
import { AcceptRejectButtons } from "@/components/dashboard/ActionButtons";
import { BookingStatusCell, BookingSummaryCell, TableShell } from "@/components/dashboard/BookingBits";
import { EmptyState } from "@/components/ui/bits";
import { getManagerBookings } from "@/lib/api";
import { formatBDT, statusLabel } from "@/lib/format";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Booking Requests" };
export const dynamic = "force-dynamic";

const FILTERS = ["", "pending", "confirmed", "preparation", "in-progress", "completed", "rejected", "cancelled"];

export default async function ManagerBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireRole("manager", "/dashboard/manager/bookings");
  const { status } = await searchParams;
  const bookings = await getManagerBookings(status).catch(() => null);
  if (!bookings) return <LoadError retryHref="/dashboard/manager/bookings" />;


  return (
    <>
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-secondary">Manager dashboard</p>
        <h1 className="mt-1.5 !text-4xl">Booking requests</h1>
        <p className="font-hand mt-1 text-3xl leading-none text-primary">new guests are knocking — accept the ones you can feed well</p>
      </header>

      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Filter bookings by status">
        {FILTERS.map((f) => (
          <Link
            key={f || "all"}
            href={f ? `/dashboard/manager/bookings?status=${f}` : "/dashboard/manager/bookings"}
            prefetch={false}
            aria-current={(status ?? "") === f ? "page" : undefined}
            className={`btn btn-sm ${(status ?? "") === f ? "btn-primary" : "btn-ghost"}`}
          >
            {f ? statusLabel(f) : "All"}
          </Link>
        ))}
      </nav>

      <div className="mt-5">
        {bookings.length === 0 ? (
          <EmptyState
            title={status ? `No ${statusLabel(status).toLowerCase()} bookings` : "No booking requests yet"}
            message="When a host books one of your packages, the request lands here for you to accept or reject."
            href="/dashboard/manager/packages"
            cta="See My Packages"
          />
        ) : (
          <TableShell
            caption="Booking requests for your packages"
            headers={["Package & event", "Customer", "Status", "Total", "Actions"]}
          >
            {bookings.map((booking) => (
              <tr key={booking._id}>
                <td>
                  <BookingSummaryCell booking={booking} />
                  {booking.specialInstructions && (
                    <p className="mt-1.5 max-w-72 text-xs italic opacity-75">“{booking.specialInstructions}”</p>
                  )}
                </td>
                <td>
                  <p className="font-semibold">{booking.customerName || "Customer"}</p>
                  <p className="text-xs opacity-70">{booking.customerEmail}</p>
                  {booking.customerPhone && <p className="text-xs opacity-70">{booking.customerPhone}</p>}
                </td>
                <td><BookingStatusCell booking={booking} /></td>
                <td className="font-display text-lg text-primary">{formatBDT(booking.totalAmount)}</td>
                <td>
                  {booking.bookingStatus === "pending" ? (
                    <AcceptRejectButtons id={booking._id} packageName={booking.packageName} />
                  ) : (
                    <span className="text-sm opacity-70">{statusLabel(booking.bookingStatus)}</span>
                  )}
                </td>
              </tr>
            ))}
          </TableShell>
        )}
      </div>
    </>
  );
}
