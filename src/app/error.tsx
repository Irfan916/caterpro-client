"use client";

import Link from "next/link";
import { FiAlertTriangle, FiRefreshCw } from "react-icons/fi";

export default function ErrorPage({
  error, reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-24 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-error/15 text-error">
        <FiAlertTriangle className="text-3xl" />
      </span>
      <h1 className="mt-6 !text-4xl">Something spilled in the kitchen</h1>
      <p className="font-hand mt-2 text-3xl text-primary">sorry about that — not our finest moment</p>
      <p className="mt-3 max-w-md text-sm leading-relaxed opacity-80">
        {error.message || "An unexpected error occurred."} Your bookings and
        payments are safe; please try again.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn btn-primary">
          <FiRefreshCw /> Try Again
        </button>
        <Link href="/" className="btn btn-outline bg-white/60">Back Home</Link>
      </div>
    </div>
  );
}
