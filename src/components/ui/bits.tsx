import Link from "next/link";
import { FiInbox } from "react-icons/fi";
import { statusBadgeClass, statusLabel } from "@/lib/format";

export function StatusBadge({ status }: { status: string }) {
  return <span className={`badge ${statusBadgeClass(status)} h-auto whitespace-nowrap py-1 font-semibold`}>{statusLabel(status)}</span>;
}

export function EmptyState({
  title, message, href, cta,
}: {
  title: string;
  message: string;
  href?: string;
  cta?: string;
}) {
  return (
    <div className="card-paper rounded-2xl border-dashed px-6 py-14 text-center" style={{ borderStyle: "dashed" }}>
      <FiInbox className="mx-auto text-4xl text-primary/60" aria-hidden="true" />
      <h3 className="mt-4">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm opacity-75">{message}</p>
      <p className="font-hand mt-3 text-2xl text-primary">nothing on this plate yet…</p>
      {href && cta && (
        <Link href={href} prefetch={false} className="btn btn-primary mt-5">{cta}</Link>
      )}
    </div>
  );
}

export function SectionHeading({
  eyebrow, title, note, align = "center",
}: {
  eyebrow: string;
  title: string;
  note?: string;
  align?: "center" | "left";
}) {
  const centered = align === "center";
  return (
    <div className={centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className={`text-xs font-bold uppercase tracking-[0.22em] text-secondary ${centered ? "" : ""}`}>
        {eyebrow}
      </p>
      <h2 className="mt-2">{title}</h2>
      {note && <p className="font-hand mt-1 text-2xl text-primary">{note}</p>}
      <div className={`dashed-rule mt-5 w-28 ${centered ? "mx-auto" : ""}`} aria-hidden="true" />
    </div>
  );
}

export function CardSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading packages">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card-paper overflow-hidden rounded-2xl">
          <div className="skeleton aspect-[4/3] w-full rounded-none" />
          <div className="space-y-3 p-5">
            <div className="skeleton h-5 w-3/4" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-2/3" />
            <div className="skeleton h-10 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
