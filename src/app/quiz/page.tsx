"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import type { RatingValue } from "@/types";
import { GameRatingStep } from "./_components/GameRatingStep";
import { PreferenceStep } from "./_components/PreferenceStep";
import { QuizSummary } from "./_components/QuizSummary";
import { SavedQuizEntryCard } from "./_components/SavedQuizEntryCard";

const QUIZ_GAMES = [
  {
    id: 1,
    name: "Catan",
    year: 1995,
    complexity: 2.3,
    description: "Trade resources to build settlements on a modular island",
    thumbnail_url:
      "https://cf.geekdo-images.com/W3Bsga_uLP9kO91gZ7H8yw__thumb/img/8a9HeqFydO7UnHUVQaTCjMBh850=/fit-in/200x150/filters:strip_icc()/pic2419375.jpg",
  },
  {
    id: 2,
    name: "Ticket to Ride",
    year: 2004,
    complexity: 1.9,
    description: "Claim railway routes across North America",
    thumbnail_url:
      "https://cf.geekdo-images.com/ZWJg0dCdrWHxVnc0eFXK8w__thumb/img/g0aac5bSHNDzRlNOEU7RHRrXi8E=/fit-in/200x150/filters:strip_icc()/pic38668.jpg",
  },
  {
    id: 3,
    name: "Pandemic",
    year: 2008,
    complexity: 2.4,
    description: "Cooperatively stop global disease outbreaks",
    thumbnail_url:
      "https://cf.geekdo-images.com/S3ybV1LAp-8sFQ2hm_jZHw__thumb/img/nFtHjInmgXEfO59GDjkxOsYfUZw=/fit-in/200x150/filters:strip_icc()/pic1534148.jpg",
  },
  {
    id: 4,
    name: "Wingspan",
    year: 2019,
    complexity: 2.4,
    description: "Build a bird sanctuary and attract stunning birds",
    thumbnail_url:
      "https://cf.geekdo-images.com/yLZJCVLlIx4c7eJEWUNJ7w__thumb/img/oA5_hRJRvMvTHOYijpAZFLNETgY=/fit-in/200x150/filters:strip_icc()/pic4458123.jpg",
  },
  {
    id: 5,
    name: "Codenames",
    year: 2015,
    complexity: 1.3,
    description: "Give clever one-word clues to guide your team",
    thumbnail_url:
      "https://cf.geekdo-images.com/F_KDEu0GjdClml8N7c8Imw__thumb/img/s1p3R19cKLcpEiWQSJdIXThN2Z8=/fit-in/200x150/filters:strip_icc()/pic2582929.jpg",
  },
  {
    id: 6,
    name: "Gloomhaven",
    year: 2017,
    complexity: 3.9,
    description: "Epic tactical dungeon-crawling RPG campaign",
    thumbnail_url:
      "https://cf.geekdo-images.com/sZYp_3BTDGjh2unaZfZmuA__thumb/img/pItGRMRhqNWI4pYKOqXXGTXU7Ms=/fit-in/200x150/filters:strip_icc()/pic2437871.jpg",
  },
  {
    id: 7,
    name: "7 Wonders",
    year: 2010,
    complexity: 2.3,
    description: "Lead an ancient civilization to glory through card drafting",
    thumbnail_url:
      "https://cf.geekdo-images.com/FS1RE8mSBAbmSxkdb0VtGg__thumb/img/mGxbGa8FBzrKBcqMjCjk2TmCMYs=/fit-in/200x150/filters:strip_icc()/pic860217.jpg",
  },
  {
    id: 8,
    name: "Terraforming Mars",
    year: 2016,
    complexity: 3.2,
    description: "Compete to terraform the Red Planet",
    thumbnail_url:
      "https://cf.geekdo-images.com/wg9oOLcsKvDesSUdZQ4rxw__thumb/img/LMgQWWwHBqcLWbj-bw2rJMNRqRo=/fit-in/200x150/filters:strip_icc()/pic3536616.jpg",
  },
  {
    id: 9,
    name: "Azul",
    year: 2017,
    complexity: 1.8,
    description: "Draft colorful tiles to create beautiful patterns",
    thumbnail_url:
      "https://cf.geekdo-images.com/aPSHiTBC_4xMv_Bv-e79rA__thumb/img/XAQy-3jWHnMlGjhq3DSmzfE1vGE=/fit-in/200x150/filters:strip_icc()/pic3718275.jpg",
  },
  {
    id: 10,
    name: "Scythe",
    year: 2016,
    complexity: 3.4,
    description: "Alternate-history 1920s resource management and combat",
    thumbnail_url:
      "https://cf.geekdo-images.com/7k_nOxpO9OGIjhLq2BvynA__thumb/img/lEkDjKYT3a2VuFmCqkRcv6HuZN8=/fit-in/200x150/filters:strip_icc()/pic3163924.jpg",
  },
];

