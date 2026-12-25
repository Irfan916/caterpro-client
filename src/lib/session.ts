import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, type SessionUser } from "@/lib/auth";
import type { Role } from "@/types";

export async function getSession() {
  // Retries with backoff: a transient Mongo hiccup (Atlas primary
  // election) must not bounce a logged-in user to the login page.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const session = await auth.api.getSession({ headers: await headers() });
      if (session || attempt === 2) return session;
    } catch (error) {
      if (attempt === 2) {
        console.error("getSession failed:", error);
        return null;
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)));
  }
  return null;
}

export function userRole(user: { role?: string | null } | null | undefined): Role {
  const role = user?.role;
  return role === "manager" || role === "admin" ? role : "customer";
}

export async function requireUser(callbackUrl: string): Promise<SessionUser> {
  const session = await getSession();
  if (!session) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
  return session.user as SessionUser;
}

/** Role-guarded page: wrong role lands on /unauthorized, guests on /login. */
export async function requireRole(role: Role, callbackUrl: string): Promise<SessionUser> {
  const user = await requireUser(callbackUrl);
  if (userRole(user) !== role) redirect("/unauthorized");
  return user;
}
