import Image from "next/image";
import Link from "next/link";
import {
  FiArrowRight, FiCheckCircle, FiClock, FiCreditCard, FiHeart,
  FiShield, FiStar, FiUsers,
} from "react-icons/fi";
import PackageCard from "@/components/packages/PackageCard";
import Reveal from "@/components/ui/Reveal";
import { EmptyState, SectionHeading } from "@/components/ui/bits";
import { getCategories, getPackages, getReviews, getStats } from "@/lib/api";
import { FALLBACK_CATEGORIES, type Review } from "@/types";

export const dynamic = "force-dynamic";

const POLAROIDS = [
  {
    src: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=900&auto=format&fit=crop",
    alt: "A wedding reception table set for guests",
    caption: "Rina & Tanvir’s biye, Uttara",
    className: "rotate-[-3deg] z-10",
  },
  {
    src: "https://images.unsplash.com/photo-1555244162-803834f70033?q=80&w=900&auto=format&fit=crop",
    alt: "Catering staff laying out a buffet",
    caption: "buffet line, 6:58pm — ready!",
    className: "rotate-[2.5deg] translate-y-8 -ml-6 sm:-ml-10",
  },
  {
    src: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?q=80&w=900&auto=format&fit=crop",
    alt: "Friends sharing dinner at a long table outdoors",
    caption: "rooftop adda, Dhanmondi",
    className: "rotate-[-1.5deg] -mt-4 ml-10 sm:ml-16 hidden sm:block",
  },
];

const STEPS = [
  {
    title: "Pick a package",
    text: "Browse real menus from local kitchens. Fixed price per person — the number you see is the number you pay.",
    note: "no bargaining drama",
  },
  {
    title: "Send your request",
    text: "Tell us the date, place and guest count. The caterer confirms, and your booking starts moving.",
    note: "takes two minutes",
  },
  {
    title: "We cook & serve",
    text: "Preparation, arrival, serving — follow every step from your dashboard while you enjoy your own event.",
    note: "you take the credit",
  },
  {
    title: "Pay after, happily",
    text: "Only when the event is completed do you pay online. Full stomachs first, payment second.",
    note: "that’s the deal",
  },
];

const WHY = [
  {
    icon: FiCreditCard,
    title: "Pay after your event",
    text: "No advance, no partial payments, no awkward money talk before the food. You pay once the last plate is cleared.",
  },
  {
    icon: FiShield,
    title: "Fixed, honest pricing",
    text: "Every package is priced per person, in the open. Total = price × guests. Nothing appears later wearing a fake moustache.",
  },
  {
    icon: FiClock,
    title: "On time, hot food",
    text: "Our partners are rated by real hosts. Preparation and arrival are tracked step by step in your dashboard.",
  },
  {
    icon: FiHeart,
    title: "Kitchens with a name",
    text: "Family-run caterers and beloved local businesses — not anonymous vendors. You always know whose cooking you’re serving.",
  },
];

const FALLBACK_REVIEWS: Review[] = [
  { customerName: "Farhana R.", rating: 5, comment: "The kacchi arrived steaming and my mother-in-law asked for the caterer’s number. Enough said." },
  { customerName: "Tanvir H.", rating: 5, comment: "Booked for 250 wedding guests. Paid after the event, zero stress before it. This is how it should work." },
  { customerName: "Sharmin A.", rating: 5, comment: "Office lunch for 60, on time three Fridays in a row. The tehari alone deserves a raise." },
];

