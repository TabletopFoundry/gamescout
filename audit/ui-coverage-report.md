# UX Coverage Report

## Summary
Third-pass audit found **five actionable UX remediations** still worth shipping. GameScout already covers the full core loop — landing, quiz, discovery, game detail, collection, alerts, and stats — but there are still gaps in discovery fidelity, browse recovery, landing-page resilience, game-detail contribution ergonomics, and stats retry behavior. Concrete paths are cited in each phase below.

## Phase 1 — Inventory by Domain

### 1. Marketing, navigation, and first-run wayfinding
- Landing hero, highlights, and top-games showcase (`src/app/page.tsx`, `src/components/TopGamesShowcase.tsx`).
- Global navigation, mobile menu, skip link, and footer trust links (`src/components/Navbar.tsx`, `src/app/layout.tsx`).
- Shared fallback routes for missing pages and top-level errors (`src/app/not-found.tsx`, `src/app/error.tsx`).

### 2. Onboarding and taste-profile capture
- Multi-step taste quiz with persisted local resume state and saved-session entry point (`src/app/quiz/page.tsx`, `src/app/quiz/_components/GameRatingStep.tsx`, `src/app/quiz/_components/PreferenceStep.tsx`, `src/app/quiz/_components/SavedQuizEntryCard.tsx`, `src/app/quiz/_components/QuizSummary.tsx`).
- Quiz persistence API (`src/app/api/quiz/route.ts`).

### 3. Discovery and browse refinement
- Personalized recommendations and taste-summary header (`src/app/discover/page.tsx`, `src/app/api/recommendations/route.ts`, `src/lib/recommendations.ts`).
- Mood browsing plus structured browse filters (`src/app/discover/page.tsx`, `src/app/api/games/route.ts`, `src/lib/moods.ts`).
- Catalog search and reusable game cards (`src/app/discover/page.tsx`, `src/components/GameCard.tsx`).

### 4. Game detail and contribution flows
- Detail hero, collection actions, pricing, deals, reviews, play logs, and similar games (`src/app/games/[id]/page.tsx`, `src/app/games/[id]/_components/GameHero.tsx`, `src/app/games/[id]/_components/PriceComparison.tsx`, `src/app/games/[id]/_components/ReviewSection.tsx`, `src/app/games/[id]/_components/PlayLogSection.tsx`).
- Detail APIs for game data, reviews, and play logs (`src/app/api/games/[id]/route.ts`, `src/app/api/reviews/route.ts`, `src/app/api/play-logs/route.ts`).

### 5. Collection, alerts, stats, and trust surfaces
- Collection management and collection-side recent play history (`src/app/collection/page.tsx`, `src/app/api/collection/route.ts`, `src/app/api/play-logs/route.ts`).
- Price alert management (`src/app/alerts/page.tsx`, `src/app/api/price-alerts/route.ts`).
- Stats dashboard and chart/table subcomponents (`src/app/stats/page.tsx`, `src/app/stats/_components/StatsCharts.tsx`, `src/app/stats/_components/RecentPlaysTable.tsx`).
- Privacy and terms (`src/app/privacy/page.tsx`, `src/app/terms/page.tsx`).

## Phase 2 — Coverage Table

| Surface | Primary paths | UI coverage | Notes |
| --- | --- | --- | --- |
| Landing hero and navigation | `src/app/page.tsx`, `src/components/Navbar.tsx` | [COVERED] | Entry-point CTA, browse CTA, and responsive navigation are in place. |
| Top-games showcase | `src/app/page.tsx`, `src/components/TopGamesShowcase.tsx` | [PARTIAL] | The section exists, but the current fallback is an empty grid when the query fails or returns no games. |
| Taste-profile quiz | `src/app/quiz/page.tsx`, `src/app/quiz/_components/*` | [COVERED] | Quiz progression, persistence, and summary are all surfaced. |
| Personalized recommendations | `src/app/discover/page.tsx`, `src/app/api/recommendations/route.ts` | [COVERED] | Recommendation loading and profile summary are exposed in UI. |
| Browse moods + structured filters | `src/app/discover/page.tsx`, `src/app/api/games/route.ts`, `src/lib/moods.ts` | [PARTIAL] | Browse controls are rich, but one mood constraint is ignored and bootstrap failures are currently invisible to users. |
| Search | `src/app/discover/page.tsx` | [COVERED] | Search has debounced fetching and clear empty states. |
| Game detail browsing and pricing | `src/app/games/[id]/page.tsx`, `src/app/games/[id]/_components/PriceComparison.tsx` | [COVERED] | Detail page covers pricing, deals, collection actions, and similar titles. |
| Game-detail reviews and play logs | `src/app/games/[id]/_components/ReviewSection.tsx`, `src/app/games/[id]/_components/PlayLogSection.tsx` | [PARTIAL] | Contribution UIs exist, but they are still click-first instead of semantic form-first. |
| Collection management | `src/app/collection/page.tsx`, `src/components/GameCard.tsx` | [COVERED] | Shelf management, retry flows, and recent-play peek are present. |
| Alerts management | `src/app/alerts/page.tsx`, `src/app/api/price-alerts/route.ts` | [COVERED] | Alert list, editing, and deletion flows are exposed with forms. |
| Stats dashboard | `src/app/stats/page.tsx`, `src/app/stats/_components/*` | [PARTIAL] | Charts and summaries render well, but the error recovery path still forces a full page reload. |
| Privacy and terms | `src/app/privacy/page.tsx`, `src/app/terms/page.tsx` | [COVERED] | Trust and disclosure pages are present and aligned with current alert-email behavior. |

