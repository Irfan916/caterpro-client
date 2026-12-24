"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import { toast } from "react-toastify";
import {
  adminUpdatePackageAction, createPackageAction, updatePackageAction,
} from "@/app/actions";
import ImageField from "@/components/dashboard/ImageField";
import { FOOD_CATEGORIES, type CateringPackage, type MenuItem } from "@/types";

const emptyItem = (): MenuItem => ({ name: "", description: "", foodCategory: "Main Course", image: "" });

export default function PackageForm({
  initial, categories, mode = "manager",
}: {
  initial?: CateringPackage;
  categories: string[];
  mode?: "manager" | "admin";
}) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [category, setCategory] = useState(initial?.category ?? categories[0] ?? "Wedding");
  const [image, setImage] = useState(initial?.image ?? "");
  const [pricePerPerson, setPricePerPerson] = useState(initial?.pricePerPerson ?? 650);
  const [minGuests, setMinGuests] = useState(initial?.minGuests ?? 50);
  const [additionalInfo, setAdditionalInfo] = useState(initial?.additionalInfo ?? "");
  const [isVisible, setIsVisible] = useState(initial?.isVisible ?? true);
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(
    initial?.menuItems?.length ? initial.menuItems.map((m) => ({ ...m, image: m.image ?? "" })) : [emptyItem()],
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const updateItem = (index: number, patch: Partial<MenuItem>) =>
    setMenuItems((items) => items.map((item, i) => (i === index ? { ...item, ...patch } : item)));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (name.trim().length < 3) next.name = "Package name must be at least 3 characters.";
    if (description.trim().length < 10) next.description = "Describe the package in at least 10 characters.";
    if (!category) next.category = "Choose a category.";
    try {
      const url = new URL(image);
      if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error();
    } catch {
      next.image = "Image must be a valid URL (or upload one).";
    }
    if (!Number.isFinite(pricePerPerson) || pricePerPerson <= 0)
      next.pricePerPerson = "Price per person must be a positive number.";
    if (!Number.isInteger(minGuests) || minGuests <= 0)
      next.minGuests = "Minimum guests must be a positive whole number.";
    const cleanItems = menuItems
      .map((m) => ({
        name: m.name.trim(),
        description: m.description.trim(),
        foodCategory: m.foodCategory,
        ...(m.image?.trim() ? { image: m.image.trim() } : {}),
      }))
      .filter((m) => m.name);
    if (cleanItems.length === 0) next.menuItems = "Add at least one menu item — guests read the menu first!";
    setErrors(next);
    if (Object.keys(next).length) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    const payload = {
      name: name.trim(),
      description: description.trim(),
      category,
      image: image.trim(),
      pricePerPerson,
      minGuests,
      menuItems: cleanItems,
      additionalInfo: additionalInfo.trim() || undefined,
      isVisible,
      featured,
    };
    setLoading(true);
    const result = initial
      ? mode === "admin"
        ? await adminUpdatePackageAction(initial._id, payload)
        : await updatePackageAction(initial._id, payload)
      : await createPackageAction(payload);
    setLoading(false);
    if (result.ok) {
      toast.success(result.message);
      router.push(mode === "admin" ? "/dashboard/admin/packages" : "/dashboard/manager/packages");
      router.refresh();
    } else {
      toast.error(result.message);
    }
  }

  const err = (k: string) => errors[k] && <p className="mt-1.5 text-sm text-error">{errors[k]}</p>;

  return (
    <form onSubmit={handleSubmit} noValidate className="card-paper rounded-3xl p-6 sm:p-8">
      <div className="grid gap-1 sm:grid-cols-2 sm:gap-x-5">
        <div>
          <label className="label" htmlFor="pkg-name"><span className="label-text font-semibold">Package name</span></label>
          <input id="pkg-name" value={name} onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Royal Kacchi Wedding Feast"
            className={`input input-bordered w-full ${errors.name ? "input-error" : ""}`} />
          {err("name")}
        </div>
        <div>
          <label className="label" htmlFor="pkg-category"><span className="label-text font-semibold">Category</span></label>
          <select id="pkg-category" value={category} onChange={(e) => setCategory(e.target.value)}
            className="select select-bordered w-full">
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            {category && !categories.includes(category) && <option value={category}>{category}</option>}
          </select>
          {err("category")}
        </div>
      </div>

      <div>
        <label className="label" htmlFor="pkg-description"><span className="label-text font-semibold">Description</span></label>
        <textarea id="pkg-description" value={description} onChange={(e) => setDescription(e.target.value)}
          rows={3} placeholder="What makes this package special? Sell the smell of it…"
          className={`textarea textarea-bordered w-full ${errors.description ? "textarea-error" : ""}`} />
        {err("description")}
      </div>

      <ImageField label="Package photo" id="pkg-image" value={image} onChange={setImage} />
      {err("image")}

      <div className="grid gap-1 sm:grid-cols-2 sm:gap-x-5">
        <div>
          <label className="label" htmlFor="pkg-price">
            <span className="label-text font-semibold">Fixed price per person (৳)</span>
          </label>
          <input id="pkg-price" type="number" min={1} value={pricePerPerson}
            onChange={(e) => setPricePerPerson(Number(e.target.value))}
            className={`input input-bordered w-full ${errors.pricePerPerson ? "input-error" : ""}`} />
          {err("pricePerPerson")}
        </div>
        <div>
          <label className="label" htmlFor="pkg-min">
            <span className="label-text font-semibold">Minimum guests</span>
          </label>
          <input id="pkg-min" type="number" min={1} step={1} value={minGuests}
            onChange={(e) => setMinGuests(Number(e.target.value))}
            className={`input input-bordered w-full ${errors.minGuests ? "input-error" : ""}`} />
          {err("minGuests")}
        </div>
      </div>

      <div>
        <label className="label" htmlFor="pkg-info">
          <span className="label-text font-semibold">Additional info (optional)</span>
        </label>
        <textarea id="pkg-info" value={additionalInfo} onChange={(e) => setAdditionalInfo(e.target.value)}
          rows={2} placeholder="Serving staff included, Dhaka-wide delivery, tasting available…"
          className="textarea textarea-bordered w-full" />
      </div>

      <div className="mt-4 flex flex-wrap gap-6">
        <label className="inline-flex cursor-pointer items-center gap-2.5 font-semibold">
          <input type="checkbox" className="toggle toggle-secondary" checked={isVisible}
            onChange={(e) => setIsVisible(e.target.checked)} />
          Visible to customers
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2.5 font-semibold">
          <input type="checkbox" className="toggle toggle-accent" checked={featured}
            onChange={(e) => setFeatured(e.target.checked)} />
          Featured (chef’s pick)
        </label>
      </div>

      {/* Embedded menu-item editor */}
      <fieldset className="mt-8">
        <legend className="font-display text-2xl">The menu</legend>
        <p className="font-hand text-2xl leading-tight text-primary">
          every dish guests will read about — make it mouth-watering
        </p>
        {err("menuItems")}
        <div className="mt-4 space-y-4">
          {menuItems.map((item, i) => (
            <div key={i} className="rounded-2xl border border-dashed border-base-300 bg-white/60 p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-secondary">
                  Dish {i + 1}
                </p>
                <button
                  type="button"
                  onClick={() => setMenuItems((items) => items.filter((_, x) => x !== i))}
                  disabled={menuItems.length === 1}
                  className="btn btn-ghost btn-sm text-error disabled:opacity-40"
                  aria-label={`Remove dish ${i + 1}`}
                >
                  <FiTrash2 /> Remove
                </button>
              </div>
              <div className="grid gap-1 sm:grid-cols-2 sm:gap-x-4">
                <div>
                  <label className="label" htmlFor={`item-name-${i}`}><span className="label-text font-semibold">Dish name</span></label>
                  <input id={`item-name-${i}`} value={item.name}
                    onChange={(e) => updateItem(i, { name: e.target.value })}
                    placeholder="e.g. Mutton Kacchi Biryani"
                    className="input input-bordered w-full" />
                </div>
                <div>
                  <label className="label" htmlFor={`item-cat-${i}`}><span className="label-text font-semibold">Food category</span></label>
                  <select id={`item-cat-${i}`} value={item.foodCategory}
                    onChange={(e) => updateItem(i, { foodCategory: e.target.value })}
                    className="select select-bordered w-full">
                    {FOOD_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    {!FOOD_CATEGORIES.includes(item.foodCategory as typeof FOOD_CATEGORIES[number]) && (
                      <option value={item.foodCategory}>{item.foodCategory}</option>
                    )}
                  </select>
                </div>
              </div>
              <div>
                <label className="label" htmlFor={`item-desc-${i}`}><span className="label-text font-semibold">Description</span></label>
                <input id={`item-desc-${i}`} value={item.description}
                  onChange={(e) => updateItem(i, { description: e.target.value })}
                  placeholder="Slow-cooked, saffron rice, a whole potato soaking up the gravy…"
                  className="input input-bordered w-full" />
              </div>
              <ImageField
                label="Dish photo (optional)" id={`item-image-${i}`}
                value={item.image ?? ""} onChange={(v) => updateItem(i, { image: v })}
              />
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setMenuItems((items) => [...items, emptyItem()])}
          className="btn btn-outline mt-4 bg-white/60"
        >
          <FiPlus /> Add Another Dish
        </button>
      </fieldset>

      <div className="dashed-rule mt-8" aria-hidden="true" />
      <button type="submit" className="btn btn-primary btn-lg mt-6 w-full sm:w-auto" disabled={loading}>
        {loading && <span className="loading loading-spinner loading-sm" />}
        {initial ? "Save Package Changes" : "Publish Package"}
      </button>
    </form>
  );
}
