import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FiEdit2, FiRotateCcw, FiSearch } from "react-icons/fi";
import { DeletePackageButton, PackageFlagToggles } from "@/components/dashboard/ActionButtons";
import LoadError from "@/components/dashboard/LoadError";
import { TableShell } from "@/components/dashboard/BookingBits";
import { EmptyState } from "@/components/ui/bits";
import { getAdminPackages, getCategories } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { requireRole } from "@/lib/session";
import { FALLBACK_CATEGORIES } from "@/types";

export const metadata: Metadata = { title: "All Packages (Admin)" };
export const dynamic = "force-dynamic";

export default async function AdminPackagesPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string }>;
}) {
  await requireRole("admin", "/dashboard/admin/packages");
  const sp = await searchParams;
  const [packages, categories] = await Promise.all([
    getAdminPackages(sp).catch(() => null),
    getCategories().catch(() => []),
  ]);
  if (!packages) return <LoadError retryHref="/dashboard/admin/packages" />;
  const categoryNames = (categories.length ? categories : FALLBACK_CATEGORIES).map((c) => c.name);

  return (
    <>
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-secondary">Admin dashboard</p>
        <h1 className="mt-1.5 !text-4xl">All packages</h1>
        <p className="font-hand mt-1 text-3xl leading-none text-primary">every kitchen’s menu, hidden ones included</p>
      </header>

      <form method="get" className="card-paper mt-6 grid gap-2 rounded-2xl p-4 sm:grid-cols-[1fr_12rem_auto_auto]" role="search">
        <label className="input input-bordered flex items-center gap-2">
          <FiSearch className="shrink-0 opacity-60" />
          <input type="search" name="search" defaultValue={sp.search ?? ""}
            placeholder="Search packages…" aria-label="Search packages"
            className="w-full bg-transparent outline-none" />
        </label>
        <select name="category" defaultValue={sp.category ?? ""} aria-label="Category" className="select select-bordered">
          <option value="">All categories</option>
          {categoryNames.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <button type="submit" className="btn btn-primary"><FiSearch /> Filter</button>
        {(sp.search || sp.category) && (
          <a href="/dashboard/admin/packages" className="btn btn-ghost"><FiRotateCcw /> Clear</a>
        )}
      </form>

      <div className="mt-5">
        {packages.length === 0 ? (
          <EmptyState
            title="No packages match"
            message="Try clearing the search or choosing another category."
            href="/dashboard/admin/packages"
            cta="Show All Packages"
          />
        ) : (
          <TableShell
            caption="All catering packages"
            headers={["Package", "Manager", "Category", "Price / person", "Visibility & featured", "Actions"]}
          >
            {packages.map((pkg) => (
              <tr key={pkg._id}>
                <td>
                  <div className="flex min-w-56 items-center gap-3">
                    <span className="relative size-14 shrink-0 overflow-hidden rounded-lg border border-base-300">
                      <Image src={pkg.image} alt="" fill sizes="3.5rem" className="object-cover" />
                    </span>
                    <div className="min-w-0">
                      <Link href={`/packages/${pkg._id}`} className="font-bold hover:text-primary">{pkg.name}</Link>
                      <p className="text-xs opacity-70">min {pkg.minGuests} guests · {pkg.menuItems?.length ?? 0} dishes</p>
                    </div>
                  </div>
                </td>
                <td>
                  <p className="font-semibold">{pkg.businessName || pkg.managerName || "—"}</p>
                  <p className="text-xs opacity-70">{pkg.managerEmail}</p>
                </td>
                <td><span className="badge badge-accent h-auto whitespace-nowrap py-1 font-semibold">{pkg.category}</span></td>
                <td className="font-display text-lg text-primary">{formatBDT(pkg.pricePerPerson)}</td>
                <td>
                  <PackageFlagToggles id={pkg._id} isVisible={pkg.isVisible} featured={pkg.featured} />
                </td>
                <td>
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/dashboard/admin/packages/${pkg._id}/edit`} prefetch={false} className="btn btn-outline btn-sm bg-white/60">
                      <FiEdit2 /> Edit
                    </Link>
                    <DeletePackageButton id={pkg._id} name={pkg.name} admin />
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
