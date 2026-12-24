import type { Metadata } from "next";
import { FiClock, FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import ContactForm from "@/components/home/ContactForm";
import Reveal from "@/components/ui/Reveal";

export const metadata: Metadata = { title: "Contact" };

const DETAILS = [
  { icon: FiMapPin, title: "Visit the kitchen office", text: "House 12, Road 5, Dhanmondi, Dhaka 1205" },
  { icon: FiPhone, title: "Call or WhatsApp", text: "+880 1700-000000" },
  { icon: FiMail, title: "Write to us", text: "hello@caterpro.demo" },
  { icon: FiClock, title: "We’re awake", text: "Every day, 9am – 9pm (events run later, obviously)" },
];

export default function ContactPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Reveal>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-secondary">Talk to a human</p>
        <h1 className="mt-2">Contact us</h1>
        <p className="mt-3 max-w-2xl leading-relaxed opacity-85">
          Planning a wedding for 400, or just wondering if the borhani is
          included? (It usually is.) Send a message — a real person from the
          CaterPro family replies within one working day.
        </p>
        <p className="font-hand mt-2 text-3xl text-primary">no call centres, promise</p>
      </Reveal>

      <div className="mt-10 grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
        <Reveal className="space-y-4">
          {DETAILS.map((d) => (
            <div key={d.title} className="card-paper flex gap-4 rounded-2xl p-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent/25 text-primary">
                <d.icon className="text-xl" />
              </span>
              <div>
                <h3 className="!text-lg">{d.title}</h3>
                <p className="mt-0.5 text-sm opacity-80">{d.text}</p>
              </div>
            </div>
          ))}
          <p className="stamp text-primary">Pay after your event</p>
          <p className="text-sm leading-relaxed opacity-75">
            Want to become a catering partner? Register an account first, then
            message us here with your kitchen’s name — our admin approves
            partners personally.
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <ContactForm />
        </Reveal>
      </div>
    </div>
  );
}
