import "server-only";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { MongoClient } from "mongodb";
import { env } from "@/lib/env";

// Reuse one Mongo client across hot reloads / serverless invocations.
// Cache it in production too: a fresh client per invocation keeps
// re-running index creation and can strand a warm function on a dead
// topology after an Atlas primary election.
const globalForMongo = globalThis as unknown as { mongoClient?: MongoClient };
const client =
  globalForMongo.mongoClient ??
  new MongoClient(env.mongodbUri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10000,
    heartbeatFrequencyMS: 5000,
  });
globalForMongo.mongoClient = client;

const googleConfigured = Boolean(env.googleClientId && env.googleClientSecret);

export const auth = betterAuth({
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

export type Session = typeof auth.$Infer.Session;
export type SessionUser = Session["user"] & {
  role?: string;
  phone?: string | null;
  address?: string | null;
  isActive?: boolean;
  businessName?: string | null;
};
