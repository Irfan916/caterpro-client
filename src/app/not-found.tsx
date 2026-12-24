import Link from "next/link";
import { FiArrowRight, FiHome } from "react-icons/fi";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-24 text-center">
      <p className="font-display text-8xl text-primary">404</p>
      <p className="stamp mt-2 text-secondary">Plate not found</p>
      <h1 className="mt-6 !text-4xl">This dish isn’t on the menu</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed opacity-80">
        The page you’re looking for may have been served already, moved to
        another table, or never existed. The good stuff is still cooking, though.
      </p>
      <p className="font-hand mt-3 text-3xl text-primary">hungry? start here →</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/packages" className="btn btn-primary">Explore Packages <FiArrowRight /></Link>
        <Link href="/" className="btn btn-outline bg-white/60"><FiHome /> Home</Link>
      </div>
    </div>
  );
}
