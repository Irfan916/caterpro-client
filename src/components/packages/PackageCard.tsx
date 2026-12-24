import Image from "next/image";
import Link from "next/link";
import { FiArrowRight, FiUsers } from "react-icons/fi";
import { formatBDT } from "@/lib/format";
import type { CateringPackage } from "@/types";

export default function PackageCard({ pkg }: { pkg: CateringPackage }) {
  return (
    <article className="card-paper group flex h-full flex-col overflow-hidden rounded-2xl">
      <Link href={`/packages/${pkg._id}`} className="relative block aspect-[4/3] overflow-hidden">
        <Image
          src={pkg.image}
          alt={pkg.name}
          fill
          sizes="(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="badge badge-accent absolute left-3 top-3 font-semibold shadow">
          {pkg.category}
        </span>
        {pkg.featured && (
          <span className="font-hand absolute bottom-2 right-3 rotate-[-4deg] rounded bg-base-100/90 px-2 py-0.5 text-xl leading-none text-primary shadow">
            chef’s pick!
          </span>
        )}
        {!pkg.isVisible && (
          <span className="badge badge-error absolute right-3 top-3 font-semibold">Hidden</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="leading-snug">
          <Link href={`/packages/${pkg._id}`} className="hover:text-primary">{pkg.name}</Link>
        </h3>
        {(pkg.businessName || pkg.managerName) && (
          <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-secondary">
            by {pkg.businessName || pkg.managerName}
          </p>
        )}
        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed opacity-80">
          {pkg.description}
        </p>
        <div className="mt-4 flex items-end gap-2" aria-label={`${formatBDT(pkg.pricePerPerson)} per person`}>
          <span className="font-display text-2xl text-primary">{formatBDT(pkg.pricePerPerson)}</span>
          <span className="dotted-leader" aria-hidden="true" />
          <span className="text-sm opacity-70">per person</span>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-sm opacity-75">
            <FiUsers /> min {pkg.minGuests} guests
          </span>
          <Link href={`/packages/${pkg._id}`} className="btn btn-primary btn-sm">
            View Menu <FiArrowRight />
          </Link>
        </div>
      </div>
    </article>
  );
}
