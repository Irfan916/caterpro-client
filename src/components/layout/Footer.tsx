"use client";

import Link from "next/link";
import { useState } from "react";
import {
  FaFacebookF, FaInstagram, FaLinkedinIn, FaXTwitter, FaYoutube,
} from "react-icons/fa6";
import { FiMail, FiMapPin, FiPhone, FiSend } from "react-icons/fi";
import { GiCookingPot } from "react-icons/gi";
import { toast } from "react-toastify";

export default function Footer() {
  const [email, setEmail] = useState("");

  function subscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    toast.success("You’re on the list! First taste of new menus, coming your way.");
    setEmail("");
  }

  return (
    <footer className="mt-0 bg-neutral text-neutral-content">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-full bg-accent text-accent-content">
              <GiCookingPot className="text-xl" />
            </span>
            <span className="font-display text-2xl text-neutral-content">CaterPro</span>
          </div>
          <p className="mt-4 text-sm leading-relaxed opacity-80">
            Biye, birthday, or office lunch — we cook, you take the credit.
            Trusted catering partners across Bangladesh, one honest plate at a time.
          </p>
          <p className="font-hand mt-3 text-2xl text-accent">— the CaterPro family</p>
          <div className="mt-5 flex gap-2.5">
            {[
              { icon: FaFacebookF, label: "Facebook" },
              { icon: FaXTwitter, label: "X (Twitter)" },
              { icon: FaInstagram, label: "Instagram" },
              { icon: FaYoutube, label: "YouTube" },
              { icon: FaLinkedinIn, label: "LinkedIn" },
            ].map(({ icon: Icon, label }) => (
              <a
                key={label}
                href="#"
                aria-label={label}
                onClick={(e) => e.preventDefault()}
                className="grid size-9 place-items-center rounded-full border border-white/25 transition-colors hover:bg-accent hover:text-accent-content"
              >
                <Icon className="text-sm" />
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Explore">
          <h3 className="font-display text-lg text-neutral-content">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm opacity-85">
            <li><Link className="hover:text-accent" href="/packages">Catering packages</Link></li>
            <li><Link className="hover:text-accent" href="/packages?category=Wedding">Wedding menus</Link></li>
            <li><Link className="hover:text-accent" href="/packages?category=Corporate">Corporate lunches</Link></li>
            <li><Link className="hover:text-accent" href="/about">Our story</Link></li>
            <li><Link className="hover:text-accent" href="/register">Become a catering partner</Link></li>
          </ul>
        </nav>

        <div>
          <h3 className="font-display text-lg text-neutral-content">Talk to us</h3>
          <ul className="mt-4 space-y-3 text-sm opacity-85">
            <li className="flex gap-2.5"><FiMapPin className="mt-0.5 shrink-0 text-accent" /> House 12, Road 5, Dhanmondi, Dhaka 1205</li>
            <li className="flex gap-2.5"><FiPhone className="mt-0.5 shrink-0 text-accent" /> +880 1700-000000 (9am–9pm, every day)</li>
            <li className="flex gap-2.5"><FiMail className="mt-0.5 shrink-0 text-accent" /> hello@caterpro.demo</li>
          </ul>
          <p className="stamp mt-5 text-accent">Pay after your event</p>
        </div>

        <div>
          <h3 className="font-display text-lg text-neutral-content">The Sunday Menu Letter</h3>
          <p className="mt-4 text-sm opacity-80">
            One short email a week: new packages, seasonal menus, and the odd
            recipe our chefs refuse to keep secret.
          </p>
          <form onSubmit={subscribe} className="mt-4 flex gap-2" noValidate>
            <label className="sr-only" htmlFor="newsletter-email">Email address</label>
            <input
              id="newsletter-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input input-bordered w-full text-base-content"
            />
            <button type="submit" className="btn btn-accent shrink-0" aria-label="Subscribe">
              <FiSend />
            </button>
          </form>
          <p className="mt-2 text-xs opacity-60">No spam. Unsubscribe anytime, no hard feelings.</p>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs opacity-70 sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} CaterPro. Cooked with patience in Dhaka.</p>
          <p className="font-hand text-lg opacity-90">fixed price per person — no bargaining, no surprises</p>
        </div>
      </div>
    </footer>
  );
}
