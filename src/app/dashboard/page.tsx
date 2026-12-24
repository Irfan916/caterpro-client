import { redirect } from "next/navigation";
import { requireUser, userRole } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  redirect(`/dashboard/${userRole(user)}`);
}
