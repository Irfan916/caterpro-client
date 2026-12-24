"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { FiRotateCcw, FiSearch } from "react-icons/fi";

export default function FilterBar({ categories }: { categories: string[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const [search, setSearch] = useState(params.get("search") ?? "");
  const [category, setCategory] = useState(params.get("category") ?? "");
  const [minPrice, setMinPrice] = useState(params.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(params.get("maxPrice") ?? "");
  const [sort, setSort] = useState(params.get("sort") ?? "newest");

  function apply(e?: React.FormEvent) {
    e?.preventDefault();
    const q = new URLSearchParams();
    if (search.trim()) q.set("search", search.trim());
    if (category) q.set("category", category);
    if (minPrice) q.set("minPrice", minPrice);
    if (maxPrice) q.set("maxPrice", maxPrice);
    if (sort && sort !== "newest") q.set("sort", sort);
    q.set("page", "1");
    router.push(`/packages?${q.toString()}`);
  }

  function clear() {
    setSearch(""); setCategory(""); setMinPrice(""); setMaxPrice(""); setSort("newest");
    router.push("/packages");
  }

  const hasFilters = Boolean(
    params.get("search") || params.get("category") ||
    params.get("minPrice") || params.get("maxPrice") || params.get("sort"),
  );

  return (
    <form
      onSubmit={apply}
      className="card-paper rounded-2xl p-4 sm:p-5"
      aria-label="Search and filter packages"
    >
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[2fr_1.2fr_1fr_1fr_1.2fr_auto]">
        <label className="input input-bordered flex items-center gap-2">
          <FiSearch className="shrink-0 opacity-60" />
          <input
            type="search" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search kacchi, wedding, tehari…"
            aria-label="Search packages"
            className="w-full bg-transparent outline-none"
          />
        </label>
        <select
          value={category} onChange={(e) => setCategory(e.target.value)}
          aria-label="Category" className="select select-bordered w-full"
        >
          <option value="">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <input
          type="number" min={0} value={minPrice} onChange={(e) => setMinPrice(e.target.value)}
          placeholder="Min ৳ / person" aria-label="Minimum price per person"
          className="input input-bordered w-full"
        />
        <input
          type="number" min={0} value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)}
          placeholder="Max ৳ / person" aria-label="Maximum price per person"
          className="input input-bordered w-full"
        />
        <select
          value={sort} onChange={(e) => setSort(e.target.value)}
          aria-label="Sort packages" className="select select-bordered w-full"
        >
          <option value="newest">Newest first</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
        <div className="flex gap-2">
          <button type="submit" className="btn btn-primary flex-1 xl:flex-none">
            <FiSearch /> Search
          </button>
          {hasFilters && (
            <button type="button" onClick={clear} className="btn btn-ghost" title="Clear all filters">
              <FiRotateCcw /> Clear
            </button>
          )}
        </div>
      </div>
      <p className="font-hand mt-3 text-xl leading-none text-primary">
        tell us the occasion and budget — we’ll find the plate
      </p>
    </form>
  );
}