type QuizOption = { label: string; value: string; desc?: string };

const PLAYER_COUNT_OPTIONS: QuizOption[] = [
  { label: "Solo", value: "1-1" },
  { label: "2 players", value: "2-2" },
  { label: "2-3 players", value: "2-3" },
  { label: "3-4 players", value: "3-4" },
  { label: "4-6 players", value: "4-6" },
  { label: "6+ players", value: "6-99" },
];
const DURATION_OPTIONS: QuizOption[] = [
  { label: "Under 30 min", value: "0-30" },
  { label: "30-60 min", value: "30-60" },
  { label: "1-2 hours", value: "60-120" },
  { label: "2-3 hours", value: "120-180" },
  { label: "3+ hours", value: "180-999" },
];
const COMPLEXITY_OPTIONS: QuizOption[] = [
  { label: "Light", desc: "Easy to learn, quick rules", value: "1-2" },
  { label: "Medium", desc: "Some strategy required", value: "2-3" },
  { label: "Heavy", desc: "Complex rules, deep strategy", value: "3-5" },
];
const THEME_OPTIONS = [
  "Fantasy", "Science Fiction", "Historical", "Horror", "Economic",
  "Nature", "Abstract", "Adventure", "Cooperative", "Party",
];

const STORAGE_KEY = "gamescout_quiz_state";
const DEFAULT_PLAYER_COUNT = PLAYER_COUNT_OPTIONS[3]?.value ?? "3-4";
const DEFAULT_DURATION = DURATION_OPTIONS[2]?.value ?? "60-120";
const DEFAULT_COMPLEXITY = COMPLEXITY_OPTIONS[1]?.value ?? "2-3";

interface QuizState {
  gameRatings: Record<number, RatingValue>;
  playerCount: string;
  duration: string;
  complexity: string;
  themes: string[];
}

interface PersistedQuizState {
  step: number;
  quizState: QuizState;
}

interface SavedQuizAnswer {
  game_id: number | null;
  rating: RatingValue | null;
  preference_key: string | null;
  preference_value: string | null;
}

const LEGACY_PLAYER_COUNT_MAP: Record<string, string> = {
  "1": "1-1",
  "2": "2-2",
  "6+": "6-99",
};

const LEGACY_DURATION_MAP: Record<string, string> = {
  "< 30 min": "0-30",
  "30-60 min": "30-60",
  "1-2 hours": "60-120",
  "2-3 hours": "120-180",
  "3+ hours": "180-999",
};

const LEGACY_COMPLEXITY_MAP: Record<string, string> = {
  Light: "1-2",
  Medium: "2-3",
  Heavy: "3-5",
};

function normalizeQuizState(quizState: QuizState): QuizState {
  return {
    ...quizState,
    playerCount: LEGACY_PLAYER_COUNT_MAP[quizState.playerCount] ?? quizState.playerCount,
    duration: LEGACY_DURATION_MAP[quizState.duration] ?? quizState.duration,
    complexity: LEGACY_COMPLEXITY_MAP[quizState.complexity] ?? quizState.complexity,
  };
}

function loadPersistedState(): PersistedQuizState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedQuizState;
    return {
      ...parsed,
      quizState: normalizeQuizState(parsed.quizState),
    };
  } catch {
    return null;
  }
}

function persistState(step: number, quizState: QuizState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ step, quizState }));
  } catch {
    // localStorage may be unavailable
  }
}

function clearPersistedState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // noop
  }
}

const DEFAULT_QUIZ_STATE: QuizState = {
  gameRatings: {},
  playerCount: "",
  duration: "",
  complexity: "",
  themes: [],
};

function getOptionLabel(options: QuizOption[], value: string): string {
  return options.find((option) => option.value === value)?.label ?? value;
}