export default async function HomePage() {
  const [featured, categories, reviews, stats] = await Promise.all([
    getPackages({ featured: "true", limit: "6" }).catch(() => null),
    getCategories().catch(() => []),
    getReviews().catch(() => []),
    getStats().catch(() => null),
  ]);
  const featuredPackages = featured?.packages ?? [];
  const shownCategories = categories.length ? categories : FALLBACK_CATEGORIES;
  const shownReviews = (reviews.length ? reviews : FALLBACK_REVIEWS).slice(0, 6);

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 pb-20 pt-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:pt-16">
        <Reveal>
          <p className="stamp text-secondary">Since 2012 · Dhaka & beyond</p>
          <h1 className="mt-6">
            Biye, birthday, or office lunch —{" "}
            <span className="text-primary">we cook, you take the credit.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed opacity-85">
            Book trusted local caterers at a fixed price per person. Real
            menus, real kitchens, no bargaining — and you pay only after your
            guests have eaten and gone home happy.
          </p>
          <p className="font-hand mt-3 text-3xl text-primary">
            ammu approved, promise!
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/packages" className="btn btn-primary btn-lg">
              Explore Catering Services <FiArrowRight />
            </Link>
            <Link href="/register" prefetch={false} className="btn btn-outline btn-lg bg-white/60">
              Become a Catering Partner
            </Link>
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
            <li className="inline-flex items-center gap-1.5"><FiCheckCircle className="text-secondary" /> Fixed price per person</li>
            <li className="inline-flex items-center gap-1.5"><FiCheckCircle className="text-secondary" /> Pay after completion</li>
            <li className="inline-flex items-center gap-1.5"><FiCheckCircle className="text-secondary" /> Live event tracking</li>
          </ul>
        </Reveal>

        <Reveal delay={0.15} className="relative mx-auto w-full max-w-lg pb-10 lg:max-w-none">
          <div className="flex items-start">
            {POLAROIDS.slice(0, 2).map((p) => (
              <figure key={p.caption} className={`polaroid w-1/2 shrink-0 ${p.className}`}>
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image src={p.src} alt={p.alt} fill priority sizes="(min-width:1024px) 20rem, 50vw" className="object-cover" />
                </div>
                <figcaption className="polaroid-caption">{p.caption}</figcaption>
              </figure>
            ))}
          </div>
          <figure className={`polaroid w-3/5 ${POLAROIDS[2].className}`}>
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image src={POLAROIDS[2].src} alt={POLAROIDS[2].alt} fill sizes="(min-width:1024px) 22rem, 60vw" className="object-cover" />
            </div>
            <figcaption className="polaroid-caption">{POLAROIDS[2].caption}</figcaption>
          </figure>
          <p className="stamp absolute bottom-2 right-0 bg-base-100/85 text-primary sm:right-6">
            Pay after your event
          </p>
        </Reveal>
      </section>

      {/* ---------- Stats strip ---------- */}
      {stats && (
        <section aria-label="CaterPro in numbers" className="border-y border-base-300 bg-base-200/70">
          <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 text-center sm:px-6 lg:grid-cols-5 lg:px-8">
            {[
              { value: stats.totalPackages, label: "Catering packages" },
              { value: stats.totalManagers, label: "Partner kitchens" },
              { value: stats.totalCustomers, label: "Happy hosts" },
              { value: stats.totalBookings, label: "Bookings served" },
              { value: stats.completedEvents, label: "Events completed" },
            ].map((s) => (
              <div key={s.label}>
                <dt className="order-2 mt-1 block text-xs font-bold uppercase tracking-[0.14em] opacity-70">{s.label}</dt>
                <dd className="font-display text-4xl text-primary">{s.value.toLocaleString("en-IN")}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* ---------- Featured packages ---------- */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <Reveal>
          <SectionHeading
            eyebrow="From our kitchens"
            title="Featured packages hosts keep rebooking"
            note="the ones aunties ask about"
          />
        </Reveal>
        <div className="mt-10">
          {featured === null ? (
            <EmptyState
              title="The kitchen line is busy"
              message="We couldn’t load featured packages just now. The full menu board is one tap away."
              href="/packages"
              cta="Browse All Packages"
            />
          ) : featuredPackages.length === 0 ? (
            <EmptyState
              title="No featured packages yet"
              message="Our chefs are still plating the specials. Meanwhile, every package is on the main menu."
              href="/packages"
              cta="Browse All Packages"
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredPackages.map((pkg, i) => (
                <Reveal key={pkg._id} delay={(i % 3) * 0.08} className="h-full">
                  <PackageCard pkg={pkg} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
        <div className="mt-10 text-center">
          <Link href="/packages" className="btn btn-secondary btn-lg">
            See Every Package <FiArrowRight />
          </Link>
        </div>
      </section>

      {/* ---------- How it works: chalkboard ---------- */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-20">
        <Reveal>
          <div className="chalkboard rounded-[1.6rem] px-6 py-12 sm:px-10 lg:px-14">
            <div className="text-center">
              <p className="chalk-yellow text-xs font-bold uppercase tracking-[0.24em]">Written fresh every morning</p>
              <h2 className="mt-2">How CaterPro works</h2>
              <p className="font-hand chalk-yellow mt-1 text-3xl">four steps, zero tension</p>
            </div>
            <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step, i) => (
                <li key={step.title} className="relative">
                  <span className="font-hand chalk-yellow text-5xl leading-none">{i + 1}.</span>
                  <h3 className="mt-2">{step.title}</h3>
                  <p className="chalk mt-2 text-sm leading-relaxed">{step.text}</p>
                  <p className="font-hand chalk-yellow mt-2 text-2xl">— {step.note}</p>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </section>

      {/* ---------- Popular categories: printed menu ---------- */}
      <section className="border-y border-base-300 bg-base-200/60">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <Reveal>
            <SectionHeading
              eyebrow="The menu board"
              title="Popular categories"
              note="pick your occasion"
            />
          </Reveal>
          <div className="mx-auto mt-10 grid max-w-5xl gap-x-12 gap-y-2 md:grid-cols-2">
            {shownCategories.map((cat, i) => (
              <Reveal key={cat._id} delay={(i % 2) * 0.06}>
                <Link
                  href={`/packages?category=${encodeURIComponent(cat.name)}`}
                  className="group block rounded-xl px-4 py-4 transition-colors hover:bg-white/70"
                >
                  <span className="flex items-end gap-2">
                    <span className="font-display text-2xl group-hover:text-primary">{cat.name}</span>
                    <span className="dotted-leader" aria-hidden="true" />
                    <span className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-secondary">
                      View <FiArrowRight className="transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed opacity-75">{cat.description}</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Why CaterPro ---------- */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <Reveal>
          <SectionHeading
            eyebrow="Why hosts trust us"
            title="Why choose CaterPro?"
            note="because hosting is hard enough"
          />
        </Reveal>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.07} className="h-full">
              <article className="card-paper h-full rounded-2xl p-6" style={{ borderStyle: "dashed" }}>
                <span className="grid size-12 place-items-center rounded-full bg-accent/25 text-primary">
                  <item.icon className="text-2xl" />
                </span>
                <h3 className="mt-4">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed opacity-80">{item.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- Testimonials: sticky notes ---------- */}
      <section className="border-y border-base-300 bg-base-200/60">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <Reveal>
            <SectionHeading
              eyebrow="Pinned on our fridge"
              title="What hosts say after dessert"
              note="real notes, real full stomachs"
            />
          </Reveal>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {shownReviews.map((review, i) => (
              <Reveal key={review._id ?? i} delay={(i % 3) * 0.08} className="h-full">
                <figure
                  className="sticky-note flex h-full flex-col rounded-md p-6 pt-8"
                  style={{ transform: `rotate(${[-1.6, 1.2, -0.8, 1.6, -1.2, 0.9][i % 6]}deg)` }}
                >
                  <span className="flex gap-0.5 text-accent" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, s) => (
                      <FiStar key={s} className={s < Math.round(review.rating) ? "fill-current" : "opacity-35"} />
                    ))}
                  </span>
                  <blockquote className="font-hand mt-3 flex-1 text-[1.55rem] leading-snug text-neutral">
                    “{review.comment}”
                  </blockquote>
                  <figcaption className="mt-4 text-sm font-bold">
                    — {review.customerName || review.name || "A happy host"}
                    {review.packageName && (
                      <span className="block text-xs font-semibold opacity-70">{review.packageName}</span>
                    )}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Partner CTA ---------- */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <Reveal>
          <div className="card-paper grid items-center gap-8 overflow-hidden rounded-3xl p-8 sm:p-10 lg:grid-cols-[1.2fr_0.8fr] lg:p-12">
            <div>
              <p className="stamp text-primary">For kitchens & caterers</p>
              <h2 className="mt-5">Your cooking deserves a bigger table</h2>
              <p className="mt-3 max-w-xl leading-relaxed opacity-85">
                Join CaterPro as a catering partner: publish packages with your
                full menu, accept bookings, track every event, and get paid
                after completion — with revenue charts that actually make sense.
              </p>
              <p className="font-hand mt-3 text-3xl text-primary">
                register first, our admin approves partners personally
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/register" prefetch={false} className="btn btn-primary btn-lg">
                  Become a Catering Partner <FiArrowRight />
                </Link>
                <Link href="/contact" className="btn btn-ghost btn-lg">Talk to us first</Link>
              </div>
            </div>
            <figure className="polaroid mx-auto w-full max-w-sm rotate-[2deg]">
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                  src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?q=80&w=900&auto=format&fit=crop"
                  alt="A cook preparing food in a busy kitchen"
                  fill
                  sizes="(min-width:1024px) 24rem, 90vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="polaroid-caption">your kitchen, our guests</figcaption>
            </figure>
            <p className="inline-flex items-center gap-2 text-sm font-semibold lg:col-span-2">
              <FiUsers className="text-secondary" />
              New accounts start as customers — catering partners are approved by our admin.
            </p>
          </div>
        </Reveal>
      </section>
    </>
  );
}
