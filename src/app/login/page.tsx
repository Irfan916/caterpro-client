import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";
import { safeCallbackUrl } from "@/lib/safe-redirect";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Login" };
export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const { callbackUrl } = await searchParams;
  const safe = safeCallbackUrl(callbackUrl);
  if (await getSession()) redirect(safe);
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Login to book a caterer, track your event, or manage your kitchen."
      note="your table is kept warm"
    >
      <LoginForm callbackUrl={safe} googleEnabled={Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)} />
    </AuthShell>
  );
}
