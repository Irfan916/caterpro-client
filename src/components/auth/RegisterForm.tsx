"use client";

import Link from "next/link";
import { useState } from "react";
import { FiInfo } from "react-icons/fi";
import { toast } from "react-toastify";
import GoogleButton from "@/components/auth/GoogleButton";
import PasswordField, { validatePassword } from "@/components/auth/PasswordField";
import { signUp } from "@/lib/auth-client";

export default function RegisterForm({ googleEnabled = false }: { googleEnabled?: boolean }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [image, setImage] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = "Name must be at least 2 characters.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email address.";
    if (image) {
      try {
        const url = new URL(image);
        if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error();
      } catch {
        next.image = "Photo URL must start with http:// or https://.";
      }
    }
    const passwordError = validatePassword(password);
    if (passwordError) next.password = passwordError;
    if (confirm !== password) next.confirm = "Passwords do not match.";
    setErrors(next);
    if (Object.keys(next).length) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setLoading(true);
    // No role is sent — the server always creates a customer account.
    const { error } = await signUp.email({
      name: name.trim(),
      email,
      password,
      image: image || undefined,
      ...(phone ? { phone } : {}),
    });
    setLoading(false);
    if (error) {
      toast.error(error.message || "Registration failed. Please try again.");
      return;
    }
    toast.success("Account created. Welcome to the table!");
    // Full-page navigation: avoids serving a stale prefetched login redirect.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full-page nav avoids stale session state
    window.location.href = "/dashboard";
  }

  const field = (
    label: string, id: string, value: string,
    setValue: (v: string) => void,
    props: React.InputHTMLAttributes<HTMLInputElement> = {},
  ) => (
    <div>
      <label className="label" htmlFor={id}>
        <span className="label-text font-semibold">{label}</span>
      </label>
      <input
        id={id} value={value} onChange={(e) => setValue(e.target.value)}
        className={`input input-bordered w-full ${errors[id] ? "input-error" : ""}`}
        {...props}
      />
      {errors[id] && <p className="mt-1.5 text-sm text-error">{errors[id]}</p>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="grid gap-1 sm:grid-cols-2 sm:gap-x-4">
        {field("Full name", "name", name, setName, { autoComplete: "name", placeholder: "Your name" })}
        {field("Email", "email", email, setEmail, { type: "email", autoComplete: "email", placeholder: "you@example.com" })}
        {field("Photo URL (optional)", "image", image, setImage, { placeholder: "https://…" })}
        {field("Phone (optional)", "phone", phone, setPhone, { type: "tel", autoComplete: "tel", placeholder: "+880 1…" })}
      </div>

      <div className="mt-4 flex gap-2.5 rounded-xl border border-dashed border-secondary/50 bg-secondary/10 p-3.5 text-sm">
        <FiInfo className="mt-0.5 shrink-0 text-secondary" />
        <p>
          New accounts start as <strong>customers</strong> — catering partners
          are approved by our admin. Want to cook with us? Register, then
          message us from the contact page.
        </p>
      </div>

      <div className="grid gap-1 sm:grid-cols-2 sm:gap-x-4">
        <PasswordField
          value={password} onChange={setPassword} error={errors.password}
          autoComplete="new-password" placeholder="Upper + lowercase, 6+ chars"
        />
        <PasswordField
          label="Confirm password" name="confirm"
          value={confirm} onChange={setConfirm} error={errors.confirm}
          autoComplete="new-password" placeholder="Repeat your password"
        />
      </div>

      <button type="submit" className="btn btn-primary mt-6 w-full" disabled={loading}>
        {loading && <span className="loading loading-spinner loading-sm" />}
        Create account
      </button>
      {googleEnabled && <GoogleButton />}
      <p className="mt-6 text-center text-sm opacity-80">
        Already have an account?{" "}
        <Link href="/login" prefetch={false} className="font-semibold text-primary hover:underline">
          Login
        </Link>
      </p>
    </form>
  );
}
