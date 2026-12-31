import type { Metadata } from "next";
import LoadError from "@/components/dashboard/LoadError";
import { ManagerActiveToggle } from "@/components/dashboard/ActionButtons";
import { TableShell } from "@/components/dashboard/BookingBits";
import { EmptyState } from "@/components/ui/bits";
import { getAdminManagers } from "@/lib/api";
import { initials } from "@/lib/format";
import { requireRole } from "@/lib/session";

export const metadata: Metadata = { title: "Manage Managers" };
export const dynamic = "force-dynamic";

export default async function AdminManagersPage() {
  await requireRole("admin", "/dashboard/admin/managers");
  const managers = await getAdminManagers().catch(() => null);
  if (!managers) return <LoadError retryHref="/dashboard/admin/managers" />;


  return (
    <>
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-secondary">Admin dashboard</p>
        <h1 className="mt-1.5 !text-4xl">Manage managers</h1>
        <p className="font-hand mt-1 text-3xl leading-none text-primary">partner kitchens — activate or pause them here</p>
      </header>
      <div className="mt-8">
        {managers.length === 0 ? (
          <EmptyState
            title="No managers yet"
            message="Promote a customer to manager from Manage Customers, and they’ll appear here with their kitchen."
            href="/dashboard/admin/customers"
            cta="Manage Customers"
          />
        ) : (
          <TableShell
            caption="All catering managers"
            headers={["Manager", "Business", "Packages", "Bookings", "Status"]}
          >
            {managers.map((m) => {
              const id = m._id || m.id || "";
              return (
                <tr key={id || m.email}>
                  <td>
                    <div className="flex min-w-52 items-center gap-3">
                      {m.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={m.image} alt="" className="size-11 rounded-full object-cover" />
                      ) : (
                        <span className="grid size-11 place-items-center rounded-full bg-accent text-xs font-bold text-accent-content">
                          {initials(m.name)}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-bold">{m.name}</p>
                        <p className="truncate text-xs opacity-70">{m.email}</p>
                        {m.phone && <p className="text-xs opacity-70">{m.phone}</p>}
                      </div>
                    </div>
                  </td>
                  <td>
                    <p className="font-semibold">{m.businessName || "—"}</p>
                    {m.contactNumber && <p className="text-xs opacity-70">{m.contactNumber}</p>}
                  </td>
                  <td>{m.packageCount ?? m.packagesCount ?? "—"}</td>
                  <td>{m.bookingCount ?? m.bookingsCount ?? "—"}</td>
                  <td>
                    <ManagerActiveToggle id={id} isActive={m.isActive !== false} />
                  </td>
                </tr>
              );
            })}
          </TableShell>
        )}
      </div>
      <p className="mt-4 text-sm opacity-75">
        Deactivating a manager immediately blocks their package and booking
        actions on the server — existing bookings and history stay intact.
      </p>
    </>
  );
}
