import type { Metadata } from "next";
import Link from "next/link";
import { FiHome, FiLock } from "react-icons/fi";

export const metadata: Metadata = { title: "Unauthorized" };

export default function UnauthorizedPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-24 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-primary/10 text-primary">
        <FiLock className="text-3xl" />
      </span>
      <p className="stamp mt-6 text-primary">Kitchen staff only</p>
      <h1 className="mt-5 !text-4xl">This corner isn’t for your role</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed opacity-80">
        You’re signed in, but this page belongs to a different role. Head to
        your own dashboard — everything meant for you is waiting there.
      </p>
      <p className="font-hand mt-3 text-3xl text-primary">no hard feelings, chef’s rules!</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/dashboard" prefetch={false} className="btn btn-primary">My Dashboard</Link>
        <Link href="/" className="btn btn-outline bg-white/60"><FiHome /> Home</Link>
      </div>
    </div>
  );
}
