import type { Metadata } from "next";
import LoadError from "@/components/dashboard/LoadError";
import Link from "next/link";
import {
  FiArrowRight, FiCalendar, FiCheckCircle, FiClock, FiCreditCard, FiGrid,
} from "react-icons/fi";
import { CancelBookingButton, PayNowButton } from "@/components/dashboard/ActionButtons";
import { BookingStatusCell, BookingSummaryCell, TableShell } from "@/components/dashboard/BookingBits";
import StatCard, { DashboardHeader } from "@/components/dashboard/StatCard";
import { EmptyState } from "@/components/ui/bits";
import { getCustomerOverview } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Customer Dashboard" };
export const dynamic = "force-dynamic";

export default async function CustomerOverviewPage() {
  const user = await requireRole("customer", "/dashboard/customer");
  const overview = await getCustomerOverview().catch(() => null);
  const recent = overview?.recentBookings ?? [];

  return (
    <>
      <DashboardHeader role="customer" name={user.name} subtitle="what’s cooking for you?" />
      {!overview && <LoadError retryHref="/dashboard/customer" />}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total bookings" value={String(overview?.totalBookings ?? "—")} icon={FiCalendar} />
        <StatCard label="Pending requests" value={String(overview?.pendingRequests ?? "—")} icon={FiClock} hint="Waiting for caterer confirmation" />
        <StatCard label="Confirmed" value={String(overview?.confirmedBookings ?? "—")} icon={FiCheckCircle} />
        <StatCard label="Completed events" value={String(overview?.completedEvents ?? "—")} icon={FiGrid} />
        <StatCard label="Total paid" value={overview ? formatBDT(overview.totalPaid) : "—"} icon={FiCreditCard} hint="Always after the event" />
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="!text-3xl">Recent bookings</h2>
        <Link href="/dashboard/customer/bookings" prefetch={false} className="btn btn-ghost btn-sm">
          See all bookings <FiArrowRight />
        </Link>
      </div>
      <div className="mt-4">
        {recent.length === 0 ? (
          <EmptyState
            title="No bookings yet"
            message="Your first event is waiting. Browse packages, pick a menu, and remember — you pay after it’s done."
            href="/dashboard/customer/packages"
            cta="Explore Packages"
          />
        ) : (
          <TableShell caption="Your recent bookings" headers={["Package & event", "Status", "Total", "Actions"]}>
            {recent.map((booking) => (
              <tr key={booking._id}>
                <td><BookingSummaryCell booking={booking} /></td>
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

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/dashboard/customer/packages" prefetch={false} className="btn btn-primary">
          Explore Packages <FiArrowRight />
        </Link>
        <Link href="/dashboard/customer/favorites" prefetch={false} className="btn btn-outline bg-white/60">My Favorites</Link>
        <Link href="/dashboard/customer/payments" prefetch={false} className="btn btn-outline bg-white/60">Payment History</Link>
      </div>
    </>
  );
}
