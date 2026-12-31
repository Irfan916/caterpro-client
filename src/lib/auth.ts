import "server-only";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { MongoClient } from "mongodb";
import { env } from "@/lib/env";

// Self-healing auth instance.
//
// Do NOT cache the MongoClient on globalThis in production: if the first
// connect fails (Atlas primary election, cold-start blip), the driver
// closes the topology but keeps referencing the dead one, so every later
// operation on that client throws MongoTopologyClosedError forever.
// Shared globally, one dead client poisons sign-in, session reads and
// JWKS for the whole warm function until a redeploy. (RentForge reverted
// exactly this pattern in c310be3; CaterPro reintroduced it in d25292f.)
//
// Instead: keep a module-scoped instance, drop it when its topology
// closes, and let callers retry once after resetAuth() so a fresh
// client is built inside the same request.
export type AuthInstance = ReturnType<typeof buildAuth>;

let current: { client: MongoClient; auth: AuthInstance } | null = null;

function build() {
  const client = new MongoClient(env.mongodbUri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10000,
  });
  client.on("topologyClosed", () => {
    if (current?.client === client) current = null;
  });
  return { client, auth: buildAuth(client) };
}

export function getAuth(): AuthInstance {
  if (!current) current = build();
  return current.auth;
}

/** Drop the cached instance so the next getAuth() builds a fresh client. */
export function resetAuth() {
  const stale = current;
  current = null;
  stale?.client.close().catch(() => {});
}

/** Errors that mean the cached Mongo topology is dead and must be rebuilt. */
export function isTopologyError(error: unknown): boolean {
  const name = (error as { name?: string } | null)?.name ?? "";
  const message = error instanceof Error ? error.message : String(error ?? "");
  return (
    name === "MongoTopologyClosedError" ||
    name === "MongoNotConnectedError" ||
    name === "MongoServerSelectionError" ||
    /topology is closed|not connected/i.test(message)
  );
}

const googleConfigured = Boolean(env.googleClientId && env.googleClientSecret);

function buildAuth(client: MongoClient) {
  return betterAuth({
  appName: "CaterPro",
  baseURL: env.betterAuthUrl,
  secret: env.betterAuthSecret,
  database: mongodbAdapter(client.db()),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  session: {
    // Signed session cookie cache: page-level session checks can succeed
    // from the cookie during a brief Atlas primary election instead of
    // bouncing a logged-in user back to /login.
    cookieCache: { enabled: true, maxAge: 15 * 60 },
  },
  user: {
    additionalFields: {
      // input: false — a client can never send its own role or active flag.
      role: { type: "string", required: false, defaultValue: "customer", input: false },
      isActive: { type: "boolean", required: false, defaultValue: true, input: false },
      phone: { type: "string", required: false, input: true },
      address: { type: "string", required: false, input: true },
      businessName: { type: "string", required: false, input: true },
      businessDescription: { type: "string", required: false, input: true },
      businessImage: { type: "string", required: false, input: true },
      contactNumber: { type: "string", required: false, input: true },
      businessAddress: { type: "string", required: false, input: true },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Registration ALWAYS creates a customer. Only an admin can
          // promote someone to manager/admin afterwards.
          return { data: { ...user, role: "customer", isActive: true } };
        },
      },
    },
  },
  ...(googleConfigured
    ? {
        socialProviders: {
          google: {
            clientId: env.googleClientId,
            clientSecret: env.googleClientSecret,
          },
        },
      }
    : {}),
  plugins: [
    // Issues the JWTs the Express API verifies through /api/auth/jwks.
    jwt({
      jwt: {
        issuer: env.betterAuthUrl,
        audience: env.betterAuthUrl,
        expirationTime: "1h",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image ?? null,
          role: (user as { role?: string }).role ?? "customer",
        }),
      },
    }),
    nextCookies(),
  ],
  });
}

export type Session = AuthInstance["$Infer"]["Session"];
export type SessionUser = Session["user"] & {
  role?: string;
  phone?: string | null;
  address?: string | null;
  isActive?: boolean;
  businessName?: string | null;
};
