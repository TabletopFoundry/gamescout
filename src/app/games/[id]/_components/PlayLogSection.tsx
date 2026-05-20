"use client";

import { useEffect, useRef } from "react";
import type { GamePlayLog } from "@/types";

interface PlayLogSectionProps {
  playLogs: GamePlayLog[];
  gameName: string;
  showLogForm: boolean;
  logDate: string;
  logPlayers: string;
  logWinner: string;
  logRating: string;
  logScore: string;
  logNotes: string;
  logSubmitting: boolean;
  onShowLogForm: (show: boolean) => void;
  onLogDateChange: (value: string) => void;
  onLogPlayersChange: (value: string) => void;
  onLogWinnerChange: (value: string) => void;
  onLogRatingChange: (value: string) => void;
  onLogScoreChange: (value: string) => void;
  onLogNotesChange: (value: string) => void;
  onSubmitLog: () => void;
}

export function PlayLogSection({
  playLogs,
  gameName,
  showLogForm,
  logDate,
  logPlayers,
  logWinner,
  logRating,
  logScore,
  logNotes,
  logSubmitting,
  onShowLogForm,
  onLogDateChange,
  onLogPlayersChange,
  onLogWinnerChange,
  onLogRatingChange,
  onLogScoreChange,
  onLogNotesChange,
  onSubmitLog,
}: PlayLogSectionProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  // Focus trap and restore for modal
  useEffect(() => {
    if (!showLogForm) return;

    // Remember the element that triggered the modal
    triggerRef.current = document.activeElement as HTMLElement;

    // Move focus into the modal on open
    const firstInput = modalRef.current?.querySelector<HTMLElement>("input, button, textarea");
    firstInput?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onShowLogForm(false);
        return;
      }

      if (e.key !== "Tab" || !modalRef.current) return;

      const focusableElements = modalRef.current.querySelectorAll<HTMLElement>(
        'input, button, textarea, select, [tabindex]:not([tabindex="-1"])'
      );
      if (focusableElements.length === 0) return;

      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];
      if (!first || !last) return;

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      // Restore focus to trigger element on close
      triggerRef.current?.focus();
    };
  }, [showLogForm, onShowLogForm]);

  return (
    <>
      {/* Play Logs List */}
      {playLogs.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xl font-bold text-white mb-4">
            Your Play History
          </h2>
          <div className="space-y-3">
            {playLogs.map((log) => (
              <div
                key={log.id}
                className="bg-zinc-900 rounded-xl p-4 border border-zinc-800 flex items-start gap-4"
              >
                <div className="shrink-0 text-center">
                  <p className="text-lg">🎮</p>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-white font-medium text-sm">
                      {new Date(log.played_at).toLocaleDateString()}
                    </span>
                    {log.players && (
                      <span className="text-xs text-zinc-400">
                        👥 {log.players} players
                      </span>
                    )}
                    {log.winner && (
                      <span className="text-xs text-yellow-400">
                        🏆 {log.winner}
                      </span>
                    )}
                    {log.rating && (
                      <span className="text-xs text-emerald-400">
                        ★ {log.rating}/10
                      </span>
                    )}
                    {log.score !== null && log.score !== undefined && (
                      <span className="text-xs text-sky-400">
                        🎯 {log.score} pts
                      </span>
                    )}
                  </div>
                  {log.notes && (
                    <p className="text-xs text-zinc-500 mt-1 italic">
                      {log.notes}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Log Play Modal */}
      {showLogForm && (
        <div
          className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="play-log-title"
          aria-describedby="play-log-help"
          onClick={(e) => {
            if (e.target === e.currentTarget) onShowLogForm(false);
          }}
        >
          <div ref={modalRef} className="w-full max-w-md rounded-2xl border border-zinc-700 bg-zinc-900 p-6">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void onSubmitLog();
              }}
            >
              <h2 id="play-log-title" className="mb-2 text-xl font-bold text-white">
                Log a Play — {gameName}
              </h2>
              <p id="play-log-help" className="mb-4 text-sm text-zinc-300">
                Only the date is required. Add players, winner, score, rating,
                or notes if you want richer stats later.
              </p>
              <div className="space-y-3">
                <label className="block" htmlFor="play-log-date">
                  <span className="mb-1 block text-xs uppercase tracking-wider text-zinc-500">
                    Date Played *
                  </span>
                  <input
                    id="play-log-date"
                    type="date"
                    value={logDate}
                    onChange={(e) => onLogDateChange(e.target.value)}
                    autoComplete="off"
                    required
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white"
                  />
                </label>
                <label className="block" htmlFor="play-log-players">
                  <span className="mb-1 block text-xs uppercase tracking-wider text-zinc-500">
                    Number of Players
                  </span>
                  <input
                    id="play-log-players"
                    type="number"
                    value={logPlayers}
                    onChange={(e) => onLogPlayersChange(e.target.value)}
                    placeholder="e.g. 4"
                    min={1}
                    max={20}
                    step={1}
                    inputMode="numeric"
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white"
                  />
                </label>
                <label className="block" htmlFor="play-log-winner">
                  <span className="mb-1 block text-xs uppercase tracking-wider text-zinc-500">
                    Winner
                  </span>
                  <input
                    id="play-log-winner"
                    type="text"
                    value={logWinner}
                    onChange={(e) => onLogWinnerChange(e.target.value)}
                    placeholder="Who won?"
                    autoComplete="off"
                    maxLength={100}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white"
                  />
                </label>
                <label className="block" htmlFor="play-log-rating">
                  <span className="mb-1 block text-xs uppercase tracking-wider text-zinc-500">
                    Your Rating (1-10)
                  </span>
                  <input
                    id="play-log-rating"
                    type="number"
                    value={logRating}
                    onChange={(e) => onLogRatingChange(e.target.value)}
                    placeholder="e.g. 8"
                    min={1}
                    max={10}
                    step={1}
                    inputMode="numeric"
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white"
                  />
                </label>
                <label className="block" htmlFor="play-log-score">
                  <span className="mb-1 block text-xs uppercase tracking-wider text-zinc-500">
                    Score
                  </span>
                  <input
                    id="play-log-score"
                    type="number"
                    value={logScore}
                    onChange={(e) => onLogScoreChange(e.target.value)}
                    placeholder="e.g. 72"
                    min={0}
                    max={9999}
                    step={1}
                    inputMode="numeric"
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white"
                  />
                </label>
                <label className="block" htmlFor="play-log-notes">
                  <span className="mb-1 block text-xs uppercase tracking-wider text-zinc-500">
                    Notes
                  </span>
                  <textarea
                    id="play-log-notes"
                    value={logNotes}
                    onChange={(e) => onLogNotesChange(e.target.value)}
                    placeholder="How did it go?"
                    rows={2}
                    maxLength={500}
                    aria-describedby="play-log-help play-log-notes-count"
                    className="w-full resize-none rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white"
                  />
                </label>
                <div className="flex justify-end">
                  <p id="play-log-notes-count" className="text-xs text-zinc-500" aria-live="polite">
                    {logNotes.length}/500 characters
                  </p>
                </div>
              </div>
              <div className="mt-4 flex gap-3">
                <button
                  type="submit"
                  disabled={!logDate || logSubmitting}
                  className="flex-1 rounded-lg bg-emerald-500 py-2.5 font-bold text-black transition-colors hover:bg-emerald-400 disabled:opacity-50"
                >
                  {logSubmitting ? "Saving..." : "Save Play"}
                </button>
                <button
                  type="button"
                  onClick={() => onShowLogForm(false)}
                  className="rounded-lg bg-zinc-800 px-4 py-2.5 text-zinc-300 transition-colors hover:bg-zinc-700"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
