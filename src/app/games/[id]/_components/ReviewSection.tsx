"use client";

import type { Review } from "@/types";
import { StarRating } from "./StarRating";

interface ReviewSectionProps {
  reviews: Review[];
  showReviewForm: boolean;
  reviewRating: number;
  reviewBody: string;
  reviewSubmitting: boolean;
  onToggleForm: () => void;
  onRatingChange: (value: number) => void;
  onBodyChange: (value: string) => void;
  onSubmit: () => void;
}

export function ReviewSection({
  reviews,
  showReviewForm,
  reviewRating,
  reviewBody,
  reviewSubmitting,
  onToggleForm,
  onRatingChange,
  onBodyChange,
  onSubmit,
}: ReviewSectionProps) {
  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-white">Reviews</h2>
        <button
          type="button"
          onClick={onToggleForm}
          className="text-sm text-emerald-400 hover:text-emerald-300 transition-colors"
        >
          {showReviewForm ? "Close review form" : "+ Write or update review"}
        </button>
      </div>

      {showReviewForm && (
        <form
          className="mb-4 rounded-xl border border-zinc-800 bg-zinc-900 p-4"
          onSubmit={(event) => {
            event.preventDefault();
            void onSubmit();
          }}
        >
          <p className="mb-3 text-sm text-zinc-300">
            Ratings are saved to this browser session. Review text is optional.
          </p>
          <div className="mb-3">
            <label htmlFor="review-rating" className="mb-1 block text-xs uppercase tracking-wider text-zinc-500">
              Rating: {reviewRating}/10
            </label>
            <input
              id="review-rating"
              type="range"
              min={1}
              max={10}
              value={reviewRating}
              onChange={(e) => onRatingChange(Number(e.target.value))}
              className="w-full accent-emerald-500"
              aria-label={`Review rating: ${reviewRating} out of 10`}
            />
          </div>
          <label htmlFor="review-body" className="mb-1 block text-xs uppercase tracking-wider text-zinc-500">
            Review (optional)
          </label>
          <textarea
            id="review-body"
            value={reviewBody}
            onChange={(e) => onBodyChange(e.target.value)}
            placeholder="Share your thoughts..."
            rows={3}
            maxLength={5000}
            aria-describedby="review-body-help review-body-count"
            className="mb-3 w-full resize-none rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white placeholder-zinc-500"
          />
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <p id="review-body-help" className="text-zinc-400">
              Share what stood out, what fell flat, or who this game suits best.
            </p>
            <p id="review-body-count" className="text-zinc-500" aria-live="polite">
              {reviewBody.length}/5000 characters
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={reviewSubmitting}
              className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-emerald-400 disabled:opacity-50"
            >
              {reviewSubmitting ? "Saving..." : "Post Review"}
            </button>
            <button
              type="button"
              onClick={onToggleForm}
              className="px-3 py-2 text-sm text-zinc-400 transition-colors hover:text-white"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {reviews.length > 0 ? (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div
              key={r.id}
              className="bg-zinc-900 rounded-xl border border-zinc-800 p-4"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-black font-bold text-xs">
                  {r.username?.[0]?.toUpperCase() || "D"}
                </div>
                <div>
                  <p className="text-white text-sm font-medium">
                    {r.username || "Demo User"}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {new Date(r.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="ml-auto">
                  <StarRating rating={r.rating} />
                </div>
              </div>
              {r.body && (
                <p className="text-zinc-300 text-sm leading-relaxed">
                  {r.body}
                </p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 bg-zinc-900 rounded-xl border border-zinc-800">
          <p className="text-zinc-400 text-sm">
            No reviews yet. Be the first to share your thoughts!
          </p>
        </div>
      )}
    </section>
  );
}
