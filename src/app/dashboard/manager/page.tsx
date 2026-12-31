import type { Metadata } from "next";
import LoadError from "@/components/dashboard/LoadError";
import Link from "next/link";
import {
  FiCalendar, FiCheckCircle, FiClock, FiCreditCard, FiPackage, FiPlusCircle,
} from "react-icons/fi";
import {
  PopularPackagesChart, RevenueChart, RevenueLineChart, StatusChart,
} from "@/components/dashboard/Charts";
import StatCard, { DashboardHeader } from "@/components/dashboard/StatCard";
import { getManagerOverview } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Manager Dashboard" };
export const dynamic = "force-dynamic";

export default async function ManagerOverviewPage() {
  const user = await requireRole("manager", "/dashboard/manager");
  const data = await getManagerOverview().catch(() => null);

  return (
    <>
      <DashboardHeader role="manager" name={user.name} subtitle="the kitchen ledger, at a glance" />
      {!data && <LoadError retryHref="/dashboard/manager" />}
      {user.isActive === false && (
        <p className="mt-5 rounded-2xl border border-dashed border-error/60 bg-error/10 p-4 text-sm font-semibold text-error">
          Your manager account is currently deactivated by the admin, so
          package and booking actions are paused. Please contact CaterPro.
        </p>
      )}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="My packages" value={String(data?.totalPackages ?? "—")} icon={FiPackage} />
        <StatCard label="Total requests" value={String(data?.totalRequests ?? "—")} icon={FiCalendar} />
        <StatCard label="Confirmed bookings" value={String(data?.confirmedBookings ?? "—")} icon={FiCheckCircle} />
        <StatCard label="Completed events" value={String(data?.completedEvents ?? "—")} icon={FiCheckCircle} />
        <StatCard label="Revenue received" value={data ? formatBDT(data.totalRevenue) : "—"} icon={FiCreditCard} hint={`${data?.successfulTransactions ?? 0} successful payments`} />
        <StatCard
          label="Awaiting payment"
          value={data ? formatBDT(data.awaitingPaymentAmount) : "—"}
          icon={FiClock}
          hint={`${data?.awaitingPayment ?? 0} completed event(s) not yet paid`}
        />
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <RevenueChart data={data?.monthlyRevenue ?? []} />
        <StatusChart data={data?.statusDistribution ?? []} />
        <PopularPackagesChart data={data?.popularPackages ?? []} />
        <RevenueLineChart data={data?.monthlyRevenue ?? []} />
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/dashboard/manager/packages/new" prefetch={false} className="btn btn-primary">
          <FiPlusCircle /> Add Package
        </Link>
        <Link href="/dashboard/manager/bookings" prefetch={false} className="btn btn-outline bg-white/60">Booking Requests</Link>
        <Link href="/dashboard/manager/events" prefetch={false} className="btn btn-outline bg-white/60">Confirmed Events</Link>
      </div>
    </>
  );
}
