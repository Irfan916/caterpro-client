import type { Metadata } from "next";
import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";

export const metadata: Metadata = { title: "Payment Cancelled" };

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-20 text-center">
      <p className="font-hand text-5xl text-primary">no rush at all</p>
      <h1 className="mt-3 !text-4xl">Payment cancelled</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed opacity-85">
        Nothing was charged. Your completed booking is still waiting in your
        dashboard — pay whenever you’re ready, the food’s already been enjoyed.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/dashboard/customer/bookings" prefetch={false} className="btn btn-primary">
          Back to My Bookings
        </Link>
        <Link href="/packages" className="btn btn-outline bg-white/60">
          <FiArrowLeft /> Browse Packages
        </Link>
      </div>
    </div>
  );
}
