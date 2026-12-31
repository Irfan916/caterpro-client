"use client";

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields } from "better-auth/client/plugins";
import type { AuthInstance } from "@/lib/auth";

export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<AuthInstance>()],
});

export const { useSession, signIn, signUp, signOut, updateUser } = authClient;
