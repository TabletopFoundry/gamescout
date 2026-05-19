"use client";

import type { RatingValue } from "@/types";

interface SavedQuizEntryCardProps {
  quizState: {
    gameRatings: Record<number, RatingValue>;
    playerCount: string;
    duration: string;
    complexity: string;
    themes: string[];
  };
  playerCountLabel: string;
  durationLabel: string;
  complexityLabel: string;
  onUseSaved: () => void;
  onStartFresh: () => void;
  onSeeRecommendations: () => void;
}

export function SavedQuizEntryCard({
  quizState,
  playerCountLabel,
  durationLabel,
  complexityLabel,
  onUseSaved,
  onStartFresh,
  onSeeRecommendations,
}: SavedQuizEntryCardProps) {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <div className="mb-8 text-center">
        <div className="mb-4 text-5xl">🧠</div>
        <h1 className="mb-2 text-3xl font-bold text-white">
          Welcome back to your taste profile
        </h1>
        <p className="text-zinc-400">
          We found saved quiz answers for this session. You can jump back to your
          recommendations or use the saved answers as a starting point.
        </p>
      </div>

      <div className="mb-8 rounded-xl border border-zinc-800 bg-zinc-900 p-6">
        <h2 className="mb-4 text-lg font-semibold text-white">
          Saved profile snapshot
        </h2>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="mb-1 text-zinc-500">Games Rated</p>
            <p className="font-medium text-white">
              {Object.keys(quizState.gameRatings).length}
            </p>
          </div>
          <div>
            <p className="mb-1 text-zinc-500">Group Size</p>
            <p className="font-medium text-white">
              {quizState.playerCount ? playerCountLabel : "—"}
            </p>
          </div>
          <div>
            <p className="mb-1 text-zinc-500">Session Length</p>
            <p className="font-medium text-white">
              {quizState.duration ? durationLabel : "—"}
            </p>
          </div>
          <div>
            <p className="mb-1 text-zinc-500">Complexity</p>
            <p className="font-medium text-white">
              {quizState.complexity ? complexityLabel : "—"}
            </p>
          </div>
        </div>

        {quizState.themes.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 text-sm text-zinc-500">Favorite Themes</p>
            <div className="flex flex-wrap gap-2">
              {quizState.themes.map((theme) => (
                <span
                  key={theme}
                  className="rounded-full bg-emerald-400/10 px-2 py-1 text-xs text-emerald-400"
                >
                  {theme}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          onClick={onUseSaved}
          className="flex-1 rounded-xl bg-emerald-500 py-4 text-lg font-bold text-black transition-colors hover:bg-emerald-400"
        >
          Update saved answers →
        </button>
        <button
          onClick={onSeeRecommendations}
          className="rounded-xl bg-zinc-800 px-6 py-4 text-lg font-medium text-zinc-300 transition-colors hover:bg-zinc-700 hover:text-white"
        >
          See recommendations
        </button>
      </div>

      <button
        onClick={onStartFresh}
        className="mt-4 w-full text-sm text-zinc-500 transition-colors hover:text-zinc-300"
      >
        Start fresh instead
      </button>
    </div>
  );
}
