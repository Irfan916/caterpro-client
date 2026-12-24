"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FaStar } from "react-icons/fa";
import { toast } from "react-toastify";
import { createReviewAction } from "@/app/actions";

export default function ReviewForm({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (comment.trim().length < 5) {
      toast.error("Tell us a little more — at least 5 characters.");
      return;
    }
    setLoading(true);
    const result = await createReviewAction(bookingId, rating, comment.trim());
    setLoading(false);
    if (result.ok) {
      toast.success(result.message);
      setDone(true);
      router.refresh();
    } else {
      toast.error(result.message);
    }
  }

  if (done) {
    return (
      <p className="rounded-xl bg-secondary/10 p-4 text-sm font-semibold text-secondary">
        Thank you! Your note is pinned on our fridge for future hosts.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="flex items-center gap-1" role="radiogroup" aria-label="Your rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star} type="button" role="radio" aria-checked={rating === star}
            aria-label={`${star} star${star > 1 ? "s" : ""}`}
            onClick={() => setRating(star)}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
            className="p-0.5 text-2xl transition-transform hover:scale-110"
          >
            <FaStar className={(hover || rating) >= star ? "text-accent" : "text-base-300"} />
          </button>
        ))}
        <span className="font-hand ml-2 text-2xl text-primary">
          {["", "not our day", "could be better", "pretty good", "really tasty", "amma-level!"][hover || rating]}
        </span>
      </div>
      <label className="label" htmlFor="review-comment">
        <span className="label-text font-semibold">Your review</span>
      </label>
      <textarea
        id="review-comment" value={comment} onChange={(e) => setComment(e.target.value)}
        rows={3} placeholder="The kacchi was steaming, staff were lovely, guests are still talking about the borhani…"
        className="textarea textarea-bordered w-full"
      />
      <button type="submit" className="btn btn-secondary mt-4" disabled={loading}>
        {loading && <span className="loading loading-spinner loading-sm" />}
        Pin My Review
      </button>
    </form>
  );
}
