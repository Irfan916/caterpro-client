import type { Metadata } from "next";
import LoadError from "@/components/dashboard/LoadError";
import Link from "next/link";
import {
  FiCalendar, FiCheckCircle, FiClock, FiCreditCard, FiPackage, FiUsers,
} from "react-icons/fi";
import {
  BookingsPerManagerChart, PopularPackagesChart, RevenueChart,
  RevenueLineChart, StatusChart,
} from "@/components/dashboard/Charts";
import StatCard, { DashboardHeader } from "@/components/dashboard/StatCard";
import { getAdminOverview } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Admin Dashboard" };
export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const user = await requireRole("admin", "/dashboard/admin");
  const data = await getAdminOverview().catch(() => null);

  return (
    <>
      <DashboardHeader role="admin" name={user.name} subtitle="the whole house, fed and accounted for" />
      {!data && <LoadError retryHref="/dashboard/admin" />}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Customers" value={String(data?.totalCustomers ?? "—")} icon={FiUsers} />
        <StatCard label="Managers" value={String(data?.totalManagers ?? "—")} icon={FiUsers} hint="Partner kitchens" />
        <StatCard label="Packages" value={String(data?.totalPackages ?? "—")} icon={FiPackage} />
        <StatCard label="Total bookings" value={String(data?.totalBookings ?? "—")} icon={FiCalendar} />
        <StatCard label="Completed events" value={String(data?.completedEvents ?? "—")} icon={FiCheckCircle} />
        <StatCard label="Total revenue" value={data ? formatBDT(data.totalRevenue) : "—"} icon={FiCreditCard} />
        <StatCard label="Awaiting payment" value={String(data?.awaitingPayment ?? "—")} icon={FiClock} hint="Completed, not yet paid" />
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <RevenueChart data={data?.monthlyRevenue ?? []} />
        <StatusChart data={data?.statusDistribution ?? []} />
        <PopularPackagesChart data={data?.popularPackages ?? []} />
        <BookingsPerManagerChart data={data?.bookingsPerManager ?? []} />
        <RevenueLineChart data={data?.monthlyRevenue ?? []} />
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/dashboard/admin/managers" prefetch={false} className="btn btn-primary">Manage Managers</Link>
        <Link href="/dashboard/admin/customers" prefetch={false} className="btn btn-outline bg-white/60">Manage Customers</Link>
        <Link href="/dashboard/admin/bookings" prefetch={false} className="btn btn-outline bg-white/60">All Bookings</Link>
        <Link href="/dashboard/admin/transactions" prefetch={false} className="btn btn-outline bg-white/60">Transactions</Link>
      </div>
    </>
  );
}
