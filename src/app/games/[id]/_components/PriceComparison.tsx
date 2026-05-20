"use client";

import Link from "next/link";
import type { DealInfo, PriceAlert, PriceInfo } from "@/types";

interface PriceComparisonProps {
  prices: PriceInfo[];
  deals: DealInfo[];
  activeAlert: PriceAlert | null;
  showAlertForm: boolean;
  alertPrice: string;
  alertEmail: string;
  alertSubmitting: boolean;
  alertRemoving: boolean;
  onAlertPriceChange: (value: string) => void;
  onAlertEmailChange: (value: string) => void;
  onSubmitAlert: () => void;
  onShowAlertForm: () => void;
  onRequestDeleteAlert: () => void;
  onCancelAlert: () => void;
}

export function PriceComparison({
  prices,
  deals,
  activeAlert,
  showAlertForm,
  alertPrice,
  alertEmail,
  alertSubmitting,
  alertRemoving,
  onAlertPriceChange,
  onAlertEmailChange,
  onSubmitAlert,
  onShowAlertForm,
  onRequestDeleteAlert,
  onCancelAlert,
}: PriceComparisonProps) {
  const lowestPrice =
    prices.length > 0 ? prices.reduce((a, b) => (a.price < b.price ? a : b)) : null;

  return (
    <section className="mb-8 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-white">Price Comparison</h2>
        <p className="text-xs text-zinc-500">
          * Prices are informational. We may earn affiliate commission.
        </p>
      </div>

      {prices.length > 0 ? (
        <>
          <div className="mb-4 space-y-3">
            {prices.map((p) => (
              <div
                key={p.id}
                className={`flex flex-col gap-2 rounded-xl border p-3 sm:flex-row sm:items-center sm:justify-between ${
                  lowestPrice?.id === p.id
                    ? "border-emerald-500/50 bg-emerald-500/5"
                    : "border-zinc-800 bg-zinc-800/50"
                }`}
              >
                <div className="flex flex-wrap items-center gap-3">
                  {lowestPrice?.id === p.id && (
                    <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-xs font-bold text-black">
                      Best Price
                    </span>
                  )}
                  <span className="font-medium text-white">{p.retailer}</span>
                  <span className="text-xs text-zinc-500">
                    Updated {new Date(p.updated_at).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xl font-bold text-white">
                    ${p.price.toFixed(2)}
                  </span>
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-black transition-colors hover:bg-emerald-400"
                  >
                    Buy →
                  </a>
                </div>
              </div>
            ))}
          </div>

          {deals.length > 0 && (
            <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-amber-300">
                Active Deals
              </h3>
              <div className="space-y-3">
                {deals.map((deal) => (
                  <div
                    key={deal.id}
                    className="flex flex-col gap-2 rounded-lg border border-zinc-800 bg-zinc-950/40 p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        {deal.featured === 1 && (
                          <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-black">
                            Featured
                          </span>
                        )}
                        <span className="font-medium text-white">{deal.title}</span>
                        <span className="text-xs text-zinc-500">{deal.retailer}</span>
                      </div>
                      <p className="mt-1 text-xs text-zinc-400">
                        Save {deal.discount_pct}% until {new Date(deal.ends_at).toLocaleDateString()}
                        {deal.coupon_code ? ` · Code ${deal.coupon_code}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-sm text-zinc-500 line-through">
                          ${deal.msrp.toFixed(2)}
                        </p>
                        <p className="text-lg font-bold text-amber-300">
                          ${deal.sale_price.toFixed(2)}
                        </p>
                      </div>
                      {deal.url && (
                        <a
                          href={deal.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-semibold text-black transition-colors hover:bg-amber-300"
                        >
                          View deal →
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeAlert && !showAlertForm ? (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4" role="status" aria-live="polite">
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-emerald-300">
                    Alert active
                  </h3>
                  <p className="mt-2 text-sm text-zinc-200">
                    Tracking drops to ${activeAlert.target_price.toFixed(2)}
                    {activeAlert.email ? ` and notifying ${activeAlert.email}.` : "."}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Created {new Date(activeAlert.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={onShowAlertForm}
                    className="rounded-lg bg-emerald-500 px-3 py-2 text-sm font-semibold text-black transition-colors hover:bg-emerald-400"
                  >
                    Update alert
                  </button>
                  <button
                    onClick={onRequestDeleteAlert}
                    disabled={alertRemoving}
                    className="rounded-lg bg-zinc-800 px-3 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-700 hover:text-red-300 disabled:opacity-50"
                  >
                    {alertRemoving ? "Removing..." : "Remove"}
                  </button>
                  <Link
                    href="/alerts"
                    className="rounded-lg bg-zinc-800 px-3 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-700 hover:text-white"
                  >
                    Manage all alerts
                  </Link>
                </div>
              </div>
            </div>
          ) : !showAlertForm ? (
            <div className="flex flex-wrap gap-3">
              <button
                onClick={onShowAlertForm}
                className="rounded-lg bg-zinc-800 px-3 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-700 hover:text-white"
              >
                🔔 Set a deal alert
              </button>
              <Link
                href="/alerts"
                className="rounded-lg bg-zinc-800 px-3 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-700 hover:text-white"
              >
                Manage all alerts
              </Link>
            </div>
          ) : (
            <form
              className="mt-4 rounded-xl border border-zinc-700 bg-zinc-800 p-4"
              onSubmit={(event) => {
                event.preventDefault();
                void onSubmitAlert();
              }}
            >
              <h3 className="mb-3 text-sm font-semibold text-white">
                {activeAlert ? "Update Deal Alert" : "Set Deal Alert"}
              </h3>
              <div className="grid gap-3 md:grid-cols-[minmax(0,180px)_minmax(0,1fr)_auto_auto] md:items-end">
                <label htmlFor="detail-alert-target-price" className="block">
                  <span className="mb-1 block text-xs uppercase tracking-wider text-zinc-500">
                    Target price
                  </span>
                  <input
                    id="detail-alert-target-price"
                    type="number"
                    value={alertPrice}
                    onChange={(e) => onAlertPriceChange(e.target.value)}
                    placeholder="35.00"
                    min={0.01}
                    step={0.01}
                    inputMode="decimal"
                    required
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white"
                  />
                </label>
                <label htmlFor="detail-alert-email" className="block">
                  <span className="mb-1 block text-xs uppercase tracking-wider text-zinc-500">
                    Email (optional)
                  </span>
                  <input
                    id="detail-alert-email"
                    type="email"
                    value={alertEmail}
                    onChange={(e) => onAlertEmailChange(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white"
                  />
                </label>
                <button
                  type="submit"
                  disabled={!alertPrice || alertSubmitting}
                  className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-emerald-400 disabled:opacity-50"
                >
                  {alertSubmitting
                    ? "Saving..."
                    : activeAlert
                      ? "Update alert"
                      : "Set alert"}
                </button>
                <button
                  type="button"
                  onClick={onCancelAlert}
                  className="px-3 py-2 text-sm text-zinc-400 transition-colors hover:text-white"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </>
      ) : (
        <p className="text-sm text-zinc-500">
          No pricing data available for this title.
        </p>
      )}
    </section>
  );
}
