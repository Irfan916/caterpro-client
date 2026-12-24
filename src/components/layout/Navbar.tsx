"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { FiLogOut, FiMenu, FiX } from "react-icons/fi";
import { GiCookingPot } from "react-icons/gi";
import { toast } from "react-toastify";
import { signOut, useSession } from "@/lib/auth-client";
import { initials } from "@/lib/format";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/packages", label: "Packages" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const user = session?.user;
  const role = (user as { role?: string } | undefined)?.role ?? "customer";

  async function handleLogout() {
    await signOut();
    toast.success("Logged out. Come back hungry!");
    // Full-page navigation so no stale session state lingers.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full-page nav avoids stale session state
    window.location.href = "/";
  }

  const linkClass = (href: string) =>
    `rounded-full px-3.5 py-2 text-sm font-semibold transition-colors ${
      pathname === href ? "bg-primary text-primary-content" : "hover:bg-base-200"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-base-300 bg-base-100/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5" aria-label="CaterPro home">
          <span className="grid size-10 place-items-center rounded-full bg-primary text-primary-content shadow-[2px_2px_0_oklch(24%_0.02_40/0.85)]">
            <GiCookingPot className="text-xl" />
          </span>
          <span className="leading-none">
            <span className="font-display block text-2xl">CaterPro</span>
            <span className="font-hand block text-base leading-none text-primary">since 2012, with love</span>
          </span>
        </Link>

        <nav className="mx-auto hidden items-center gap-1 md:flex" aria-label="Main">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass(l.href)}>{l.label}</Link>
          ))}
          {user && (
            <Link href="/dashboard" prefetch={false} className={linkClass("/dashboard")}>
              Dashboard
            </Link>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          {isPending ? (
            <span className="skeleton h-9 w-24 rounded-full" aria-label="Checking session" />
          ) : user ? (
            <>
              <Link
                href="/dashboard"
                prefetch={false}
                className="hidden items-center gap-2.5 rounded-full border border-base-300 bg-white/60 py-1 pl-1 pr-3 sm:flex"
                title={`${user.name} (${role})`}
              >
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} alt="" className="size-8 rounded-full object-cover" />
                ) : (
                  <span className="grid size-8 place-items-center rounded-full bg-accent text-xs font-bold text-accent-content">
                    {initials(user.name)}
                  </span>
                )}
                <span className="max-w-28 truncate text-sm font-semibold">{user.name}</span>
                <span className="badge badge-secondary badge-sm capitalize">{role}</span>
              </Link>
              <button type="button" onClick={handleLogout} className="btn btn-ghost btn-sm gap-1.5">
                <FiLogOut /> <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link href="/login" prefetch={false} className="btn btn-ghost btn-sm">Login</Link>
              <Link href="/register" prefetch={false} className="btn btn-primary btn-sm">Register</Link>
            </>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-circle btn-sm md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <FiX className="text-xl" /> : <FiMenu className="text-xl" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-base-300 px-4 py-3 md:hidden" aria-label="Mobile">
          <div className="flex flex-col gap-1">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className={linkClass(l.href)}>
                {l.label}
              </Link>
            ))}
            {user && (
              <Link href="/dashboard" prefetch={false} onClick={() => setOpen(false)} className={linkClass("/dashboard")}>
                Dashboard ({role})
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
