import type { Metadata } from "next";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import PackageCard from "@/components/packages/PackageCard";
import { EmptyState } from "@/components/ui/bits";
import { getPackages } from "@/lib/api";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Explore Packages" };
export const dynamic = "force-dynamic";

export default async function CustomerPackagesPage() {
  await requireRole("customer", "/dashboard/customer/packages");
  const result = await getPackages({ limit: "9", sort: "newest" }).catch(() => null);
  const packages = result?.packages ?? [];

  return (
    <>
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-secondary">Customer dashboard</p>
        <h1 className="mt-1.5 !text-4xl">Explore packages</h1>
        <p className="font-hand mt-1 text-3xl leading-none text-primary">fresh on the menu board</p>
      </header>
      <div className="mt-8">
        {packages.length === 0 ? (
          <EmptyState
            title="No packages to show right now"
            message="The menu board is being updated. Try the full packages page with search and filters."
            href="/packages"
            cta="Open Full Menu Board"
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {packages.map((pkg) => <PackageCard key={pkg._id} pkg={pkg} />)}
          </div>
        )}
      </div>
      <div className="mt-10 text-center">
        <Link href="/packages" className="btn btn-secondary btn-lg">
          Search & Filter All Packages <FiArrowRight />
        </Link>
      </div>
    </>
  );
}
