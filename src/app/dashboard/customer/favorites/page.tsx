import type { Metadata } from "next";
import LoadError from "@/components/dashboard/LoadError";
import PackageCard from "@/components/packages/PackageCard";
import FavoriteButton from "@/components/packages/FavoriteButton";
import { EmptyState } from "@/components/ui/bits";
import { getFavorites } from "@/lib/api";
import { requireRole } from "@/lib/session";
import type { CateringPackage, Favorite } from "@/types";

export const metadata: Metadata = { title: "My Favorites" };
export const dynamic = "force-dynamic";

function toPackage(fav: Favorite): CateringPackage | null {
  if (fav.package) return fav.package;
  if (fav.name && fav.image) {
    return {
      _id: fav.packageId,
      name: fav.name,
      description: fav.description ?? "",
      category: fav.category ?? "Catering",
      image: fav.image,
      pricePerPerson: fav.pricePerPerson ?? 0,
      minGuests: fav.minGuests ?? 1,
      menuItems: [],
      isVisible: true,
      featured: false,
      managerEmail: "",
    };
  }
  return null;
}

export default async function FavoritesPage() {
  await requireRole("customer", "/dashboard/customer/favorites");
  const favorites = await getFavorites().catch(() => null);
  if (!favorites) return <LoadError retryHref="/dashboard/customer/favorites" />;

  const packages = favorites
    .map((fav) => ({ fav, pkg: toPackage(fav) }))
    .filter((x): x is { fav: Favorite; pkg: CateringPackage } => Boolean(x.pkg));

  return (
    <>
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-secondary">Customer dashboard</p>
        <h1 className="mt-1.5 !text-4xl">My favorites</h1>
        <p className="font-hand mt-1 text-3xl leading-none text-primary">the shortlist for your next occasion</p>
      </header>
      <div className="mt-8">
        {packages.length === 0 ? (
          <EmptyState
            title="No favorites saved yet"
            message="Tap the heart on any package and it will wait for you here, ready for the next biye or birthday."
            href="/packages"
            cta="Browse Packages"
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {packages.map(({ fav, pkg }) => (
              <div key={fav._id ?? pkg._id} className="relative h-full">
                <PackageCard pkg={pkg} />
                <div className="absolute right-3 top-3">
                  <FavoriteButton packageId={pkg._id} initialFavorite compact />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
