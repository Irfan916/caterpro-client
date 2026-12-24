import "server-only";

const required = (name: string): string => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
};

export const env = {
  get apiUrl() {
    // API_URL (server-only) wins so the origin can change without a rebuild;
    // NEXT_PUBLIC_API_URL is inlined at build time by Next.js.
    return (process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");
  },
  get mongodbUri() {
    return required("MONGODB_URI");
  },
  get betterAuthSecret() {
    return required("BETTER_AUTH_SECRET");
  },
  get betterAuthUrl() {
    return (process.env.BETTER_AUTH_URL || "http://localhost:3000").replace(/\/$/, "");
  },
  get googleClientId() {
    return process.env.GOOGLE_CLIENT_ID || "";
  },
  get googleClientSecret() {
    return process.env.GOOGLE_CLIENT_SECRET || "";
  },
};
