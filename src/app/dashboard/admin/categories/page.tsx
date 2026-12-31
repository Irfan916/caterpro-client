import type { Metadata } from "next";
import LoadError from "@/components/dashboard/LoadError";
import Image from "next/image";
import { DeleteCategoryButton } from "@/components/dashboard/ActionButtons";
import CategoryForm from "@/components/dashboard/CategoryForm";
import { EmptyState } from "@/components/ui/bits";
import { getCategories } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Manage Categories" };
export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  await requireRole("admin", "/dashboard/admin/categories");
  const categories = await getCategories().catch(() => null);
  if (!categories) return <LoadError retryHref="/dashboard/admin/categories" />;


  return (
    <>
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-secondary">Admin dashboard</p>
        <h1 className="mt-1.5 !text-4xl">Categories</h1>
        <p className="font-hand mt-1 text-3xl leading-none text-primary">the headings on the menu board</p>
      </header>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <CategoryForm />
        <div>
          {categories.length === 0 ? (
            <EmptyState
              title="No categories yet"
              message="Add the first heading — Wedding, Corporate, Birthday — and packages can be filed under it."
            />
          ) : (
            <ul className="space-y-4">
              {categories.map((cat) => (
                <li key={cat._id} className="card-paper rounded-2xl p-5">
                  <div className="flex flex-wrap items-start gap-4">
                    {cat.image && (
                      <span className="relative size-16 shrink-0 overflow-hidden rounded-xl border border-base-300">
                        <Image src={cat.image} alt="" fill sizes="4rem" className="object-cover" />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-end gap-2">
                        <h3>{cat.name}</h3>
                        <span className="dotted-leader" aria-hidden="true" />
                        <span className="shrink-0 text-xs opacity-60">{formatDate(cat.createdAt)}</span>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed opacity-80">{cat.description}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-start gap-2">
                    <CategoryForm initial={cat} />
                    <DeleteCategoryButton id={cat._id} name={cat.name} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
