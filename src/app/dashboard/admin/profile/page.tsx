import type { Metadata } from "next";
import ProfileForm from "@/components/dashboard/ProfileForm";
import { getProfile } from "@/lib/api";
import { requireRole } from "@/lib/session";
import type { AppUser } from "@/types";

export const metadata: Metadata = { title: "Admin Profile" };
export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  const user = await requireRole("admin", "/dashboard/admin/profile");
  const profile: AppUser = await getProfile().catch(() => ({
    name: user.name,
    email: user.email,
    image: user.image,
    role: "admin",
    phone: user.phone,
    address: user.address,
  }));

  return (
    <>
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-secondary">Admin dashboard</p>
        <h1 className="mt-1.5 !text-4xl">My profile</h1>
        <p className="font-hand mt-1 text-3xl leading-none text-primary">the person keeping the house in order</p>
      </header>
      <div className="mt-8 max-w-3xl">
        <ProfileForm profile={profile} />
      </div>
    </>
  );
}
