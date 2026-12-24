export default function DashboardLoading() {
  return (
    <div aria-label="Loading dashboard">
      <div className="skeleton h-5 w-40" />
      <div className="skeleton mt-3 h-11 w-80 max-w-full" />
      <p className="font-hand mt-3 text-3xl text-primary">opening the kitchen ledger…</p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton h-36 rounded-2xl" />
        ))}
      </div>
      <div className="skeleton mt-6 h-72 rounded-2xl" />
    </div>
  );
}