function buildQuizStateFromAnswers(answers: SavedQuizAnswer[]): QuizState | null {
  const nextState: QuizState = {
    gameRatings: {},
    playerCount: "",
    duration: "",
    complexity: "",
    themes: [],
  };

  let hasSavedData = false;

  for (const answer of answers) {
    if (answer.game_id && answer.rating) {
      nextState.gameRatings[answer.game_id] = answer.rating;
      hasSavedData = true;
      continue;
    }

    if (!answer.preference_key || !answer.preference_value) continue;

    if (answer.preference_key === "player_count") {
      nextState.playerCount = answer.preference_value;
      hasSavedData = true;
    } else if (answer.preference_key === "duration") {
      nextState.duration = answer.preference_value;
      hasSavedData = true;
    } else if (answer.preference_key === "complexity") {
      nextState.complexity = answer.preference_value;
      hasSavedData = true;
    } else if (answer.preference_key === "themes") {
      nextState.themes = answer.preference_value
        .split(",")
        .map((theme) => theme.trim())
        .filter(Boolean);
      hasSavedData = true;
    }
  }

  return hasSavedData ? normalizeQuizState(nextState) : null;
}

export default function QuizPage() {
  const router = useRouter();
  const persisted = useMemo(() => loadPersistedState(), []);
  const [step, setStep] = useState(persisted?.step ?? 0);
  const [quizState, setQuizState] = useState<QuizState>(persisted?.quizState ?? DEFAULT_QUIZ_STATE);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [imgErrors, setImgErrors] = useState<Record<number, boolean>>({});
  const [hydrated] = useState(() => typeof window !== "undefined");
  const [savedQuizState, setSavedQuizState] = useState<QuizState | null>(null);
  const [checkingSavedQuiz, setCheckingSavedQuiz] = useState(persisted === null);
  const autoAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Persist state on changes (after hydration)
  useEffect(() => {
    if (!hydrated) return;
    persistState(step, quizState);
  }, [step, quizState, hydrated]);

  useEffect(() => {
    return () => {
      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (persisted) {
      return;
    }

    const controller = new AbortController();

    async function loadSavedQuiz() {
      try {
        const res = await fetch("/api/quiz", { signal: controller.signal });
        if (!res.ok) throw new Error("Failed to load saved quiz");
        const data = await res.json();
        const nextSavedState = buildQuizStateFromAnswers(
          (data.answers || []) as SavedQuizAnswer[]
        );
        setSavedQuizState(nextSavedState);
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
        setSavedQuizState(null);
      } finally {
        if (!controller.signal.aborted) {
          setCheckingSavedQuiz(false);
        }
      }
    }

    void loadSavedQuiz();

    return () => controller.abort();
  }, [persisted]);

  const totalSteps = QUIZ_GAMES.length + 4; // 10 games + 4 preference steps
  const currentStep = Math.min(step + 1, totalSteps);
  const progress = Math.round((currentStep / totalSteps) * 100);

  const isGameStep = step < QUIZ_GAMES.length;
  const currentGame = isGameStep ? QUIZ_GAMES[step] : null;
  const prefStep = step - QUIZ_GAMES.length; // 0=players, 1=duration, 2=complexity, 3=themes

  function clearAutoAdvanceTimer() {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  }

  function scheduleNextStep() {
    clearAutoAdvanceTimer();
    autoAdvanceTimerRef.current = setTimeout(() => {
      setStep((currentStep) => currentStep + 1);
      autoAdvanceTimerRef.current = null;
    }, 200);
  }

  function goBack() {
    clearAutoAdvanceTimer();
    setStep((s) => Math.max(0, s - 1));
  }

  function rateGame(gameId: number, rating: RatingValue) {
    setQuizState((prev) => ({
      ...prev,
      gameRatings: { ...prev.gameRatings, [gameId]: rating },
    }));
    scheduleNextStep();
  }

  function toggleTheme(theme: string) {
    setQuizState((prev) => ({
      ...prev,
      themes: prev.themes.includes(theme)
        ? prev.themes.filter((t) => t !== theme)
        : [...prev.themes, theme],
    }));
  }

  async function handleSubmit() {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const gameRatings = Object.entries(quizState.gameRatings).map(
        ([gameId, rating]) => ({ gameId: Number(gameId), rating })
      );

      const preferences = [
        { key: "player_count", value: quizState.playerCount || DEFAULT_PLAYER_COUNT },
        { key: "duration", value: quizState.duration || DEFAULT_DURATION },
        { key: "complexity", value: quizState.complexity || DEFAULT_COMPLEXITY },
        { key: "themes", value: quizState.themes.join(",") },
      ];

      const res = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameRatings, preferences }),
      });

      if (!res.ok) throw new Error("Failed to save quiz results");

      clearPersistedState();
      router.push("/discover?from=quiz");
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  }

  // Don't render until hydrated to avoid flicker with persisted state
  if (!hydrated) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="animate-pulse text-zinc-400">Loading quiz...</div>
      </div>
    );
  }

  if (!persisted && checkingSavedQuiz) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="animate-pulse text-zinc-400">
          Loading saved taste profile...
        </div>
      </div>
    );
  }

  if (!persisted && savedQuizState) {
    return (
      <SavedQuizEntryCard
        quizState={savedQuizState}
        playerCountLabel={getOptionLabel(
          PLAYER_COUNT_OPTIONS,
          savedQuizState.playerCount
        )}
        durationLabel={getOptionLabel(DURATION_OPTIONS, savedQuizState.duration)}
        complexityLabel={getOptionLabel(
          COMPLEXITY_OPTIONS,
          savedQuizState.complexity
        )}
        onUseSaved={() => {
          clearAutoAdvanceTimer();
          setQuizState(savedQuizState);
          setStep(0);
          setSavedQuizState(null);
          setSubmitError(null);
        }}
        onStartFresh={() => {
          clearAutoAdvanceTimer();
          setQuizState(DEFAULT_QUIZ_STATE);
          setStep(0);
          setSavedQuizState(null);
          setSubmitError(null);
          clearPersistedState();
        }}
        onSeeRecommendations={() => router.push("/discover?from=quiz")}
      />
    );
  }

  if (step >= totalSteps) {
    return (
      <QuizSummary
        quizState={quizState}
        quizGames={QUIZ_GAMES}
        playerCountLabel={getOptionLabel(PLAYER_COUNT_OPTIONS, quizState.playerCount)}
        durationLabel={getOptionLabel(DURATION_OPTIONS, quizState.duration)}
        complexityLabel={getOptionLabel(COMPLEXITY_OPTIONS, quizState.complexity)}
        submitting={submitting}
        submitError={submitError}
        onBack={goBack}
        onSubmit={handleSubmit}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Progress bar */}
      <div className="mb-8">
        <div className="flex justify-between text-xs text-zinc-500 mb-2">
          <span>Step {currentStep} of {totalSteps}</span>
          <span>{progress}% complete</span>
        </div>
        <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Quiz progress: step ${currentStep} of ${totalSteps}`}
          />
        </div>
      </div>

      {isGameStep && currentGame ? (
        <GameRatingStep
          game={currentGame}
          selectedRating={quizState.gameRatings[currentGame.id]}
          imgError={imgErrors[currentGame.id] || false}
          onImgError={() =>
            setImgErrors((prev) => ({ ...prev, [currentGame.id]: true }))
          }
          onRate={rateGame}
          onSkip={() => {
            clearAutoAdvanceTimer();
            setStep((s) => s + 1);
          }}
          onBack={goBack}
          showBack={step > 0}
        />
      ) : prefStep === 0 ? (
        <PreferenceStep
          title="How many players do you usually play with?"
          options={PLAYER_COUNT_OPTIONS}
          selectedValue={quizState.playerCount}
          onSelect={(opt) => {
            setQuizState((prev) => ({ ...prev, playerCount: opt }));
            scheduleNextStep();
          }}
          onSkip={() => {
            clearAutoAdvanceTimer();
            setStep((s) => s + 1);
          }}
          onBack={goBack}
          ariaLabel="Player count preference"
          columns={3}
        />
      ) : prefStep === 1 ? (
        <PreferenceStep
          title="How long is your ideal gaming session?"
          options={DURATION_OPTIONS}
          selectedValue={quizState.duration}
          onSelect={(opt) => {
            setQuizState((prev) => ({ ...prev, duration: opt }));
            scheduleNextStep();
          }}
          onSkip={() => {
            clearAutoAdvanceTimer();
            setStep((s) => s + 1);
          }}
          onBack={goBack}
          ariaLabel="Session duration preference"
        />
      ) : prefStep === 2 ? (
        <PreferenceStep
          title="How complex do you like your games?"
          options={COMPLEXITY_OPTIONS}
          selectedValue={quizState.complexity}
          onSelect={(opt) => {
            setQuizState((prev) => ({ ...prev, complexity: opt }));
            scheduleNextStep();
          }}
          onSkip={() => {
            clearAutoAdvanceTimer();
            setStep((s) => s + 1);
          }}
          onBack={goBack}
          ariaLabel="Complexity preference"
        />
      ) : (
        <PreferenceStep
          title="What themes do you enjoy?"
          options={THEME_OPTIONS}
          selectedValue={quizState.themes}
          onSelect={(theme) => toggleTheme(theme)}
          onSkip={() => {
            clearAutoAdvanceTimer();
            setStep((s) => s + 1);
          }}
          onBack={goBack}
          ariaLabel="Select themes you enjoy"
          multiSelect
          columns={2}
        />
      )}
    </div>
  );
}
