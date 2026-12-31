import Link from "next/link";

/** Shown when dashboard data could not be loaded, instead of fake-empty stats. */
export default function LoadError({ retryHref }: { retryHref: string }) {
  return (
    <div role="alert" className="alert alert-warning mt-8 shadow-sm">
      <span>
        We could not load this data just now — the server may be waking up.
        Your account and bookings are safe.
      </span>
      <Link href={retryHref} prefetch={false} className="btn btn-sm btn-primary">
        Try again
      </Link>
    </div>
  );
}
