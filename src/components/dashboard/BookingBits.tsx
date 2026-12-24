import Image from "next/image";
import { formatBDT, formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/ui/bits";
import type { Booking, Payment } from "@/types";

export function BookingSummaryCell({ booking }: { booking: Booking }) {
  return (
    <div className="flex min-w-52 items-center gap-3">
      {booking.packageImage && (
        <span className="relative size-14 shrink-0 overflow-hidden rounded-lg border border-base-300">
          <Image src={booking.packageImage} alt="" fill sizes="3.5rem" className="object-cover" />
        </span>
      )}
      <div className="min-w-0">
        <p className="truncate font-bold">{booking.packageName}</p>
        <p className="text-xs opacity-70">
          {booking.eventType} · {formatDate(booking.eventDate)} · {booking.guestCount} guests
        </p>
        <p className="truncate text-xs opacity-70">{booking.eventLocation}</p>
      </div>
    </div>
  );
}

export function BookingStatusCell({ booking }: { booking: Booking }) {
  return (
    <div className="flex flex-col items-start gap-1.5">
      <StatusBadge status={booking.bookingStatus} />
      <span className="text-xs opacity-75">
        Payment: <StatusBadge status={booking.paymentStatus} />
      </span>
    </div>
  );
}

export function PaymentRowCells({ payment }: { payment: Payment }) {
  return (
    <>
      <td className="font-display text-lg text-primary">{formatBDT(payment.amount)}</td>
      <td><StatusBadge status={payment.status} /></td>
      <td className="capitalize">{payment.method || "card"}</td>
      <td className="max-w-44 truncate font-mono text-xs" title={payment.transactionId}>
        {payment.transactionId}
      </td>
      <td>{formatDate(payment.paidAt || payment.createdAt)}</td>
    </>
  );
}

export function TableShell({
  headers, children, caption,
}: {
  headers: string[];
  children: React.ReactNode;
  caption: string;
}) {
  return (
    <div className="card-paper overflow-x-auto rounded-2xl">
      <table className="table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>{headers.map((h) => <th key={h}>{h}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
