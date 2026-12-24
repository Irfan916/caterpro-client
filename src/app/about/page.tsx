import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FiArrowRight, FiCheckCircle } from "react-icons/fi";
import Reveal from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/bits";
import { getStats } from "@/lib/api";

export const metadata: Metadata = { title: "About Us" };
export const dynamic = "force-dynamic";

const VALUES = [
  {
    title: "Honest plates, honest prices",
    text: "Fixed price per person, printed in the open. If a menu costs ৳650 a head, it costs ৳650 a head — for the first guest and the three-hundredth.",
  },
  {
    title: "Trust before money",
    text: "You pay after your event, not before. We would rather earn the payment with a good meal than collect it with a deadline.",
  },
  {
    title: "Local kitchens first",
    text: "The best kacchi in the city rarely comes from the biggest company. We partner with family kitchens and neighbourhood caterers, and put their names on the door.",
  },
];

export default async function AboutPage() {
  const stats = await getStats().catch(() => null);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <Reveal>
          <p className="stamp text-secondary">Since 2012</p>
          <h1 className="mt-5">It started with one holud, and a very full house</h1>
          <p className="mt-5 leading-relaxed opacity-85">
            CaterPro began in 2012 when our founder’s family catered a
            neighbour’s holud from a home kitchen in Dhanmondi — 120 guests,
            one borrowed chula, and a borhani recipe that still hasn’t been
            written down anywhere.
          </p>
          <p className="mt-4 leading-relaxed opacity-85">
            Word travelled the way it does in Dhaka: through aunties. Today
            CaterPro connects hosts with trusted partner kitchens across the
            city, but the rules haven’t changed — real menus, fixed prices,
            and payment only after everyone has eaten.
          </p>
          <p className="font-hand mt-4 text-3xl text-primary">
            we still taste everything ourselves
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/packages" className="btn btn-primary btn-lg">
              Explore Packages <FiArrowRight />
            </Link>
            <Link href="/contact" className="btn btn-outline btn-lg bg-white/60">Say hello</Link>
          </div>
        </Reveal>
        <Reveal delay={0.12} className="relative mx-auto w-full max-w-lg pb-8">
          <figure className="polaroid rotate-[-2deg]">
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image
                src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=1000&auto=format&fit=crop"
                alt="A warmly lit dining room ready for guests"
                fill sizes="(min-width:1024px) 32rem, 100vw" className="object-cover"
              />
            </div>
            <figcaption className="polaroid-caption">the dining room, before the guests</figcaption>
          </figure>
          <figure className="polaroid ml-auto -mt-10 w-3/5 rotate-[2.5deg]">
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image
                src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=900&auto=format&fit=crop"
                alt="Kebabs grilling over open flame"
                fill sizes="(min-width:1024px) 20rem, 60vw" className="object-cover"
              />
            </div>
            <figcaption className="polaroid-caption">kebab o’clock</figcaption>
          </figure>
        </Reveal>
      </div>

      {stats && (
        <section aria-label="CaterPro in numbers" className="mt-16 grid grid-cols-2 gap-6 rounded-3xl border border-base-300 bg-base-200/70 px-6 py-9 text-center lg:grid-cols-4">
          {[
            { value: stats.completedEvents, label: "Events completed" },
            { value: stats.totalManagers, label: "Partner kitchens" },
            { value: stats.totalPackages, label: "Packages on the board" },
            { value: stats.totalCustomers, label: "Hosts who trusted us" },
          ].map((s) => (
            <div key={s.label}>
              <p className="font-display text-4xl text-primary">{s.value.toLocaleString("en-IN")}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-[0.14em] opacity-70">{s.label}</p>
            </div>
          ))}
        </section>
      )}

      <section className="mt-20">
        <Reveal>
          <SectionHeading
            eyebrow="House rules"
            title="Three things we won’t compromise"
            note="pinned above the stove since day one"
          />
        </Reveal>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {VALUES.map((v, i) => (
            <Reveal key={v.title} delay={i * 0.08} className="h-full">
              <article className="card-paper h-full rounded-2xl p-6" style={{ borderStyle: "dashed" }}>
                <FiCheckCircle className="text-2xl text-secondary" />
                <h3 className="mt-3">{v.title}</h3>
                <p className="mt-2 text-sm leading-relaxed opacity-80">{v.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <Reveal className="mt-20">
        <div className="chalkboard rounded-[1.6rem] px-6 py-12 text-center sm:px-10">
          <h2>Hosting something soon?</h2>
          <p className="chalk mx-auto mt-3 max-w-xl leading-relaxed">
            Tell the CaterPro Assistant your occasion and budget, or browse the
            menu board yourself. Either way — you pay after the event.
          </p>
          <p className="font-hand chalk-yellow mt-3 text-3xl">see you at the table!</p>
          <Link href="/packages" className="btn btn-accent btn-lg mt-6">
            Browse Catering Packages <FiArrowRight />
          </Link>
        </div>
      </Reveal>
    </div>
  );
}
