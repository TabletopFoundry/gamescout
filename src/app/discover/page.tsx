"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { KeyboardEvent } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import GameCard from "@/components/GameCard";
import { GridSkeleton } from "@/components/LoadingSkeleton";
import EmptyState from "@/components/EmptyState";
import { MOODS } from "@/lib/moods";
import type { Game, RecommendedGame, CollectionStatus } from "@/types";

const DISCOVER_TABS = ["recommended", "browse", "search"] as const;

function DiscoverContent() {
  const searchParams = useSearchParams();
  const fromQuiz = searchParams.get("from") === "quiz";

  const [tab, setTab] = useState<"recommended" | "browse" | "search">(
    fromQuiz ? "recommended" : "recommended"
  );
  const [recommendations, setRecommendations] = useState<RecommendedGame[]>([]);
  const [browseGames, setBrowseGames] = useState<Game[]>([]);
  const [searchResults, setSearchResults] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchLoading, setSearchLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorSource, setErrorSource] = useState<"recommended" | "browse" | "search" | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [minPlayers, setMinPlayers] = useState(0);
  const [maxComplexity, setMaxComplexity] = useState(5);
  const [maxPlaytime, setMaxPlaytime] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedMechanic, setSelectedMechanic] = useState("");
  const [categoryOptions, setCategoryOptions] = useState<string[]>([]);
  const [mechanicOptions, setMechanicOptions] = useState<string[]>([]);
  const [filterOptionsError, setFilterOptionsError] = useState<string | null>(null);
  const [collectionSyncError, setCollectionSyncError] = useState<string | null>(null);

  const [profile, setProfile] = useState<{ summary: string } | null>(null);
  const [collectionStatuses, setCollectionStatuses] = useState<
    Record<number, CollectionStatus>
  >({});

  const refreshControllerRef = useRef<AbortController | null>(null);

  const refreshRecommendations = useCallback(async () => {
    refreshControllerRef.current?.abort();
    const controller = new AbortController();
    refreshControllerRef.current = controller;

    setLoading(true);
    setError(null);
    setErrorSource(null);
    try {
      const res = await fetch("/api/recommendations", { signal: controller.signal });
      if (!res.ok) throw new Error("Failed to load");
      const data = await res.json();
      setRecommendations(data.recommendations || []);
      setProfile(data.profile);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setError("Failed to load recommendations. Please try again.");
      setErrorSource("recommended");
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, []);

  const loadBrowseFilterOptions = useCallback(async (signal?: AbortSignal) => {
    setFilterOptionsError(null);
    try {
      const res = await fetch("/api/games?limit=100", { signal });
      if (!res.ok) throw new Error("Failed to load filter options");
      const data = await res.json();
      const games: Game[] = data.games || [];
      const categories = new Set<string>();
      const mechanics = new Set<string>();

      for (const game of games) {
        for (const category of game.categories) {
          categories.add(category);
        }
        for (const mechanic of game.mechanics) {
          mechanics.add(mechanic);
        }
      }

      setCategoryOptions(Array.from(categories).sort((a, b) => a.localeCompare(b)));
      setMechanicOptions(Array.from(mechanics).sort((a, b) => a.localeCompare(b)));
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setFilterOptionsError(
        "Category and mechanic filters are temporarily unavailable. Retry to restore the full browse menu."
      );
    }
  }, []);

  const loadCollectionStatuses = useCallback(async (signal?: AbortSignal) => {
    setCollectionSyncError(null);
    try {
      const res = await fetch("/api/collection", { signal });
      if (!res.ok) throw new Error("Failed to load collection");
      const data = await res.json();
      const statuses: Record<number, "owned" | "wishlist"> = {};
      for (const item of data.items || []) {
        statuses[item.game.id] = item.status;
      }
      setCollectionStatuses(statuses);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setCollectionSyncError(
        "Owned and wishlist indicators could not be synced. Retry to restore your saved shelf state."
      );
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    const refreshTimer = setTimeout(() => {
      void refreshRecommendations();
    }, 0);
    const filterTimer = setTimeout(() => {
      void loadBrowseFilterOptions(signal);
    }, 0);
    const collectionTimer = setTimeout(() => {
      void loadCollectionStatuses(signal);
    }, 0);

    return () => {
      clearTimeout(refreshTimer);
      clearTimeout(filterTimer);
      clearTimeout(collectionTimer);
      refreshControllerRef.current?.abort();
      controller.abort();
    };
  }, [loadBrowseFilterOptions, loadCollectionStatuses, refreshRecommendations]);

  const loadBrowse = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    setErrorSource(null);
    const params = new URLSearchParams({ limit: "50" });
    if (minPlayers > 0) params.set("minPlayers", String(minPlayers));
    if (maxComplexity < 5) params.set("maxComplexity", String(maxComplexity));
    if (maxPlaytime > 0) params.set("maxPlaytime", String(maxPlaytime));
    if (selectedCategory) params.set("category", selectedCategory);
    if (selectedMechanic) params.set("mechanic", selectedMechanic);

    try {
      const res = await fetch(`/api/games?${params}`, { signal });
      if (!res.ok) throw new Error("Failed to load games");
      const data = await res.json();
      let games: Game[] = data.games || [];

      if (selectedMood) {
        const mood = MOODS.find((m) => m.label === selectedMood);
        if (mood) {
          games = games.filter((g) => {
            if (mood.maxComplexity && g.complexity > mood.maxComplexity) return false;
            if (mood.minComplexity && g.complexity < mood.minComplexity) return false;
            if (mood.maxPlayers && g.min_players > mood.maxPlayers) return false;
            if (mood.minPlayers && g.max_players < mood.minPlayers) return false;
            if (mood.maxPlaytime && g.max_playtime > mood.maxPlaytime) return false;
            if (mood.minPlaytime && g.max_playtime < mood.minPlaytime) return false;
            if (
              mood.categories &&
              !g.categories.some((c) =>
                mood.categories?.some((mc) =>
                  c.toLowerCase().includes(mc.toLowerCase())
                )
              )
            ) {
              return false;
            }
            return true;
          });
        }
      }

      setBrowseGames(games);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setError("Failed to load games. Please try again.");
      setErrorSource("browse");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [
    maxComplexity,
    maxPlaytime,
    minPlayers,
    selectedCategory,
    selectedMechanic,
    selectedMood,
  ]);

  const handleSearch = useCallback(async (signal?: AbortSignal) => {
    if (!searchQuery.trim()) return;

    setSearchLoading(true);
    setError(null);
    setErrorSource(null);
    try {
      const res = await fetch(`/api/games?q=${encodeURIComponent(searchQuery)}&limit=50`, { signal });
      if (!res.ok) throw new Error("Failed to search games");
      const data = await res.json();
      setSearchResults(data.games || []);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setError("Search failed. Please try again.");
      setErrorSource("search");
    } finally {
      if (!signal?.aborted) setSearchLoading(false);
    }
  }, [searchQuery]);

  const retryCurrentError = useCallback(() => {
    if (errorSource === "recommended") {
      void refreshRecommendations();
      return;
    }

    if (errorSource === "browse") {
      void loadBrowse();
      return;
    }

    if (errorSource === "search") {
      void handleSearch();
    }
  }, [errorSource, handleSearch, loadBrowse, refreshRecommendations]);

  useEffect(() => {
    if (tab !== "browse") return;

    const controller = new AbortController();
    const timer = setTimeout(() => {
      void loadBrowse(controller.signal);
    }, 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [tab, loadBrowse]);

  useEffect(() => {
    if (tab !== "search") return;
    const controller = new AbortController();
    const t = setTimeout(() => {
      void handleSearch(controller.signal);
    }, 400);
    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [searchQuery, tab, handleSearch]);

  function handleCollectionChange(
    gameId: number,
    status: CollectionStatus
  ) {
    setCollectionStatuses((prev) => ({ ...prev, [gameId]: status }));
  }

  const activeBrowseFilters = [
    selectedMood
      ? {
          label: `Mood: ${selectedMood}`,
          onClear: () => setSelectedMood(null),
        }
      : null,
    minPlayers > 0
      ? {
          label: `Players: ${minPlayers}+`,
          onClear: () => setMinPlayers(0),
        }
      : null,
    maxComplexity < 5
      ? {
          label: `Complexity ≤ ${maxComplexity}`,
          onClear: () => setMaxComplexity(5),
        }
      : null,
    maxPlaytime > 0
      ? {
          label: `Playtime ≤ ${maxPlaytime} min`,
          onClear: () => setMaxPlaytime(0),
        }
      : null,
    selectedCategory
      ? {
          label: `Category: ${selectedCategory}`,
          onClear: () => setSelectedCategory(""),
        }
      : null,
    selectedMechanic
      ? {
          label: `Mechanic: ${selectedMechanic}`,
          onClear: () => setSelectedMechanic(""),
        }
      : null,
  ].filter(
    (
      filter
    ): filter is {
      label: string;
      onClear: () => void;
    } => filter !== null
  );

  function clearBrowseFilters() {
    setSelectedMood(null);
    setMinPlayers(0);
    setMaxComplexity(5);
    setMaxPlaytime(0);
    setSelectedCategory("");
    setSelectedMechanic("");
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const currentIndex = DISCOVER_TABS.indexOf(tab);
    let nextTab: (typeof DISCOVER_TABS)[number] | undefined;

    if (event.key === "ArrowRight") {
      nextTab = DISCOVER_TABS[(currentIndex + 1) % DISCOVER_TABS.length];
    } else if (event.key === "ArrowLeft") {
      nextTab = DISCOVER_TABS[(currentIndex - 1 + DISCOVER_TABS.length) % DISCOVER_TABS.length];
    } else if (event.key === "Home") {
      nextTab = DISCOVER_TABS[0];
    } else if (event.key === "End") {
      nextTab = DISCOVER_TABS[DISCOVER_TABS.length - 1];
    } else {
      return;
    }

    if (!nextTab) return;

    event.preventDefault();
    setTab(nextTab);
    document.getElementById(`tab-${nextTab}`)?.focus();
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Discover</h1>
        {profile?.summary && (
          <p className="text-zinc-400 text-sm max-w-2xl">
            💡 {profile.summary}
          </p>
        )}
      </div>

      {collectionSyncError && (
        <div
          className="mb-6 flex flex-col gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100 sm:flex-row sm:items-center sm:justify-between"
          role="alert"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              Shelf sync delayed
            </p>
            <p className="mt-1 text-sm text-zinc-200">{collectionSyncError}</p>
          </div>
          <button
            onClick={() => {
              void loadCollectionStatuses();
            }}
            className="rounded-lg bg-zinc-900 px-3 py-2 font-medium text-white transition-colors hover:bg-zinc-800"
          >
            Retry sync
          </button>
        </div>
      )}

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Discover navigation"
        onKeyDown={handleTabKeyDown}
        className="flex gap-1 mb-6 bg-zinc-900 rounded-xl p-1 max-w-sm"
      >
        {DISCOVER_TABS.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            aria-controls={`tabpanel-${t}`}
            id={`tab-${t}`}
            tabIndex={tab === t ? 0 : -1}
            onClick={() => setTab(t)}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors capitalize ${
              tab === t
                ? "bg-zinc-700 text-white"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            {t === "recommended" ? "For You" : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* Browse Filters */}
      {tab === "browse" && (
        <div className="mb-6 space-y-4">
          {filterOptionsError && (
            <div
              className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100"
              role="alert"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                    Browse filters unavailable
                  </p>
                  <p className="mt-1 text-sm text-zinc-200">{filterOptionsError}</p>
                </div>
                <button
                  onClick={() => {
                    void loadBrowseFilterOptions();
                  }}
                  className="rounded-lg bg-zinc-900 px-3 py-2 font-medium text-white transition-colors hover:bg-zinc-800"
                >
                  Retry filters
                </button>
              </div>
            </div>
          )}

          {/* Mood Filters */}
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-2">
              Browse by Mood
            </p>
            <div className="flex flex-wrap gap-2">
              {MOODS.map((mood) => (
                <button
                  key={mood.label}
                  onClick={() =>
                    setSelectedMood(selectedMood === mood.label ? null : mood.label)
                  }
                  aria-pressed={selectedMood === mood.label}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors border ${
                    selectedMood === mood.label
                      ? "bg-emerald-500 text-black border-emerald-500"
                      : "bg-zinc-900 text-zinc-300 border-zinc-700 hover:border-zinc-500"
                  }`}
                >
                  <span>{mood.emoji}</span>
                  <span>{mood.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Structured Filters */}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <label className="flex flex-col gap-1">
              <span className="text-xs text-zinc-500 uppercase tracking-wider">
                Min Players
              </span>
              <select
                value={minPlayers}
                onChange={(e) => setMinPlayers(Number(e.target.value))}
                className="bg-zinc-900 border border-zinc-700 text-zinc-300 rounded-lg px-3 py-1.5 text-sm"
              >
                <option value={0}>Any</option>
                {[2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>{n}+</option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs text-zinc-500 uppercase tracking-wider">
                Max Complexity
              </span>
              <select
                value={maxComplexity}
                onChange={(e) => setMaxComplexity(Number(e.target.value))}
                className="bg-zinc-900 border border-zinc-700 text-zinc-300 rounded-lg px-3 py-1.5 text-sm"
              >
                <option value={5}>Any</option>
                <option value={2}>Light (≤2)</option>
                <option value={3}>Medium (≤3)</option>
                <option value={4}>Heavy (≤4)</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs text-zinc-500 uppercase tracking-wider">
                Max Playtime
              </span>
              <select
                value={maxPlaytime}
                onChange={(e) => setMaxPlaytime(Number(e.target.value))}
                className="bg-zinc-900 border border-zinc-700 text-zinc-300 rounded-lg px-3 py-1.5 text-sm"
              >
                <option value={0}>Any</option>
                <option value={30}>30 min</option>
                <option value={60}>1 hour</option>
                <option value={120}>2 hours</option>
                <option value={180}>3 hours</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs text-zinc-500 uppercase tracking-wider">
                Category
              </span>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-zinc-900 border border-zinc-700 text-zinc-300 rounded-lg px-3 py-1.5 text-sm"
              >
                <option value="">Any</option>
                {categoryOptions.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs text-zinc-500 uppercase tracking-wider">
                Mechanic
              </span>
              <select
                value={selectedMechanic}
                onChange={(e) => setSelectedMechanic(e.target.value)}
                className="bg-zinc-900 border border-zinc-700 text-zinc-300 rounded-lg px-3 py-1.5 text-sm"
              >
                <option value="">Any</option>
                {mechanicOptions.map((mechanic) => (
                  <option key={mechanic} value={mechanic}>{mechanic}</option>
                ))}
              </select>
            </label>
          </div>

          {activeBrowseFilters.length > 0 && (
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs uppercase tracking-wider text-zinc-500">
                  Active filters
                </p>
                <button
                  onClick={clearBrowseFilters}
                  className="text-xs font-medium text-emerald-400 transition-colors hover:text-emerald-300"
                >
                  Clear all
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {activeBrowseFilters.map((filter) => (
                  <button
                    key={filter.label}
                    onClick={filter.onClear}
                    className="rounded-full border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-sm text-zinc-300 transition-colors hover:border-zinc-500 hover:text-white"
                  >
                    {filter.label} ✕
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Search Input */}
      {tab === "search" && (
        <div className="mb-6">
          <div className="relative max-w-lg">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 text-lg">
              🔍
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search games by name..."
              className="w-full bg-zinc-900 border border-zinc-700 text-white placeholder-zinc-500 rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors"
              autoFocus
            />
          </div>
        </div>
      )}

      {/* Content */}
      <div
        role="tabpanel"
        id={`tabpanel-${tab}`}
        aria-labelledby={`tab-${tab}`}
      >
        {error && (
          <div className="bg-red-900/20 border border-red-800 rounded-xl p-4 mb-6 text-red-400" role="alert">
            {error}
            <button onClick={retryCurrentError} className="ml-2 underline">
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <GridSkeleton count={12} />
        ) : tab === "recommended" ? (
        recommendations.length > 0 ? (
          <>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-zinc-400">
                {recommendations.length} personalized picks
              </p>
              <button
                onClick={refreshRecommendations}
                className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                ↻ Refresh
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {recommendations.map(({ game, reason }) => (
                <GameCard
                  key={game.id}
                  game={game}
                  reason={reason}
                  collectionStatus={collectionStatuses[game.id]}
                  onCollectionChange={handleCollectionChange}
                />
              ))}
            </div>
          </>
        ) : (
          <EmptyState
            icon="🎯"
            title="Build your taste profile"
            description="Take the quick quiz to rate games and get personalized recommendations."
            action={{ label: "Take the Quiz", href: "/quiz" }}
          />
        )
      ) : tab === "browse" ? (
        browseGames.length > 0 ? (
          <>
            <p className="text-sm text-zinc-400 mb-4">
              {browseGames.length} games
              {selectedMood ? ` · ${selectedMood}` : ""}
              {selectedCategory ? ` · ${selectedCategory}` : ""}
              {selectedMechanic ? ` · ${selectedMechanic}` : ""}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {browseGames.map((game) => (
                <GameCard
                  key={game.id}
                  game={game}
                  collectionStatus={collectionStatuses[game.id]}
                  onCollectionChange={handleCollectionChange}
                />
              ))}
            </div>
          </>
        ) : (
          <EmptyState
            icon="🔎"
            title="No games match"
            description={
              activeBrowseFilters.length > 0
                ? "Try clearing one or more filters to widen the catalog."
                : "Try adjusting your filters to find more games."
            }
          />
        )
      ) : /* search */ searchLoading ? (
        <GridSkeleton count={6} />
      ) : searchQuery && searchResults.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="No results found"
          description={`No games matching "${searchQuery}". Try a different search term.`}
        />
      ) : searchResults.length > 0 ? (
        <>
          <p className="text-sm text-zinc-400 mb-4">
            {searchResults.length} results for &quot;{searchQuery}&quot;
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {searchResults.map((game) => (
              <GameCard
                key={game.id}
                game={game}
                collectionStatus={collectionStatuses[game.id]}
                onCollectionChange={handleCollectionChange}
              />
            ))}
          </div>
        </>
      ) : (
        <EmptyState
          icon="🔍"
          title="Search for games"
          description="Type a game name to search our catalog of 55+ board games."
        />
      )}
      </div>
    </div>
  );
}

export default function DiscoverPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-8"><GridSkeleton /></div>}>
      <DiscoverContent />
    </Suspense>
  );
}
