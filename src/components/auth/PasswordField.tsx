"use client";

import { useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";

export function validatePassword(password: string): string | undefined {
  if (password.length < 6) return "Password must be at least 6 characters.";
  if (!/[A-Z]/.test(password)) return "Password needs at least one uppercase letter.";
  if (!/[a-z]/.test(password)) return "Password needs at least one lowercase letter.";
  return undefined;
}

export default function PasswordField({
  label = "Password", name = "password", value, onChange, error,
  autoComplete = "current-password", placeholder = "Your password",
}: {
  label?: string;
  name?: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  autoComplete?: string;
  placeholder?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className="label" htmlFor={name}>
        <span className="label-text font-semibold">{label}</span>
      </label>
      <div className="relative">
        <input
          id={name}
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          placeholder={placeholder}
          className={`input input-bordered w-full pr-11 ${error ? "input-error" : ""}`}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 opacity-70 hover:opacity-100"
        >
          {show ? <FiEyeOff /> : <FiEye />}
        </button>
      </div>
      {error && <p className="mt-1.5 text-sm text-error">{error}</p>}
    </div>
  );
}
