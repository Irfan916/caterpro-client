"use client";

import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { toast } from "react-toastify";
import { signIn } from "@/lib/auth-client";

export default function GoogleButton({ callbackUrl = "/dashboard" }: { callbackUrl?: string }) {
  const [loading, setLoading] = useState(false);
  // Only shown when Google OAuth is configured on the server.
  if (process.env.NEXT_PUBLIC_GOOGLE_ENABLED !== "true") return null;

  async function handleGoogle() {
    setLoading(true);
    const { error } = await signIn.social({ provider: "google", callbackURL: callbackUrl });
    if (error) {
      toast.error(error.message || "Google sign-in failed. Please try again.");
      setLoading(false);
    }
  }

  return (
    <>
      <div className="divider text-xs uppercase tracking-wider opacity-70">or continue with</div>
      <button type="button" className="btn btn-outline w-full bg-white/60" onClick={handleGoogle} disabled={loading}>
        {loading ? <span className="loading loading-spinner loading-sm" /> : <FcGoogle className="text-xl" />}
        Continue with Google
      </button>
    </>
  );
}
