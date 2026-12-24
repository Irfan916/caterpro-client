import { CardSkeletonGrid } from "@/components/ui/bits";

export default function PackagesLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8" aria-label="Loading packages">
      <div className="skeleton h-5 w-44" />
      <div className="skeleton mt-3 h-12 w-80 max-w-full" />
      <p className="font-hand mt-3 text-3xl text-primary">reading the menu board…</p>
      <div className="skeleton mt-8 h-28 w-full rounded-2xl" />
      <div className="mt-8"><CardSkeletonGrid count={9} /></div>
    </div>
  );
}
