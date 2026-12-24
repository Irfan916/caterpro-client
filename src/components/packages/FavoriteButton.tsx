"use client";

import { useState, useTransition } from "react";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { toast } from "react-toastify";
import { addFavoriteAction, removeFavoriteAction } from "@/app/actions";

export default function FavoriteButton({
  packageId, initialFavorite, compact = false,
}: {
  packageId: string;
  initialFavorite: boolean;
  compact?: boolean;
}) {
  const [isFavorite, setIsFavorite] = useState(initialFavorite);
  const [pending, startTransition] = useTransition();

  function toggle() {
    startTransition(async () => {
      const result = isFavorite
        ? await removeFavoriteAction(packageId)
        : await addFavoriteAction(packageId);
      if (result.ok) {
        setIsFavorite((v) => !v);
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    });
  }

  if (compact) {
    return (
      <button
        type="button" onClick={toggle} disabled={pending}
        aria-pressed={isFavorite}
        aria-label={isFavorite ? "Remove from favorites" : "Save to favorites"}
        className="btn btn-circle btn-sm border-base-300 bg-base-100 shadow"
      >
        {pending
          ? <span className="loading loading-spinner loading-xs" />
          : isFavorite
            ? <FaHeart className="text-error" />
            : <FaRegHeart className="text-primary" />}
      </button>
    );
  }

  return (
    <button
      type="button" onClick={toggle} disabled={pending} aria-pressed={isFavorite}
      className={`btn ${isFavorite ? "btn-secondary" : "btn-outline bg-white/60"}`}
    >
      {pending
        ? <span className="loading loading-spinner loading-sm" />
        : isFavorite ? <FaHeart /> : <FaRegHeart />}
      {isFavorite ? "Saved to Favorites" : "Save to Favorites"}
    </button>
  );
}
