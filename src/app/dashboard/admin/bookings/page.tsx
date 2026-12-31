import type { Metadata } from "next";
import LoadError from "@/components/dashboard/LoadError";
import { FiRotateCcw, FiSearch } from "react-icons/fi";
import { BookingStatusCell, BookingSummaryCell, TableShell } from "@/components/dashboard/BookingBits";
import { EmptyState } from "@/components/ui/bits";
import { getAdminBookings } from "@/lib/api";
import { formatBDT, statusLabel } from "@/lib/format";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "All Bookings (Admin)" };
export const dynamic = "force-dynamic";

interface Search {
  search?: string; manager?: string; date?: string;
  paymentStatus?: string; bookingStatus?: string;
}

const BOOKING_STATUSES = ["pending", "confirmed", "preparation", "in-progress", "completed", "rejected", "cancelled"];
const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"];

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  await requireRole("admin", "/dashboard/admin/bookings");
  const sp = await searchParams;
  const bookings = await getAdminBookings(sp).catch(() => null);
  if (!bookings) return <LoadError retryHref="/dashboard/admin/bookings" />;

  const hasFilters = Object.values(sp).some(Boolean);

  return (
    <>
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-secondary">Admin dashboard</p>
        <h1 className="mt-1.5 !text-4xl">All bookings</h1>
        <p className="font-hand mt-1 text-3xl leading-none text-primary">every event on every table</p>
      </header>

      <form method="get" className="card-paper mt-6 grid gap-2 rounded-2xl p-4 md:grid-cols-2 xl:grid-cols-[1.4fr_1.2fr_0.9fr_1fr_1fr_auto]" role="search">
        <label className="input input-bordered flex items-center gap-2">
          <FiSearch className="shrink-0 opacity-60" />
          <input type="search" name="search" defaultValue={sp.search ?? ""}
            placeholder="Search customer…" aria-label="Search by customer"
            className="w-full bg-transparent outline-none" />
        </label>
        <input type="search" name="manager" defaultValue={sp.manager ?? ""}
          placeholder="Manager email" aria-label="Filter by manager email"
          className="input input-bordered" />
        <input type="date" name="date" defaultValue={sp.date ?? ""}
          aria-label="Filter by event date" className="input input-bordered" />
        <select name="bookingStatus" defaultValue={sp.bookingStatus ?? ""} aria-label="Booking status" className="select select-bordered">
          <option value="">Any booking status</option>
          {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
        </select>
        <select name="paymentStatus" defaultValue={sp.paymentStatus ?? ""} aria-label="Payment status" className="select select-bordered">
          <option value="">Any payment status</option>
          {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
        </select>
        <div className="flex gap-2">
          <button type="submit" className="btn btn-primary flex-1"><FiSearch /> Filter</button>
          {hasFilters && (
            <a href="/dashboard/admin/bookings" className="btn btn-ghost"><FiRotateCcw /> Clear</a>
          )}
        </div>
      </form>

      <p className="mt-5 text-sm font-semibold opacity-80" role="status">
        {bookings.length} booking{bookings.length === 1 ? "" : "s"} found
      </p>
      <div className="mt-3">
        {bookings.length === 0 ? (
          <EmptyState
            title="No bookings match those filters"
            message="Loosen a filter or two — the events are in here somewhere."
            href="/dashboard/admin/bookings"
            cta="Clear Filters"
          />
        ) : (
          <TableShell
            caption="All bookings on the platform"
            headers={["Package & event", "Customer", "Manager", "Status", "Total"]}
          >
            {bookings.map((booking) => (
              <tr key={booking._id}>
                <td><BookingSummaryCell booking={booking} /></td>
                <td>
                  <p className="font-semibold">{booking.customerName || "Customer"}</p>
                  <p className="text-xs opacity-70">{booking.customerEmail}</p>
                </td>
                <td>
                  <p className="font-semibold">{booking.businessName || "—"}</p>
                  <p className="text-xs opacity-70">{booking.managerEmail}</p>
                </td>
                <td><BookingStatusCell booking={booking} /></td>
                <td className="font-display text-lg text-primary">{formatBDT(booking.totalAmount)}</td>
              </tr>
            ))}
          </TableShell>
        )}
      </div>
    </>
  );
}
