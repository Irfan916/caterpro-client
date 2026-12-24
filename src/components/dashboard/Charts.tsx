"use client";

import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart,
  Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import type { MonthlyRevenue, PopularPackage, StatusCount } from "@/types";
import { statusLabel } from "@/lib/format";

const COLORS = ["#6d1a24", "#d99a16", "#3f7a4e", "#b3543f", "#7a5c2e", "#4e6e8e", "#8e4e6e"];

function ChartShell({ title, note, children, empty }: {
  title: string; note?: string; children: React.ReactNode; empty: boolean;
}) {
  return (
    <section className="card-paper rounded-2xl p-5 sm:p-6">
      <h3>{title}</h3>
      {note && <p className="font-hand text-2xl leading-tight text-primary">{note}</p>}
      {empty ? (
        <p className="mt-4 rounded-xl border border-dashed border-base-300 p-8 text-center text-sm opacity-75">
          Nothing to chart yet — completed, paid events will draw this picture.
        </p>
      ) : (
        <div className="mt-4 h-72 w-full" role="img" aria-label={title}>
          {children}
        </div>
      )}
    </section>
  );
}

const money = (v: unknown) => `৳${Number(v).toLocaleString("en-IN")}`;

export function RevenueChart({ data }: { data: MonthlyRevenue[] }) {
  return (
    <ChartShell title="Monthly revenue" note="paid events only, as it should be" empty={!data.length}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.35} />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} tickFormatter={(v: number) => `৳${v / 1000}k`} />
          <Tooltip formatter={(value) => [money(value), "Revenue"]} />
          <Bar dataKey="revenue" name="Revenue" fill="#6d1a24" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartShell>
  );
}

export function RevenueLineChart({ data }: { data: MonthlyRevenue[] }) {
  return (
    <ChartShell title="Revenue trend" note="month by month" empty={!data.length}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.35} />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} tickFormatter={(v: number) => `৳${v / 1000}k`} />
          <Tooltip formatter={(value) => [money(value), "Revenue"]} />
          <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#3f7a4e" strokeWidth={3} dot={{ r: 4, fill: "#d99a16" }} />
        </LineChart>
      </ResponsiveContainer>
    </ChartShell>
  );
}

export function StatusChart({ data }: { data: StatusCount[] }) {
  const chartData = data.map((d) => ({ name: statusLabel(d.status), value: d.count }));
  return (
    <ChartShell title="Bookings by status" note="where every event stands" empty={!chartData.length}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={chartData} dataKey="value" nameKey="name" outerRadius={95} label>
            {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </ChartShell>
  );
}

export function PopularPackagesChart({ data }: { data: PopularPackage[] }) {
  return (
    <ChartShell title="Most-booked packages" note="the crowd favourites" empty={!data.length}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.35} />
          <XAxis type="number" tick={{ fontSize: 12 }} allowDecimals={false} />
          <YAxis type="category" dataKey="packageName" tick={{ fontSize: 11 }} width={130} />
          <Tooltip formatter={(value) => [value, "Bookings"]} />
          <Bar dataKey="bookings" name="Bookings" fill="#d99a16" radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartShell>
  );
}

export function BookingsPerManagerChart({
  data,
}: {
  data: { managerEmail: string; bookings: number; revenue: number }[];
}) {
  const chartData = data.map((d) => ({
    manager: d.managerEmail.split("@")[0],
    bookings: d.bookings,
    revenue: d.revenue,
  }));
  return (
    <ChartShell title="Bookings & revenue per manager" note="who’s feeding the city" empty={!chartData.length}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 8, right: 12, left: 4, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.35} />
          <XAxis dataKey="manager" tick={{ fontSize: 11 }} interval={0} angle={-18} textAnchor="end" height={52} />
          <YAxis yAxisId="left" tick={{ fontSize: 12 }} allowDecimals={false} />
          <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} tickFormatter={(v: number) => `৳${v / 1000}k`} />
          <Tooltip formatter={(value, name) => [name === "Revenue" ? money(value) : value, name]} />
          <Legend />
          <Bar yAxisId="left" dataKey="bookings" name="Bookings" fill="#3f7a4e" radius={[6, 6, 0, 0]} />
          <Bar yAxisId="right" dataKey="revenue" name="Revenue" fill="#6d1a24" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartShell>
  );
}
