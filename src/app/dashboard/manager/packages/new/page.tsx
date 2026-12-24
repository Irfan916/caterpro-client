import type { Metadata } from "next";
import PackageForm from "@/components/dashboard/PackageForm";
import { getCategories } from "@/lib/api";
import { requireRole } from "@/lib/session";
import { FALLBACK_CATEGORIES } from "@/types";

export const metadata: Metadata = { title: "Add Package" };
export const dynamic = "force-dynamic";

export default async function NewPackagePage() {
  await requireRole("manager", "/dashboard/manager/packages/new");
  const categories = await getCategories().catch(() => []);
  const names = (categories.length ? categories : FALLBACK_CATEGORIES).map((c) => c.name);

  return (
    <>
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-secondary">Manager dashboard</p>
        <h1 className="mt-1.5 !text-4xl">Add a package</h1>
        <p className="font-hand mt-1 text-3xl leading-none text-primary">write it like you’re describing it to a hungry guest</p>
      </header>
      <div className="mt-8 max-w-4xl">
        <PackageForm categories={names} />
      </div>
    </>
  );
}
