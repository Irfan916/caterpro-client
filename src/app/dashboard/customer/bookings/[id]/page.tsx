import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowLeft, FiCheckCircle, FiMapPin, FiPhone, FiUsers } from "react-icons/fi";
import { CancelBookingButton, PayNowButton } from "@/components/dashboard/ActionButtons";
import ReviewForm from "@/components/dashboard/ReviewForm";
import { StatusBadge } from "@/components/ui/bits";
import { getMyBooking } from "@/lib/api";
import { BOOKING_STEPS, formatBDT, formatDate, statusLabel } from "@/lib/format";
import { requireRole } from "@/lib/session";
import type { Booking } from "@/types";

export const metadata: Metadata = { title: "Booking Details" };
export const dynamic = "force-dynamic";

function currentStep(booking: Booking): number {
  if (booking.paymentStatus === "paid") return BOOKING_STEPS.length - 1;
  const idx = BOOKING_STEPS.findIndex((s) => s.key === booking.bookingStatus);
  return idx === -1 ? 0 : idx;
}

export default async function BookingDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("customer", "/dashboard/customer/bookings");
  const { id } = await params;
  const booking = await getMyBooking(id).catch(() => null);
  if (!booking) notFound();

  const step = currentStep(booking);
  const dead = booking.bookingStatus === "rejected" || booking.bookingStatus === "cancelled";
  const canPay = booking.bookingStatus === "completed" && booking.paymentStatus !== "paid";
  const canReview = booking.bookingStatus === "completed" && booking.paymentStatus === "paid";

  return (
    <>
      <Link href="/dashboard/customer/bookings" prefetch={false} className="btn btn-ghost btn-sm gap-1.5">
        <FiArrowLeft /> My bookings
      </Link>

      <div className="mt-3 grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          {booking.packageImage && (
            <figure className="polaroid rotate-[-0.6deg]">
              <div className="relative aspect-[16/9] overflow-hidden">
                <Image src={booking.packageImage} alt={booking.packageName} fill sizes="(min-width:1024px) 40rem, 100vw" className="object-cover" />
              </div>
              <figcaption className="polaroid-caption">{booking.eventType} · {formatDate(booking.eventDate)}</figcaption>
            </figure>
          )}
          <h1 className="mt-7 !text-4xl">{booking.packageName}</h1>
          <div className="mt-3 flex flex-wrap gap-2">
            <StatusBadge status={booking.bookingStatus} />
            <span className="inline-flex items-center gap-1.5 text-sm">
              Payment <StatusBadge status={booking.paymentStatus} />
            </span>
            {booking.category && <span className="badge badge-accent font-semibold">{booking.category}</span>}
          </div>

          {/* Progress timeline */}
          <section className="card-paper mt-8 rounded-3xl p-6" aria-label="Booking progress">
            <h3>Where your event stands</h3>
            <p className="font-hand text-2xl leading-tight text-primary">
              {dead ? "this one didn’t make it to the table" : "follow the smell of progress"}
            </p>
            {dead ? (
              <p className="mt-4 rounded-xl bg-error/10 p-4 text-sm font-semibold text-error">
                This booking was {booking.bookingStatus}. No payment is due — book another date whenever you’re ready.
              </p>
            ) : (
              <ol className="mt-6 space-y-0">
                {BOOKING_STEPS.map((s, i) => {
                  const doneStep = i <= step;
                  const history = booking.statusHistory?.find((h) => h.status === s.key);
                  return (
                    <li key={s.key} className="relative flex gap-4 pb-6 last:pb-0">
                      {i < BOOKING_STEPS.length - 1 && (
                        <span
                          aria-hidden="true"
                          className={`absolute left-[15px] top-9 h-[calc(100%-2rem)] w-0.5 ${i < step ? "bg-secondary" : "bg-base-300"}`}
                        />
                      )}
                      <span className={`z-10 grid size-8 shrink-0 place-items-center rounded-full border-2 text-sm font-bold ${
                        doneStep
                          ? "border-secondary bg-secondary text-secondary-content"
                          : "border-base-300 bg-base-100 opacity-60"
                      }`}>
                        {doneStep ? <FiCheckCircle /> : i + 1}
                      </span>
                      <div className={doneStep ? "" : "opacity-60"}>
                        <p className="font-bold leading-tight">{s.label}</p>
                        <p className="text-xs opacity-70">
                          {history ? formatDate(history.at) : i === step ? "Happening now" : "Still to come"}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          {/* Snapshot menu */}
          <section className="card-paper mt-6 rounded-3xl p-6 sm:p-8" aria-label="Booked menu">
            <h3>The menu you booked</h3>
            <p className="font-hand text-2xl leading-tight text-primary">exactly as promised, snapshot and all</p>
            {booking.menuItems?.length ? (
              <ul className="mt-5 space-y-4">
                {booking.menuItems.map((item, i) => (
                  <li key={`${item.name}-${i}`} className="flex items-start gap-3.5">
                    {item.image && (
                      <span className="relative mt-0.5 size-12 shrink-0 overflow-hidden rounded-lg border border-base-300">
                        <Image src={item.image} alt="" fill sizes="3rem" className="object-cover" />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-end gap-2">
                        <span className="font-display text-lg leading-snug">{item.name}</span>
                        <span className="dotted-leader" aria-hidden="true" />
                        <span className="shrink-0 text-xs font-bold uppercase tracking-wider text-secondary">
                          {item.foodCategory}
                        </span>
                      </div>
                      {item.description && <p className="text-sm opacity-75">{item.description}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm opacity-75">No menu snapshot stored for this booking.</p>
            )}
          </section>

          {canReview && (
            <section className="card-paper mt-6 rounded-3xl p-6 sm:p-8" aria-label="Leave a review">
              <h3>How was the food?</h3>
              <p className="font-hand text-2xl leading-tight text-primary">pin a note on our fridge</p>
              <div className="mt-4">
                <ReviewForm bookingId={booking._id} />
              </div>
            </section>
          )}
        </div>

        {/* Summary column */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card-paper rounded-3xl p-6 sm:p-7">
            <h3>Event details</h3>
            <dl className="mt-4 space-y-3 text-sm">
              {[
                ["Occasion", booking.eventType],
                ["Date", formatDate(booking.eventDate)],
                ["Guests", String(booking.guestCount)],
                ["Caterer", booking.businessName || booking.managerEmail],
                ["Booking status", statusLabel(booking.bookingStatus)],
                ["Payment status", statusLabel(booking.paymentStatus)],
              ].map(([k, v]) => (
                <div key={k} className="flex items-end gap-2">
                  <dt className="opacity-70">{k}</dt>
                  <span className="dotted-leader" aria-hidden="true" />
                  <dd className="text-right font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 inline-flex items-start gap-1.5 text-sm opacity-85">
              <FiMapPin className="mt-0.5 shrink-0 text-primary" /> {booking.eventLocation}
            </p>
            {booking.customerPhone && (
              <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm opacity-85">
                <FiPhone className="shrink-0 text-primary" /> {booking.customerPhone}
              </p>
            )}
            <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm opacity-85">
              <FiUsers className="shrink-0 text-primary" /> {booking.guestCount} guests × {formatBDT(booking.pricePerPerson)}
            </p>
            {booking.specialInstructions && (
              <p className="mt-4 rounded-xl border border-dashed border-base-300 bg-white/60 p-3.5 text-sm leading-relaxed">
                <span className="font-hand mr-2 text-2xl text-primary">your note:</span>
                {booking.specialInstructions}
              </p>
            )}

            <div className="dashed-rule my-5" aria-hidden="true" />
            <div className="flex items-end gap-2">
              <span className="text-sm font-semibold">Total</span>
              <span className="dotted-leader" aria-hidden="true" />
              <span className="font-display text-3xl text-primary">{formatBDT(booking.totalAmount)}</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed opacity-75">
              Fixed price per person. Payment opens only after the event is
              marked completed — never before.
            </p>

            <div className="mt-5 flex flex-col gap-2.5">
              {canPay && (
                <>
                  <p className="stamp self-start text-secondary">Event done — time to pay</p>
                  <PayNowButton bookingId={booking._id} amountLabel={formatBDT(booking.totalAmount)} />
                </>
              )}
              {booking.paymentStatus === "paid" && (
                <p className="stamp self-start text-secondary">Paid in full — thank you</p>
              )}
              {booking.bookingStatus === "pending" && (
                <CancelBookingButton id={booking._id} packageName={booking.packageName} />
              )}
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
