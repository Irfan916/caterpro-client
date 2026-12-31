import type { Metadata } from "next";
import LoadError from "@/components/dashboard/LoadError";
import { FiRotateCcw, FiSearch } from "react-icons/fi";
import { RoleSelect } from "@/components/dashboard/ActionButtons";
import { TableShell } from "@/components/dashboard/BookingBits";
import { EmptyState } from "@/components/ui/bits";
import { getAdminCustomers } from "@/lib/api";
import { formatDate, initials } from "@/lib/format";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Manage Customers" };
export const dynamic = "force-dynamic";

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>;
}) {
  const admin = await requireRole("admin", "/dashboard/admin/customers");
  const { search } = await searchParams;
  const customers = await getAdminCustomers(search).catch(() => null);
  if (!customers) return <LoadError retryHref="/dashboard/admin/customers" />;


  return (
    <>
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-secondary">Admin dashboard</p>
        <h1 className="mt-1.5 !text-4xl">Manage customers</h1>
        <p className="font-hand mt-1 text-3xl leading-none text-primary">
          promote a trusted cook to manager — nobody can self-assign
        </p>
      </header>

      <form method="get" className="card-paper mt-6 flex flex-wrap gap-2 rounded-2xl p-4" role="search">
        <label className="input input-bordered flex min-w-56 flex-1 items-center gap-2">
          <FiSearch className="shrink-0 opacity-60" />
          <input
            type="search" name="search" defaultValue={search ?? ""}
            placeholder="Search by name or email…"
            aria-label="Search customers"
            className="w-full bg-transparent outline-none"
          />
        </label>
        <button type="submit" className="btn btn-primary"><FiSearch /> Search</button>
        {search && (
          <a href="/dashboard/admin/customers" className="btn btn-ghost"><FiRotateCcw /> Clear</a>
        )}
      </form>

      <div className="mt-5">
        {customers.length === 0 ? (
          <EmptyState
            title={search ? "No customers match that search" : "No customers yet"}
            message={search ? "Try a different name or email." : "Registered customers will appear here."}
            href="/dashboard/admin/customers"
            cta="Show Everyone"
          />
        ) : (
          <TableShell
            caption="All customers and role management"
            headers={["User", "Phone", "Joined", "Role"]}
          >
            {customers.map((c) => {
              const id = c._id || c.id || "";
              const isSelf = c.email === admin.email;
              return (
                <tr key={id || c.email}>
                  <td>
                    <div className="flex min-w-52 items-center gap-3">
                      {c.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={c.image} alt="" className="size-11 rounded-full object-cover" />
                      ) : (
                        <span className="grid size-11 place-items-center rounded-full bg-secondary text-xs font-bold text-secondary-content">
                          {initials(c.name)}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-bold">
                          {c.name} {isSelf && <span className="badge badge-ghost badge-sm">you</span>}
                        </p>
                        <p className="truncate text-xs opacity-70">{c.email}</p>
                      </div>
                    </div>
                  </td>
                  <td>{c.phone || "—"}</td>
                  <td>{formatDate(c.createdAt)}</td>
                  <td>
                    <RoleSelect id={id} role={c.role} disabled={isSelf} />
                    {isSelf && <p className="mt-1 text-xs opacity-60">You can’t demote yourself.</p>}
                  </td>
                </tr>
              );
            })}
          </TableShell>
        )}
      </div>
    </>
  );
}
