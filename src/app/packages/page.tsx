import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import FilterBar from "@/components/packages/FilterBar";
import PackageCard from "@/components/packages/PackageCard";
import Reveal from "@/components/ui/Reveal";
import { EmptyState } from "@/components/ui/bits";
import { getCategories, getPackages } from "@/lib/api";
import { FALLBACK_CATEGORIES } from "@/types";

export const metadata: Metadata = { title: "Catering Packages" };
export const dynamic = "force-dynamic";

interface Search {
  search?: string; category?: string; minPrice?: string; maxPrice?: string;
  sort?: string; page?: string;
}

export default async function PackagesPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const [result, categories] = await Promise.all([
    getPackages({
      search: sp.search, category: sp.category,
      minPrice: sp.minPrice, maxPrice: sp.maxPrice,
      sort: sp.sort, page: String(page), limit: "9",
    }).catch(() => null),
    getCategories().catch(() => []),
  ]);
  const categoryNames = (categories.length ? categories : FALLBACK_CATEGORIES).map((c) => c.name);
  const packages = result?.packages ?? [];
  const total = result?.total ?? 0;
  const totalPages = result?.totalPages ?? 1;

  const pageHref = (p: number) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) if (v && k !== "page") q.set(k, v);
    q.set("page", String(p));
    return `/packages?${q.toString()}`;
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Reveal>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-secondary">The full menu board</p>
        <h1 className="mt-2">Catering packages</h1>
        <p className="mt-3 max-w-2xl leading-relaxed opacity-85">
          Every package shows its full menu and a fixed price per person.
          Pick one, send a request, and pay only after your event.
        </p>
        <p className="font-hand mt-2 text-3xl text-primary">hungry just reading this? same.</p>
      </Reveal>

      <div className="mt-8">
        <Suspense fallback={<div className="skeleton h-28 w-full rounded-2xl" />}>
          <FilterBar categories={categoryNames} />
        </Suspense>
      </div>

      <p className="mt-6 text-sm font-semibold opacity-80" role="status">
        {result === null
          ? "We couldn’t reach the kitchen server just now."
          : `${total} package${total === 1 ? "" : "s"} found${sp.category ? ` in ${sp.category}` : ""}${sp.search ? ` for “${sp.search}”` : ""} — page ${page} of ${totalPages}`}
      </p>

      <div className="mt-5">
        {result === null ? (
          <EmptyState
            title="The line to the kitchen is down"
            message="Our server didn’t answer. Give it a moment and refresh — your appetite can wait thirty seconds, we hope."
            href="/packages"
            cta="Try Again"
          />
        ) : packages.length === 0 ? (
          <EmptyState
            title="Nothing matches that craving"
            message="No packages fit those filters. Widen the budget a little or clear the search — the kacchi is in here somewhere."
            href="/packages"
            cta="Clear Filters"
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg, i) => (
              <Reveal key={pkg._id} delay={(i % 3) * 0.06} className="h-full">
                <PackageCard pkg={pkg} />
              </Reveal>
            ))}
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <nav className="mt-12 flex flex-wrap items-center justify-center gap-2" aria-label="Packages pages">
          {page > 1 && <Link href={pageHref(page - 1)} className="btn btn-outline bg-white/60">← Previous</Link>}
          {Array.from({ length: totalPages }).map((_, i) => (
            <Link
              key={i}
              href={pageHref(i + 1)}
              aria-current={page === i + 1 ? "page" : undefined}
              className={`btn ${page === i + 1 ? "btn-primary" : "btn-ghost"}`}
            >
              {i + 1}
            </Link>
          ))}
          {page < totalPages && <Link href={pageHref(page + 1)} className="btn btn-outline bg-white/60">Next →</Link>}
        </nav>
      )}
    </div>
  );
}
