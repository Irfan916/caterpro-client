import type { Metadata } from "next";
import LoadError from "@/components/dashboard/LoadError";
import Image from "next/image";
import Link from "next/link";
import { FiEdit2, FiPlusCircle } from "react-icons/fi";
import { DeletePackageButton } from "@/components/dashboard/ActionButtons";
import { TableShell } from "@/components/dashboard/BookingBits";
import { EmptyState } from "@/components/ui/bits";
import { getManagerPackages } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "My Packages" };
export const dynamic = "force-dynamic";

export default async function ManagerPackagesPage() {
  await requireRole("manager", "/dashboard/manager/packages");
  const packages = await getManagerPackages().catch(() => null);
  if (!packages) return <LoadError retryHref="/dashboard/manager/packages" />;


  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-secondary">Manager dashboard</p>
          <h1 className="mt-1.5 !text-4xl">My packages</h1>
          <p className="font-hand mt-1 text-3xl leading-none text-primary">your menu board, hidden ones included</p>
        </div>
        <Link href="/dashboard/manager/packages/new" prefetch={false} className="btn btn-primary">
          <FiPlusCircle /> Add Package
        </Link>
      </header>
      <div className="mt-8">
        {packages.length === 0 ? (
          <EmptyState
            title="No packages yet"
            message="Publish your first package with its full menu — guests book what they can read about."
            href="/dashboard/manager/packages/new"
            cta="Add Your First Package"
          />
        ) : (
          <TableShell
            caption="Your catering packages"
            headers={["Package", "Category", "Price / person", "Min guests", "Menu items", "Status", "Actions"]}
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
                      {pkg.featured && <p className="font-hand text-xl leading-none text-primary">chef’s pick!</p>}
                    </div>
                  </div>
                </td>
                <td><span className="badge badge-accent font-semibold">{pkg.category}</span></td>
                <td className="font-display text-lg text-primary">{formatBDT(pkg.pricePerPerson)}</td>
                <td>{pkg.minGuests}</td>
                <td>{pkg.menuItems?.length ?? 0} dishes</td>
                <td>
                  <span className={`badge font-semibold ${pkg.isVisible ? "badge-success" : "badge-error"}`}>
                    {pkg.isVisible ? "Visible" : "Hidden"}
                  </span>
                </td>
                <td>
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/dashboard/manager/packages/${pkg._id}/edit`} prefetch={false} className="btn btn-outline btn-sm bg-white/60">
                      <FiEdit2 /> Edit
                    </Link>
                    <DeletePackageButton id={pkg._id} name={pkg.name} />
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
