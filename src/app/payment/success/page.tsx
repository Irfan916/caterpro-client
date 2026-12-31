import type { Metadata } from "next";
import Link from "next/link";
import { FiAlertTriangle, FiCheckCircle } from "react-icons/fi";
import { getMyBookings, verifyPayment } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Payment Success" };
export const dynamic = "force-dynamic";

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ sessionId?: string; session_id?: string }>;
}) {
  const sp = await searchParams;
  const sessionId = sp.sessionId || sp.session_id;
  // Preserve session_id through a possible re-login redirect.
  await requireUser(
    sessionId ? `/payment/success?session_id=${encodeURIComponent(sessionId)}` : "/payment/success"
  );

  let result: Awaited<ReturnType<typeof verifyPayment>> | null = null;
  let errorMessage = "";
  if (sessionId) {
    try {
      result = await verifyPayment(sessionId);
    } catch (error) {
      errorMessage = error instanceof Error ? error.message : "Payment verification failed.";
    }
  } else {
    // Some browsers/proxies drop the query string on the redirect back
    // from Stripe. Recover from stored checkout sessions, newest first,
    // trying each candidate instead of guessing a single booking.
    const bookings = await getMyBookings().catch(() => []);
    const candidates = bookings
      .filter(
        (booking) =>
          booking.bookingStatus === "completed" &&
          booking.paymentStatus !== "paid" &&
          booking.stripeSessionId
      )
      .sort((a, b) => String(b.updatedAt ?? "").localeCompare(String(a.updatedAt ?? "")));
    for (const candidate of candidates) {
      try {
        result = await verifyPayment(candidate.stripeSessionId!);
        break;
      } catch (error) {
        errorMessage = error instanceof Error ? error.message : "Payment verification failed.";
      }
    }
    if (!result && candidates.length === 0) {
      errorMessage = "No payment session was provided, so there’s nothing to verify yet.";
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-20 text-center">
      {result ? (
        <>
          <span className="grid size-16 place-items-center rounded-full bg-secondary/15 text-secondary">
            <FiCheckCircle className="text-4xl" />
          </span>
          <p className="stamp mt-6 text-secondary">Paid in full</p>
          <h1 className="mt-5 !text-4xl">Payment complete — thank you!</h1>
          <p className="font-hand mt-2 text-3xl text-primary">hope everyone left with full hearts</p>
          <p className="mt-3 max-w-md text-sm leading-relaxed opacity-85">{result.message}</p>
          <dl className="card-paper mt-7 w-full max-w-md space-y-3 rounded-2xl p-6 text-left text-sm">
            <div className="flex items-end gap-2">
              <dt className="opacity-70">Package</dt>
              <span className="dotted-leader" aria-hidden="true" />
              <dd className="font-semibold">{result.booking.packageName}</dd>
            </div>
            <div className="flex items-end gap-2">
              <dt className="opacity-70">Amount paid</dt>
              <span className="dotted-leader" aria-hidden="true" />
              <dd className="font-display text-xl text-primary">
                {formatBDT(result.payment?.amount ?? result.booking.totalAmount)}
              </dd>
            </div>
            {result.payment?.transactionId && (
              <div className="flex items-end gap-2">
                <dt className="opacity-70">Transaction</dt>
                <span className="dotted-leader" aria-hidden="true" />
                <dd className="max-w-56 truncate font-mono text-xs">{result.payment.transactionId}</dd>
              </div>
            )}
          </dl>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href={`/dashboard/customer/bookings/${result.booking._id}`} prefetch={false} className="btn btn-primary">
              View Booking & Leave a Review
            </Link>
            <Link href="/dashboard/customer/payments" prefetch={false} className="btn btn-outline bg-white/60">
              Payment History
            </Link>
          </div>
        </>
      ) : (
        <>
          <span className="grid size-16 place-items-center rounded-full bg-warning/20 text-warning-content">
            <FiAlertTriangle className="text-3xl" />
          </span>
          <h1 className="mt-6 !text-4xl">We couldn’t verify that payment</h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed opacity-85">{errorMessage}</p>
          <p className="mt-2 max-w-md text-sm opacity-75">
            If money left your account, don’t pay again — check your bookings
            first, or contact us and we’ll sort it out.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/dashboard/customer/bookings" prefetch={false} className="btn btn-primary">My Bookings</Link>
            <Link href="/contact" className="btn btn-outline bg-white/60">Contact Us</Link>
          </div>
        </>
      )}
    </div>
  );
}
