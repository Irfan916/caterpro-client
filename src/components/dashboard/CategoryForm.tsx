"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FiPlus, FiSave, FiX } from "react-icons/fi";
import { toast } from "react-toastify";
import { createCategoryAction, updateCategoryAction } from "@/app/actions";
import ImageField from "@/components/dashboard/ImageField";
import type { Category } from "@/types";

export default function CategoryForm({ initial }: { initial?: Category }) {
  const router = useRouter();
  const [editing, setEditing] = useState(!initial);
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [image, setImage] = useState(initial?.image ?? "");
  const [loading, setLoading] = useState(false);

  if (initial && !editing) {
    return (
      <button type="button" className="btn btn-outline btn-sm bg-white/60" onClick={() => setEditing(true)}>
        Edit
      </button>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) { toast.error("Category name is too short."); return; }
    if (description.trim().length < 5) { toast.error("Add a short description."); return; }
    setLoading(true);
    const payload = { name: name.trim(), description: description.trim(), image: image.trim() || undefined };
    const result = initial
      ? await updateCategoryAction(initial._id, payload)
      : await createCategoryAction(payload);
    setLoading(false);
    if (result.ok) {
      toast.success(result.message);
      if (initial) setEditing(false);
      else { setName(""); setDescription(""); setImage(""); }
      router.refresh();
    } else {
      toast.error(result.message);
    }
  }

  return (
    <form
      onSubmit={handleSubmit} noValidate
      className={initial ? "mt-3 w-full rounded-2xl border border-dashed border-base-300 bg-white/60 p-4" : "card-paper rounded-3xl p-6 sm:p-7"}
    >
      {!initial && (
        <>
          <h3>Add a category</h3>
          <p className="font-hand text-2xl leading-tight text-primary">a new line on the menu board</p>
        </>
      )}
      <div>
        <label className="label" htmlFor={`cat-name-${initial?._id ?? "new"}`}>
          <span className="label-text font-semibold">Name</span>
        </label>
        <input id={`cat-name-${initial?._id ?? "new"}`} value={name} onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Wedding" className="input input-bordered w-full" />
      </div>
      <div>
        <label className="label" htmlFor={`cat-desc-${initial?._id ?? "new"}`}>
          <span className="label-text font-semibold">Description</span>
        </label>
        <textarea id={`cat-desc-${initial?._id ?? "new"}`} value={description}
          onChange={(e) => setDescription(e.target.value)} rows={2}
          placeholder="Kacchi, roast, borhani — the full biye-bari spread."
          className="textarea textarea-bordered w-full" />
      </div>
      <ImageField
        label="Category image (optional)" id={`cat-image-${initial?._id ?? "new"}`}
        value={image} onChange={setImage}
      />
      <div className="mt-4 flex gap-2">
        <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
          {loading
            ? <span className="loading loading-spinner loading-sm" />
            : initial ? <FiSave /> : <FiPlus />}
          {initial ? "Save Category" : "Add Category"}
        </button>
        {initial && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>
            <FiX /> Cancel
          </button>
        )}
      </div>
    </form>
  );
}
