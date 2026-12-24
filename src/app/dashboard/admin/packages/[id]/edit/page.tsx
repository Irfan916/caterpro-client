import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowLeft } from "react-icons/fi";
import PackageForm from "@/components/dashboard/PackageForm";
import { getAdminPackages, getCategories } from "@/lib/api";
import { requireRole } from "@/lib/session";
import { FALLBACK_CATEGORIES } from "@/types";

export const metadata: Metadata = { title: "Edit Package (Admin)" };
export const dynamic = "force-dynamic";

export default async function AdminEditPackagePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("admin", "/dashboard/admin/packages");
  const { id } = await params;
  const [packages, categories] = await Promise.all([
    getAdminPackages().catch(() => []),
    getCategories().catch(() => []),
  ]);
  const pkg = packages.find((p) => p._id === id);
  if (!pkg) notFound();
  const names = (categories.length ? categories : FALLBACK_CATEGORIES).map((c) => c.name);

  return (
    <>
      <Link href="/dashboard/admin/packages" prefetch={false} className="btn btn-ghost btn-sm gap-1.5">
        <FiArrowLeft /> All packages
      </Link>
      <header className="mt-2">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-secondary">Admin dashboard</p>
        <h1 className="mt-1.5 !text-4xl">Edit package</h1>
        <p className="font-hand mt-1 text-3xl leading-none text-primary">
          by {pkg.businessName || pkg.managerEmail} — existing bookings keep their snapshot
        </p>
      </header>
      <div className="mt-8 max-w-4xl">
        <PackageForm initial={pkg} categories={names} mode="admin" />
      </div>
    </>
  );
}
