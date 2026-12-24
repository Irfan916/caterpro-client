import type { IconType } from "react-icons";

export default function StatCard({
  label, value, icon: Icon, hint,
}: {
  label: string;
  value: string;
  icon: IconType;
  hint?: string;
}) {
  return (
    <article className="card-paper rounded-2xl p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-bold uppercase tracking-[0.14em] opacity-70">{label}</p>
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent/25 text-primary">
          <Icon className="text-lg" />
        </span>
      </div>
      <p className="font-display mt-2 text-4xl text-primary">{value}</p>
      {hint && <p className="mt-1 text-xs opacity-70">{hint}</p>}
    </article>
  );
}

export function DashboardHeader({
  role, name, subtitle,
}: {
  role: string;
  name: string;
  subtitle: string;
}) {
  const first = name.split(/\s+/)[0] || name;
  return (
    <header>
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-secondary">
        {role} dashboard
      </p>
      <h1 className="mt-1.5 !text-4xl">Assalamu alaikum, {first}</h1>
      <p className="font-hand mt-1 text-3xl leading-none text-primary">{subtitle}</p>
    </header>
  );
}
