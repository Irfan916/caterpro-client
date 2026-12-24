import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowLeft, FiCheckCircle, FiMail, FiUsers } from "react-icons/fi";
import BookingForm from "@/components/packages/BookingForm";
import FavoriteButton from "@/components/packages/FavoriteButton";
import Reveal from "@/components/ui/Reveal";
import { getFavorites, getPackageById } from "@/lib/api";
import { formatBDT, initials } from "@/lib/format";
import { getSession, userRole } from "@/lib/session";
import type { MenuItem } from "@/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const pkg = await getPackageById(id).catch(() => null);
  return { title: pkg ? pkg.name : "Package" };
}

function groupMenu(items: MenuItem[]): [string, MenuItem[]][] {
  const order = ["Appetizer", "Main Course", "Salad & Sides", "Snacks", "Dessert", "Beverage"];
  const groups = new Map<string, MenuItem[]>();
  for (const item of items) {
    const key = item.foodCategory || "More from the kitchen";
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return [...groups.entries()].sort(
    (a, b) => (order.indexOf(a[0]) === -1 ? 99 : order.indexOf(a[0])) -
              (order.indexOf(b[0]) === -1 ? 99 : order.indexOf(b[0])),
  );
}

export default async function PackageDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const pkg = await getPackageById(id).catch(() => null);
  if (!pkg) notFound();

  const session = await getSession();
  const user = session?.user;
  const isCustomer = user ? userRole(user as { role?: string }) === "customer" : false;
  let isFavorite = false;
  if (isCustomer) {
    const favorites = await getFavorites().catch(() => []);
    isFavorite = favorites.some((f) => f.packageId === pkg._id || f.package?._id === pkg._id);
  }
  const groups = groupMenu(pkg.menuItems ?? []);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/packages" className="btn btn-ghost btn-sm gap-1.5">
        <FiArrowLeft /> All packages
      </Link>

      <div className="mt-4 grid gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <Reveal>
            <figure className="polaroid rotate-[-0.6deg]">
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image
                  src={pkg.image} alt={pkg.name} fill priority
                  sizes="(min-width:1024px) 44rem, 100vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="polaroid-caption">
                {pkg.businessName ? `from ${pkg.businessName}'s kitchen` : "fresh from the kitchen"}
              </figcaption>
            </figure>
          </Reveal>

          <Reveal delay={0.05}>
            <div className="mt-8 flex flex-wrap items-center gap-2.5">
              <span className="badge badge-accent font-semibold">{pkg.category}</span>
              {pkg.featured && <span className="font-hand text-2xl leading-none text-primary">chef’s pick!</span>}
              <span className="stamp ml-auto text-secondary">Pay after your event</span>
            </div>
            <h1 className="mt-3 !text-4xl sm:!text-5xl">{pkg.name}</h1>
            <p className="mt-4 max-w-2xl leading-relaxed opacity-85">{pkg.description}</p>
            {pkg.additionalInfo && (
              <p className="mt-3 max-w-2xl rounded-xl border border-dashed border-base-300 bg-white/60 p-4 text-sm leading-relaxed">
                <span className="font-hand mr-2 text-2xl text-primary">good to know:</span>
                {pkg.additionalInfo}
              </p>
            )}
          </Reveal>

          {/* Printed menu */}
          <Reveal delay={0.08}>
            <section className="card-paper mt-10 rounded-3xl p-6 sm:p-8" aria-label="Package menu">
              <div className="text-center">
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-secondary">Tonight’s menu</p>
                <h2 className="mt-1">What’s being served</h2>
                <p className="font-hand mt-1 text-2xl text-primary">every plate, included in the price</p>
                <div className="dashed-rule mx-auto mt-4 w-28" aria-hidden="true" />
              </div>
              {groups.length === 0 ? (
                <p className="mt-6 text-center text-sm opacity-75">
                  The caterer hasn’t listed menu items yet — message them via a booking request.
                </p>
              ) : (
                <div className="mt-6 space-y-8">
                  {groups.map(([category, items]) => (
                    <div key={category}>
                      <h3 className="text-center text-sm font-bold uppercase tracking-[0.22em] text-primary" style={{ fontFamily: "var(--font-sans)" }}>
                        — {category} —
                      </h3>
                      <ul className="mt-4 space-y-4">
                        {items.map((item, i) => (
                          <li key={`${item.name}-${i}`} className="flex items-start gap-3.5">
                            {item.image && (
                              <span className="relative mt-0.5 size-14 shrink-0 overflow-hidden rounded-lg border border-base-300">
                                <Image src={item.image} alt="" fill sizes="3.5rem" className="object-cover" />
                              </span>
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-end gap-2">
                                <span className="font-display text-lg leading-snug">{item.name}</span>
                                <span className="dotted-leader" aria-hidden="true" />
                                <FiCheckCircle className="mb-1 shrink-0 text-secondary" aria-label="Included" />
                              </div>
                              {item.description && (
                                <p className="mt-0.5 text-sm leading-relaxed opacity-75">{item.description}</p>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </Reveal>
        </div>

        {/* Booking column */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <Reveal delay={0.1}>
            <aside className="card-paper rounded-3xl p-6 sm:p-7" aria-label="Book this package">
              <div className="flex items-end gap-2">
                <span className="font-display text-4xl text-primary">{formatBDT(pkg.pricePerPerson)}</span>
                <span className="dotted-leader" aria-hidden="true" />
                <span className="text-sm opacity-70">per person</span>
              </div>
              <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold opacity-80">
                <FiUsers /> Minimum {pkg.minGuests} guests
              </p>
              <div className="dashed-rule my-5" aria-hidden="true" />
              <BookingForm
                pkg={pkg}
                isLoggedIn={Boolean(user)}
                defaultPhone={(user as { phone?: string | null } | undefined)?.phone ?? ""}
              />
              {isCustomer && (
                <div className="mt-3">
                  <FavoriteButton packageId={pkg._id} initialFavorite={isFavorite} />
                </div>
              )}
              {user && !isCustomer && (
                <p className="mt-3 rounded-xl bg-base-200 p-3 text-center text-xs opacity-80">
                  You’re signed in as a {userRole(user as { role?: string })} — bookings are made from customer accounts.
                </p>
              )}
            </aside>

            <aside className="card-paper mt-6 rounded-3xl p-6" aria-label="About the caterer">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-secondary">Cooked by</p>
              <div className="mt-3 flex items-center gap-3.5">
                <span className="grid size-14 shrink-0 place-items-center rounded-full bg-primary font-display text-xl text-primary-content">
                  {initials(pkg.businessName || pkg.managerName || "CaterPro")}
                </span>
                <div className="min-w-0">
                  <h3 className="truncate">{pkg.businessName || pkg.managerName || "CaterPro partner kitchen"}</h3>
                  {pkg.managerName && pkg.businessName && (
                    <p className="text-sm opacity-75">Managed by {pkg.managerName}</p>
                  )}
                </div>
              </div>
              <p className="mt-3 inline-flex items-center gap-1.5 break-all text-sm opacity-80">
                <FiMail className="shrink-0" /> {pkg.managerEmail}
              </p>
              <p className="font-hand mt-2 text-2xl text-primary">
                a real kitchen, with a real name on the door
              </p>
            </aside>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
