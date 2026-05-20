"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import type { PriceAlert } from "@/types";

interface AlertFormState {
  targetPrice: string;
  email: string;
}

const EMPTY_FORM_STATE: AlertFormState = {
  targetPrice: "",
  email: "",
};

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [editingGameId, setEditingGameId] = useState<number | null>(null);
  const [formState, setFormState] = useState<AlertFormState>(EMPTY_FORM_STATE);
  const [saving, setSaving] = useState(false);
  const [removingGameId, setRemovingGameId] = useState<number | null>(null);
  const [confirmRemove, setConfirmRemove] = useState<PriceAlert | null>(null);

  const loadAlerts = useCallback(async (signal?: AbortSignal, quiet = false) => {
    if (!quiet) setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/price-alerts", { signal });
      if (!res.ok) throw new Error("Failed to load alerts");
      const data = await res.json();
      setAlerts(data.alerts || []);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setError("Failed to load alerts. Please try again.");
    } finally {
      if (!quiet && !signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      void loadAlerts(controller.signal);
    }, 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [loadAlerts]);

  function startEditing(alert: PriceAlert) {
    setEditingGameId(alert.game_id);
    setFormState({
      targetPrice: alert.target_price.toFixed(2),
      email: alert.email ?? "",
    });
    setError(null);
    setStatus(null);
  }

  function stopEditing() {
    setEditingGameId(null);
    setFormState(EMPTY_FORM_STATE);
  }

  async function saveAlert(gameId: number) {
    setSaving(true);
    setError(null);
    setStatus(null);

    try {
      const targetPrice = Number(formState.targetPrice);
      if (!Number.isFinite(targetPrice) || targetPrice <= 0) {
        throw new Error("Enter a valid target price.");
      }

      const email = formState.email.trim();
      const res = await fetch("/api/price-alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameId,
          targetPrice,
          email: email || undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          typeof data.error === "string"
            ? data.error
            : "Failed to update alert."
        );
      }

      await loadAlerts(undefined, true);
      stopEditing();
      setStatus("Price alert updated.");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Failed to update alert. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  async function removeAlert(gameId: number) {
    setRemovingGameId(gameId);
    setError(null);
    setStatus(null);

    try {
      const res = await fetch(`/api/price-alerts?gameId=${gameId}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          typeof data.error === "string"
            ? data.error
            : "Failed to remove alert."
        );
      }

      setAlerts((prev) => prev.filter((alert) => alert.game_id !== gameId));
      if (editingGameId === gameId) {
        stopEditing();
      }
      setStatus("Price alert removed.");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Failed to remove alert. Please try again."
      );
    } finally {
      setRemovingGameId(null);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs uppercase tracking-[0.3em] text-emerald-400">
            Commerce tools
          </p>
          <h1 className="mb-2 text-3xl font-bold text-white">Price Alerts</h1>
          <p className="max-w-2xl text-zinc-400">
            Review your active alert thresholds, update notification emails, and
            jump back into the games you are tracking.
          </p>
        </div>
        <Link
          href="/discover"
          className="inline-flex items-center justify-center rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-emerald-400"
        >
          Discover more games
        </Link>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          [1, 2, 3].map((card) => (
            <div
              key={card}
              className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"
              aria-hidden="true"
            >
              <div className="mb-3 h-3 w-24 animate-pulse rounded bg-zinc-800" />
              <div className="h-9 w-16 animate-pulse rounded bg-zinc-800" />
              <div className="mt-3 h-3 w-full animate-pulse rounded bg-zinc-800" />
              <div className="mt-2 h-3 w-2/3 animate-pulse rounded bg-zinc-800" />
            </div>
          ))
        ) : (
          <>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
              <p className="mb-1 text-xs uppercase tracking-wider text-zinc-500">
                Active alerts
              </p>
              <p className="text-4xl font-bold text-white">{alerts.length}</p>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
              <p className="mb-1 text-xs uppercase tracking-wider text-zinc-500">
                Next step
              </p>
              <p className="text-lg font-semibold text-white">Update thresholds</p>
              <p className="mt-1 text-sm text-zinc-400">
                Keep targets realistic as retailer prices move.
              </p>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
              <p className="mb-1 text-xs uppercase tracking-wider text-zinc-500">
                Tips
              </p>
              <p className="text-sm text-zinc-400">
                Alerts without an email still stay active for this demo session and
                can be managed here any time.
              </p>
            </div>
          </>
        )}
      </div>

      {error && (
        <div
          className="mb-4 rounded-xl border border-red-800 bg-red-900/20 p-4 text-sm text-red-400"
          role="alert"
        >
          {error}
        </div>
      )}
      {status && (
        <div
          className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300"
          role="status"
          aria-live="polite"
        >
          {status}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-36 animate-pulse rounded-2xl border border-zinc-800 bg-zinc-900"
            />
          ))}
        </div>
      ) : alerts.length === 0 ? (
        <EmptyState
          icon="🔔"
          title="No alerts yet"
          description="Set a deal alert from any game page to start tracking target prices."
          action={{ label: "Browse Games", href: "/discover" }}
        />
      ) : (
        <div className="space-y-4">
          {alerts.map((alert) => {
            const isEditing = editingGameId === alert.game_id;
            const isRemoving = removingGameId === alert.game_id;

            return (
              <section
                key={alert.id}
                className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                        Alert active
                      </span>
                      <span className="text-xs text-zinc-500">
                        Created {new Date(alert.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <Link
                      href={`/games/${alert.game_id}`}
                      className="text-xl font-semibold text-white transition-colors hover:text-emerald-400"
                    >
                      {alert.game_name}
                    </Link>
                    <div className="mt-3 flex flex-wrap gap-3 text-sm text-zinc-400">
                      <span className="rounded-lg bg-zinc-800 px-3 py-1">
                        Target: ${alert.target_price.toFixed(2)}
                      </span>
                      <span className="rounded-lg bg-zinc-800 px-3 py-1">
                        {alert.email ? `Email: ${alert.email}` : "Email: session only"}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/games/${alert.game_id}`}
                      className="rounded-lg bg-zinc-800 px-3 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-700 hover:text-white"
                    >
                      View game
                    </Link>
                    <button
                      onClick={() => startEditing(alert)}
                      className="rounded-lg bg-emerald-500 px-3 py-2 text-sm font-semibold text-black transition-colors hover:bg-emerald-400"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setConfirmRemove(alert)}
                      disabled={isRemoving}
                      className="rounded-lg bg-zinc-800 px-3 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-700 hover:text-red-300 disabled:opacity-50"
                    >
                      {isRemoving ? "Removing..." : "Remove"}
                    </button>
                  </div>
                </div>

                {isEditing && (
                  <form
                    className="mt-4 rounded-xl border border-zinc-700 bg-zinc-950/40 p-4"
                    onSubmit={(event) => {
                      event.preventDefault();
                      void saveAlert(alert.game_id);
                    }}
                  >
                    <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-zinc-400">
                      Update alert
                    </h2>
                    <div className="grid gap-3 md:grid-cols-[minmax(0,180px)_minmax(0,1fr)_auto_auto] md:items-end">
                      <label htmlFor={`target-price-${alert.id}`} className="block">
                        <span className="mb-1 block text-xs uppercase tracking-wider text-zinc-500">
                          Target price
                        </span>
                        <input
                          id={`target-price-${alert.id}`}
                          type="number"
                          min={0.01}
                          step={0.01}
                          required
                          value={formState.targetPrice}
                          onChange={(e) =>
                            setFormState((prev) => ({
                              ...prev,
                              targetPrice: e.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white"
                        />
                      </label>
                      <label htmlFor={`alert-email-${alert.id}`} className="block">
                        <span className="mb-1 block text-xs uppercase tracking-wider text-zinc-500">
                          Email (optional)
                        </span>
                        <input
                          id={`alert-email-${alert.id}`}
                          type="email"
                          value={formState.email}
                          onChange={(e) =>
                            setFormState((prev) => ({
                              ...prev,
                              email: e.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white"
                        />
                      </label>
                      <button
                        type="submit"
                        disabled={saving}
                        className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-emerald-400 disabled:opacity-50"
                      >
                        {saving ? "Saving..." : "Save"}
                      </button>
                      <button
                        type="button"
                        onClick={stopEditing}
                        className="rounded-lg bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-700 hover:text-white"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </section>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={confirmRemove !== null}
        title="Remove price alert"
        message={`Stop tracking price drops for "${confirmRemove?.game_name}"?`}
        confirmLabel="Remove"
        cancelLabel="Keep"
        onConfirm={() => {
          if (confirmRemove) {
            void removeAlert(confirmRemove.game_id);
          }
          setConfirmRemove(null);
        }}
        onCancel={() => setConfirmRemove(null)}
      />
    </div>
  );
}
