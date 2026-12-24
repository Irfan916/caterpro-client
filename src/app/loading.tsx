import { CardSkeletonGrid } from "@/components/ui/bits";

export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8" aria-label="Loading">
      <div className="skeleton mx-auto h-6 w-40" />
      <div className="skeleton mx-auto mt-4 h-12 w-2/3 max-w-xl" />
      <p className="font-hand mt-4 text-center text-3xl text-primary">setting the table…</p>
      <div className="mt-10">
        <CardSkeletonGrid count={6} />
      </div>
    </div>
  );
}
