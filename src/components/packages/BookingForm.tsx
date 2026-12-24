"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FiCalendar, FiCheckCircle, FiMapPin, FiPhone, FiUsers } from "react-icons/fi";
import { toast } from "react-toastify";
import { createBookingAction } from "@/app/actions";
import { formatBDT } from "@/lib/format";
import { EVENT_TYPES, type CateringPackage } from "@/types";

export default function BookingForm({
  pkg, isLoggedIn, defaultPhone = "",
}: {
  pkg: CateringPackage;
  isLoggedIn: boolean;
  defaultPhone?: string;
}) {
  const [eventType, setEventType] = useState<string>(EVENT_TYPES[0]);
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [guestCount, setGuestCount] = useState(pkg.minGuests);
  const [phone, setPhone] = useState(defaultPhone);
  const [instructions, setInstructions] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  const total = useMemo(
    () => pkg.pricePerPerson * (Number.isFinite(guestCount) ? guestCount : 0),
    [pkg.pricePerPerson, guestCount],
  );
  const tomorrow = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!eventDate) next.eventDate = "Pick your event date.";
    else if (new Date(eventDate) <= new Date(new Date().toDateString()))
      next.eventDate = "Event date must be in the future — even we can’t cook yesterday.";
    if (eventLocation.trim().length < 3) next.eventLocation = "Tell us where the event is.";
    if (!Number.isInteger(guestCount) || guestCount < pkg.minGuests)
      next.guestCount = `This package needs at least ${pkg.minGuests} guests.`;
    setErrors(next);
    if (Object.keys(next).length) {
      toast.error("Please fix the highlighted fields.");
      return;
    }
    setLoading(true);
    const result = await createBookingAction({
      packageId: pkg._id,
      eventType,
      eventDate,
      eventLocation: eventLocation.trim(),
      guestCount,
      specialInstructions: instructions.trim() || undefined,
      customerPhone: phone.trim() || undefined,
    });
    setLoading(false);
    if (result.ok) {
      toast.success(result.message);
      setDone(result.bookingId ?? "");
    } else {
      toast.error(result.message);
    }
  }

  if (done !== null) {
    return (
      <div className="text-center">
        <FiCheckCircle className="mx-auto text-5xl text-secondary" />
        <h3 className="mt-3">Request sent to the kitchen!</h3>
        <p className="mt-2 text-sm leading-relaxed opacity-80">
          The caterer will confirm shortly. Remember — you pay{" "}
          <strong>{formatBDT(total)}</strong> only <em>after</em> your event is
          done and everyone’s happily full.
        </p>
        <p className="font-hand mt-3 text-2xl text-primary">now go pick an outfit, we’ve got the food</p>
        <Link href="/dashboard/customer/bookings" prefetch={false} className="btn btn-primary mt-5 w-full">
          See My Bookings
        </Link>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="text-center">
        <p className="font-hand text-3xl text-primary">hungry already?</p>
        <p className="mt-2 text-sm leading-relaxed opacity-80">
          Log in to send a booking request. It takes a minute, and you only
          pay after your event.
        </p>
        <Link
          href={`/login?callbackUrl=${encodeURIComponent(`/packages/${pkg._id}`)}`}
          prefetch={false}
          className="btn btn-primary mt-5 w-full"
        >
          Login to Book
        </Link>
        <Link href="/register" prefetch={false} className="btn btn-ghost mt-2 w-full">
          New here? Create an account
        </Link>
      </div>
    );
  }

  const err = (key: string) =>
    errors[key] ? <p className="mt-1.5 text-sm text-error">{errors[key]}</p> : null;

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div>
        <label className="label" htmlFor="eventType">
          <span className="label-text font-semibold">What’s the occasion?</span>
        </label>
        <select
          id="eventType" value={eventType} onChange={(e) => setEventType(e.target.value)}
          className="select select-bordered w-full"
        >
          {EVENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div className="grid gap-1 sm:grid-cols-2 sm:gap-x-4">
        <div>
          <label className="label" htmlFor="eventDate">
            <span className="label-text inline-flex items-center gap-1.5 font-semibold"><FiCalendar /> Event date</span>
          </label>
          <input
            id="eventDate" type="date" min={tomorrow} value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            className={`input input-bordered w-full ${errors.eventDate ? "input-error" : ""}`}
          />
          {err("eventDate")}
        </div>
        <div>
          <label className="label" htmlFor="guestCount">
            <span className="label-text inline-flex items-center gap-1.5 font-semibold"><FiUsers /> Guests (min {pkg.minGuests})</span>
          </label>
          <input
            id="guestCount" type="number" min={pkg.minGuests} step={1} value={guestCount}
            onChange={(e) => setGuestCount(Number(e.target.value))}
            className={`input input-bordered w-full ${errors.guestCount ? "input-error" : ""}`}
          />
          {err("guestCount")}
        </div>
      </div>

      <div>
        <label className="label" htmlFor="eventLocation">
          <span className="label-text inline-flex items-center gap-1.5 font-semibold"><FiMapPin /> Event location</span>
        </label>
        <input
          id="eventLocation" value={eventLocation}
          onChange={(e) => setEventLocation(e.target.value)}
          placeholder="e.g. Community hall, Mirpur 10, Dhaka"
          className={`input input-bordered w-full ${errors.eventLocation ? "input-error" : ""}`}
        />
        {err("eventLocation")}
      </div>

      <div>
        <label className="label" htmlFor="customerPhone">
          <span className="label-text inline-flex items-center gap-1.5 font-semibold"><FiPhone /> Phone (so the caterer can reach you)</span>
        </label>
        <input
          id="customerPhone" type="tel" value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+880 1…"
          className="input input-bordered w-full"
        />
      </div>

      <div>
        <label className="label" htmlFor="specialInstructions">
          <span className="label-text font-semibold">Anything we should know? (optional)</span>
        </label>
        <textarea
          id="specialInstructions" value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          rows={3}
          placeholder="Less spicy for the kids, extra borhani, two vegetarian plates…"
          className="textarea textarea-bordered w-full"
        />
      </div>

      <div className="mt-5 rounded-xl border border-dashed border-accent bg-accent/10 p-4">
        <div className="flex items-end gap-2 text-sm">
          <span>{formatBDT(pkg.pricePerPerson)} × {guestCount || 0} guests</span>
          <span className="dotted-leader" aria-hidden="true" />
          <span className="font-display text-2xl text-primary">{formatBDT(total)}</span>
        </div>
        <p className="mt-2 text-xs leading-relaxed opacity-75">
          Fixed price per person — no bargaining, no hidden charges. You pay
          the full amount <strong>after your event is completed</strong>, never before.
        </p>
      </div>

      <button type="submit" className="btn btn-primary mt-5 w-full" disabled={loading}>
        {loading && <span className="loading loading-spinner loading-sm" />}
        Book This Package
      </button>
    </form>
  );
}
