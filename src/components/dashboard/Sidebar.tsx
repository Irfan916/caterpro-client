"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  FiBarChart2, FiCalendar, FiCheckSquare, FiCreditCard, FiGrid,
  FiHeart, FiHome, FiLayers, FiList, FiLogOut, FiMenu, FiPackage,
  FiPlusCircle, FiTag, FiUser, FiUsers, FiX,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { signOut } from "@/lib/auth-client";
import { initials } from "@/lib/format";
import type { Role } from "@/types";

const LINKS: Record<Role, { href: string; label: string; icon: typeof FiHome }[]> = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: FiBarChart2 },
    { href: "/dashboard/customer/packages", label: "Explore Packages", icon: FiGrid },
    { href: "/dashboard/customer/bookings", label: "My Bookings", icon: FiCalendar },
    { href: "/dashboard/customer/payments", label: "Payments", icon: FiCreditCard },
    { href: "/dashboard/customer/favorites", label: "Favorites", icon: FiHeart },
    { href: "/dashboard/customer/profile", label: "Profile", icon: FiUser },
  ],
  manager: [
    { href: "/dashboard/manager", label: "Overview & Charts", icon: FiBarChart2 },
    { href: "/dashboard/manager/packages", label: "My Packages", icon: FiPackage },
    { href: "/dashboard/manager/packages/new", label: "Add Package", icon: FiPlusCircle },
    { href: "/dashboard/manager/bookings", label: "Booking Requests", icon: FiList },
    { href: "/dashboard/manager/events", label: "Confirmed Events", icon: FiCheckSquare },
    { href: "/dashboard/manager/payments", label: "Payments & Revenue", icon: FiCreditCard },
    { href: "/dashboard/manager/profile", label: "Profile & Business", icon: FiUser },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview & Charts", icon: FiBarChart2 },
    { href: "/dashboard/admin/managers", label: "Manage Managers", icon: FiUsers },
    { href: "/dashboard/admin/customers", label: "Manage Customers", icon: FiUser },
    { href: "/dashboard/admin/packages", label: "All Packages", icon: FiPackage },
    { href: "/dashboard/admin/categories", label: "Categories", icon: FiTag },
    { href: "/dashboard/admin/bookings", label: "All Bookings", icon: FiLayers },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: FiCreditCard },
    { href: "/dashboard/admin/profile", label: "Profile", icon: FiUser },
  ],
};

const ROLE_NOTE: Record<Role, string> = {
  customer: "your events, your table",
  manager: "the kitchen is yours",
  admin: "keeping the whole house fed",
};

export default function Sidebar({
  role, userName, userImage,
}: {
  role: Role;
  userName: string;
  userImage?: string | null;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const base = `/dashboard/${role}`;

  async function handleLogout() {
    await signOut();
    toast.success("Logged out. Come back hungry!");
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full-page nav avoids stale session state
    window.location.href = "/";
  }

  const nav = (
    <nav className="flex h-full flex-col gap-1 p-4" aria-label="Dashboard">
      <div className="flex items-center gap-3 px-2 pb-4">
        {userImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={userImage} alt="" className="size-11 rounded-full border-2 border-accent object-cover" />
        ) : (
          <span className="grid size-11 place-items-center rounded-full bg-accent text-sm font-bold text-accent-content">
            {initials(userName)}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate font-display text-lg leading-tight text-neutral-content">{userName}</p>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent">{role} dashboard</p>
        </div>
      </div>
      <p className="font-hand px-2 pb-3 text-2xl leading-none text-accent">{ROLE_NOTE[role]}</p>
      {LINKS[role].map((link) => {
        const active =
          link.href === base
            ? pathname === base
            : pathname === link.href ||
              (link.href !== `${base}/packages` && pathname.startsWith(`${link.href}/`)) ||
              (link.href === `${base}/packages` && pathname.startsWith(`${link.href}/`) && !pathname.startsWith(`${base}/packages/new`));
        return (
          <Link
            key={link.href}
            prefetch={false}
            href={link.href}
            onClick={() => setOpen(false)}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 font-semibold transition-colors ${
              active ? "bg-accent text-accent-content" : "hover:bg-white/10"
            }`}
          >
            <link.icon className="shrink-0 text-lg" /> {link.label}
          </Link>
        );
      })}
      <div className="mt-auto space-y-1 border-t border-white/10 pt-4">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 font-semibold transition-colors hover:bg-white/10"
        >
          <FiHome className="text-lg" /> Back to Website
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left font-semibold transition-colors hover:bg-white/10"
        >
          <FiLogOut className="text-lg" /> Logout
        </button>
      </div>
    </nav>
  );

  return (
    <>
      <div className="flex items-center justify-between border-b border-base-300 bg-base-100 px-4 py-3 lg:hidden">
        <span className="font-display text-lg capitalize">{role} Dashboard</span>
        <button
          type="button"
          className="btn btn-ghost btn-circle btn-sm"
          aria-label={open ? "Close dashboard menu" : "Open dashboard menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <FiX className="text-xl" /> : <FiMenu className="text-xl" />}
        </button>
      </div>
      {open && <div className="bg-neutral text-neutral-content lg:hidden">{nav}</div>}
      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-72 shrink-0 overflow-y-auto bg-neutral text-neutral-content lg:block">
        {nav}
      </aside>
    </>
  );
}
