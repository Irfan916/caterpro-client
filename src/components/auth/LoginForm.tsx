"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "react-toastify";
import GoogleButton from "@/components/auth/GoogleButton";
import PasswordField from "@/components/auth/PasswordField";
import { signIn } from "@/lib/auth-client";
import { safeCallbackUrl } from "@/lib/safe-redirect";

export default function LoginForm({ callbackUrl = "/dashboard", googleEnabled = false }: { callbackUrl?: string; googleEnabled?: boolean }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const next: typeof errors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email address.";
    if (!password) next.password = "Password is required.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    const { error } = await signIn.email({ email, password });
    setLoading(false);
    if (error) {
      toast.error(error.message || "Login failed. Check your email and password.");
      return;
    }
    toast.success("Welcome back! The kitchen missed you.");
    // Full-page navigation: avoids serving a stale prefetched login redirect.
    window.location.href = safeCallbackUrl(callbackUrl);
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div>
        <label className="label" htmlFor="email">
          <span className="label-text font-semibold">Email</span>
        </label>
        <input
          id="email" type="email" value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email" placeholder="you@example.com"
          className={`input input-bordered w-full ${errors.email ? "input-error" : ""}`}
        />
        {errors.email && <p className="mt-1.5 text-sm text-error">{errors.email}</p>}
      </div>
      <PasswordField value={password} onChange={setPassword} error={errors.password} />
      <button type="submit" className="btn btn-primary mt-6 w-full" disabled={loading}>
        {loading && <span className="loading loading-spinner loading-sm" />}
        Login
      </button>
      {googleEnabled && <GoogleButton callbackUrl={safeCallbackUrl(callbackUrl)} />}
      <p className="mt-6 text-center text-sm opacity-80">
        New to CaterPro?{" "}
        <Link href="/register" prefetch={false} className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}
