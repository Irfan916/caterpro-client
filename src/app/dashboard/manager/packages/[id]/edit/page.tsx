import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowLeft } from "react-icons/fi";
import PackageForm from "@/components/dashboard/PackageForm";
import { getCategories, getManagerPackages } from "@/lib/api";
import { requireRole } from "@/lib/session";
import { FALLBACK_CATEGORIES } from "@/types";

export const metadata: Metadata = { title: "Edit Package" };
export const dynamic = "force-dynamic";

export default async function EditPackagePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("manager", "/dashboard/manager/packages");
  const { id } = await params;
  const [packages, categories] = await Promise.all([
    getManagerPackages().catch(() => []),
    getCategories().catch(() => []),
  ]);
  const pkg = packages.find((p) => p._id === id);
  if (!pkg) notFound();
  const names = (categories.length ? categories : FALLBACK_CATEGORIES).map((c) => c.name);

  return (
    <>
      <Link href="/dashboard/manager/packages" prefetch={false} className="btn btn-ghost btn-sm gap-1.5">
        <FiArrowLeft /> My packages
      </Link>
      <header className="mt-2">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-secondary">Manager dashboard</p>
        <h1 className="mt-1.5 !text-4xl">Edit package</h1>
        <p className="font-hand mt-1 text-3xl leading-none text-primary">existing bookings keep their original menu snapshot</p>
      </header>
      <div className="mt-8 max-w-4xl">
        <PackageForm initial={pkg} categories={names} />
      </div>
    </>
  );
}
