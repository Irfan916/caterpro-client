import Sidebar from "@/components/dashboard/Sidebar";
import { requireUser, userRole } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser("/dashboard");
  const role = userRole(user);
  return (
    <div className="flex w-full flex-col lg:flex-row">
      <Sidebar role={role} userName={user.name} userImage={user.image} />
      <div className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        <div className="mx-auto w-full max-w-6xl">{children}</div>
      </div>
    </div>
  );
}
