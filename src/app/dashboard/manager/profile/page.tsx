import type { Metadata } from "next";
import ProfileForm from "@/components/dashboard/ProfileForm";
import { getProfile } from "@/lib/api";
import { requireRole } from "@/lib/session";
import type { AppUser } from "@/types";

export const metadata: Metadata = { title: "Profile & Business" };
export const dynamic = "force-dynamic";

export default async function ManagerProfilePage() {
  const user = await requireRole("manager", "/dashboard/manager/profile");
  const profile: AppUser = await getProfile().catch(() => ({
    name: user.name,
    email: user.email,
    image: user.image,
    role: "manager",
    phone: user.phone,
    address: user.address,
    businessName: user.businessName,
  }));

  return (
    <>
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-secondary">Manager dashboard</p>
        <h1 className="mt-1.5 !text-4xl">Profile & business</h1>
        <p className="font-hand mt-1 text-3xl leading-none text-primary">hosts trust a kitchen with a face and a name</p>
      </header>
      <div className="mt-8 max-w-3xl">
        <ProfileForm profile={profile} showBusiness />
      </div>
    </>
  );
}