## Phase 3 — Quality Severities

| Area | Severity | Findings |
| --- | --- | --- |
| Discover mood fidelity | [MAJOR] | `MoodFilter` supports `minPlaytime`, but the browse-page mood filter never applies it. Longer-session moods like Deep Strategy and Epic Adventure can therefore surface shorter titles than the curated label implies (`src/lib/moods.ts`, `src/app/discover/page.tsx`). |
| Discover bootstrap recovery | [MEDIUM] | Browse filter-option loading and collection-status hydration currently fail into `console.error(...)` only. Users get no explanation when category/mechanic selects stay sparse or saved owned/wishlist indicators fail to hydrate (`src/app/discover/page.tsx`). |
| Landing showcase resilience | [MEDIUM] | Home-page data loading intentionally swallows DB failures and `TopGamesShowcase` renders nothing for an empty array, leaving a dead “Top Rated Games” section with no replacement guidance (`src/app/page.tsx`, `src/components/TopGamesShowcase.tsx`). |
| Game-detail contribution ergonomics | [MEDIUM] | Review and play-log composers rely on click handlers rather than semantic forms. They work, but the current structure is weaker for keyboard-first submission and field guidance than the alert editors already shipped elsewhere (`src/app/games/[id]/_components/ReviewSection.tsx`, `src/app/games/[id]/_components/PlayLogSection.tsx`). |
| Stats recovery flow | [MEDIUM] | The stats page error state retries via `window.location.reload()`, which resets the full route instead of retrying the failed data requests in-place (`src/app/stats/page.tsx`). |

## Phase 4 — Remediations with Effort

| ID | Remediation | Paths | Effort |
| --- | --- | --- | --- |
| R1 | Honor `minPlaytime` when applying mood filters so curated browse moods match their labels. | `src/app/discover/page.tsx`, `src/lib/moods.ts` | S |
| R2 | Surface discover bootstrap failures with user-visible guidance and retry actions for filter options / collection-status sync. | `src/app/discover/page.tsx` | M |
| R3 | Add a first-run fallback state for the top-games showcase instead of leaving the section blank when data is unavailable. | `src/app/page.tsx`, `src/components/TopGamesShowcase.tsx` | XS |
| R4 | Convert the game-detail review and play-log composers to semantic forms with clearer helper copy and keyboard-friendly submission. | `src/app/games/[id]/_components/ReviewSection.tsx`, `src/app/games/[id]/_components/PlayLogSection.tsx` | M |
| R5 | Replace stats-page hard refresh retry with an in-place reload flow that preserves the current route context. | `src/app/stats/page.tsx` | S |

No other actionable UX items surfaced in this pass beyond the five remediations above.

## Phase 5 — Stack Rank + Quick Wins

### Stack Rank
1. **R1 — Discover mood fidelity**: directly affects browse trust because curated mood chips can return titles that do not satisfy their own minimum-length intent.
2. **R2 — Discover bootstrap recovery**: users currently get silent degradations in one of the highest-traffic surfaces.
3. **R4 — Semantic game-detail contribution forms**: improves contribution completion and accessibility on reviews/play logs.
4. **R5 — In-place stats retry**: avoids unnecessary full-page resets on recoverable data failures.
5. **R3 — Top-games showcase fallback**: small effort, but it removes a blank landing-page dead zone.

### Quick Wins
1. Apply `minPlaytime` inside the mood-filter post-processing path.
2. Promote discover bootstrap failures from console-only to retryable UI notices.
3. Render a lightweight CTA fallback when the top-games showcase is empty.
4. Wrap review and play-log composers in semantic `<form>` elements.
5. Retry stats data in-place instead of forcing `window.location.reload()`.

## Implementation Status

| ID | Status | Notes |
| --- | --- | --- |
| R1 | Implemented | Mood-based discover filtering now respects `minPlaytime`, so longer-session moods stop surfacing undersized sessions (`src/app/discover/page.tsx`). |
| R2 | Implemented | Discover now surfaces retryable notices when browse filter options or saved collection indicators fail to bootstrap (`src/app/discover/page.tsx`). |
| R3 | Implemented | The landing-page showcase now renders a real fallback message with recovery CTAs instead of collapsing to an empty section (`src/components/TopGamesShowcase.tsx`). |
| R4 | Implemented | Review and play-log contribution panels now use semantic forms, helper copy, and keyboard-friendly submit/cancel behavior (`src/app/games/[id]/_components/ReviewSection.tsx`, `src/app/games/[id]/_components/PlayLogSection.tsx`). |
| R5 | Implemented | The stats page now retries its data requests in-place instead of forcing a full browser refresh (`src/app/stats/page.tsx`). |
