import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, type SessionUser } from "@/lib/auth";
import { env } from "@/lib/env";
import type { Role } from "@/types";

type SessionResult = Awaited<ReturnType<typeof auth.api.getSession>>;

/**
 * Fallback: ask the auth API route for the session. Page functions and
 * the API route run in separate serverless instances; when an Atlas
 * primary election strands a warm page function on a dead Mongo
 * topology (MongoTopologyClosedError), the API instance is usually
 * healthy, so this keeps logged-in users on their dashboard instead
 * of bouncing them to /login.
 */
async function fetchSessionViaApi(cookie: string): Promise<SessionResult> {
  try {
    const response = await fetch(`${env.betterAuthUrl}/api/auth/get-session`, {
      headers: { cookie },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;
    const data = (await response.json()) as SessionResult;
    return data?.session && data?.user ? data : null;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionResult> {
  const requestHeaders = await headers();
  const cookie = requestHeaders.get("cookie") ?? "";
  const hasSessionCookie = cookie.includes("better-auth.session_token");

  // Retries with backoff: a transient Mongo hiccup (Atlas primary
  // election) must not bounce a logged-in user to the login page.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const session = await auth.api.getSession({ headers: requestHeaders });
      if (session) return session;
      if (!hasSessionCookie) return null;
      break;
    } catch (error) {
      if (attempt === 2) {
        console.error("getSession failed:", error);
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)));
  }

  // Direct DB session lookup failed but the browser holds a session
  // cookie — verify it through the auth API route instead.
  if (hasSessionCookie) return fetchSessionViaApi(cookie);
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
