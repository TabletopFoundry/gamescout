# UX Coverage Report

## Summary
Fourth-pass audit found **five fresh UX remediations** still worth shipping after the first three passes. GameScout's main loop is solid, but there are still gaps in mobile navigation state handling, loading-state truthfulness on management dashboards, quiz progress accuracy, stats-story accuracy, and destructive alert removal safety. Concrete paths are cited throughout.

## Phase 1 — Inventory by Domain

### 1. Global shell, navigation, and first-run entry points
- Shared layout shell, skip link, and footer trust links (`src/app/layout.tsx`).
- Global navigation and mobile menu behavior (`src/components/Navbar.tsx`).
- Marketing landing page and top-games showcase (`src/app/page.tsx`, `src/components/TopGamesShowcase.tsx`).

### 2. Onboarding and taste-profile capture
- Quiz controller, persistence, and saved-profile entry point (`src/app/quiz/page.tsx`).
- Rating, preference, saved-state, and summary steps (`src/app/quiz/_components/GameRatingStep.tsx`, `src/app/quiz/_components/PreferenceStep.tsx`, `src/app/quiz/_components/SavedQuizEntryCard.tsx`, `src/app/quiz/_components/QuizSummary.tsx`).
- Quiz persistence API (`src/app/api/quiz/route.ts`).

### 3. Discovery, collection, and alerts workflows
- Discover tabs, browse filters, and search (`src/app/discover/page.tsx`, `src/app/api/games/route.ts`, `src/lib/moods.ts`).
- Reusable card interactions and shelf toggles (`src/components/GameCard.tsx`).
- Collection and alerts management dashboards (`src/app/collection/page.tsx`, `src/app/alerts/page.tsx`, `src/app/api/collection/route.ts`, `src/app/api/price-alerts/route.ts`).

### 4. Game-detail conversion surfaces
- Game-detail shell, collection actions, mutation feedback, and confirmation flows (`src/app/games/[id]/page.tsx`, `src/app/games/[id]/_components/GameHero.tsx`).
- Pricing, alert management, reviews, and play logs (`src/app/games/[id]/_components/PriceComparison.tsx`, `src/app/games/[id]/_components/ReviewSection.tsx`, `src/app/games/[id]/_components/PlayLogSection.tsx`).
- Game-detail API payload (`src/app/api/games/[id]/route.ts`).

### 5. Stats, recovery, and supporting empty states
- Stats controller and derived datasets (`src/app/stats/page.tsx`).
- Summary cards, charts, and recent-play table (`src/app/stats/_components/SummaryCards.tsx`, `src/app/stats/_components/StatsCharts.tsx`, `src/app/stats/_components/RecentPlaysTable.tsx`).
- Shared empty/error surfaces (`src/components/EmptyState.tsx`, `src/app/error.tsx`, `src/app/not-found.tsx`).

## Phase 2 — Coverage Table

| Surface | Primary paths | UI coverage | Notes |
| --- | --- | --- | --- |
| Global navigation + shell | `src/app/layout.tsx`, `src/components/Navbar.tsx` | [PARTIAL] | Core nav exists, but mobile menu state is not fully tied to route changes / page scroll. |
| Landing + showcase | `src/app/page.tsx`, `src/components/TopGamesShowcase.tsx` | [COVERED] | Hero, trust messaging, and showcase fallbacks are in place. |
| Quiz funnel | `src/app/quiz/page.tsx`, `src/app/quiz/_components/*` | [PARTIAL] | Quiz steps are polished, but the progress meter understates completion. |
| Discover browse/search | `src/app/discover/page.tsx`, `src/app/api/games/route.ts` | [COVERED] | Discover has strong filter, retry, and empty-state handling after prior passes. |
| Collection management | `src/app/collection/page.tsx`, `src/app/api/collection/route.ts` | [PARTIAL] | Shelf actions work, but initial KPIs flash false-zero counts before data arrives. |
| Alerts management | `src/app/alerts/page.tsx`, `src/app/api/price-alerts/route.ts` | [PARTIAL] | CRUD is solid, but the dashboard summary also flashes false-zero metrics while loading. |
| Game-detail commerce + contribution | `src/app/games/[id]/page.tsx`, `src/app/games/[id]/_components/*` | [PARTIAL] | Collection, reviews, logs, and alerts are all present, but alert removal is still one-click destructive here. |
| Stats dashboard | `src/app/stats/page.tsx`, `src/app/stats/_components/*` | [PARTIAL] | Visual coverage is strong, but one summary and one chart tell a slightly inaccurate story today. |
| Shared recovery / trust surfaces | `src/app/error.tsx`, `src/app/not-found.tsx`, `src/components/EmptyState.tsx` | [COVERED] | Recovery affordances are present and consistent in most routes. |

## Phase 3 — Quality Severities

| Area | Severity | Findings |
| --- | --- | --- |
| Mobile navigation continuity | [MEDIUM] | The mobile menu is controlled in `src/components/Navbar.tsx`, but it is not explicitly reset on pathname changes initiated outside the drawer and it does not lock background scroll while open. That makes the shell feel “stuck” on small screens during route transitions. |
| Dashboard loading truthfulness | [MEDIUM] | `src/app/collection/page.tsx` and `src/app/alerts/page.tsx` render real-looking counts before data resolves, so owned/wishlist and active-alert KPIs briefly read as zero even when the user has data. |
| Quiz completion feedback | [MEDIUM] | `src/app/quiz/page.tsx` calculates progress from the zero-based step index, so question one starts at 0% and the visible progress meter never reaches a user-facing 100% state before handoff to `src/app/quiz/_components/QuizSummary.tsx`. |
| Stats story accuracy | [MAJOR] | `src/app/stats/page.tsx` computes “Avg Play Rating” from only the most recent 10 rated logs, while `src/app/stats/_components/StatsCharts.tsx` plots recent ratings newest-to-oldest. The dashboard therefore implies a full-history average and a forward-moving trend that the current data prep does not actually represent. |
| Detail-page destructive alert removal | [MEDIUM] | The alerts dashboard confirms removals (`src/app/alerts/page.tsx`), but the detail-page alert controls call deletion directly from `src/app/games/[id]/_components/PriceComparison.tsx` via `src/app/games/[id]/page.tsx`. That inconsistency makes an easy mis-click too costly. |

## Phase 4 — Remediations with Effort

| ID | Remediation | Paths | Effort |
| --- | --- | --- | --- |
| R1 | Close the mobile drawer on route changes and lock background scroll while it is open so the shell behaves predictably on small screens. | `src/components/Navbar.tsx` | S |
| R2 | Replace false-zero loading KPIs with loading-aware copy / placeholders on the collection and alerts dashboards. | `src/app/collection/page.tsx`, `src/app/alerts/page.tsx` | S |
| R3 | Make quiz progress reflect the current step and visibly land at 100% on the completion screen. | `src/app/quiz/page.tsx`, `src/app/quiz/_components/QuizSummary.tsx` | XS |
| R4 | Align stats summary + recent-ratings trend with the actual history by averaging all rated plays and plotting the recent line chart oldest-to-newest with clearer scope copy. | `src/app/stats/page.tsx`, `src/app/stats/_components/SummaryCards.tsx`, `src/app/stats/_components/StatsCharts.tsx` | M |
| R5 | Add confirmation to detail-page alert deletion so destructive pricing actions match the rest of the app. | `src/app/games/[id]/page.tsx`, `src/app/games/[id]/_components/PriceComparison.tsx` | S |

No other fresh UX issues rose above the remediation threshold in this pass.

## Phase 5 — Stack Rank + Quick Wins

### Stack Rank
1. **R4 — Stats story accuracy**: the dashboard currently tells the wrong story with real user data.
2. **R2 — Dashboard loading truthfulness**: false-zero KPI flashes undermine trust in two high-frequency management screens.
3. **R1 — Mobile navigation continuity**: shell reliability matters on every small-screen visit.
4. **R5 — Detail-page destructive alert removal**: consistent confirmation is a fast win with clear safety benefits.
5. **R3 — Quiz completion feedback**: small change, high visibility for first-run users.

### Quick Wins
1. Use pathname-driven effects to close the mobile drawer and restore scrolling.
2. Swap KPI counts to loading placeholders until collection / alert data lands.
3. Derive quiz progress from the current step instead of the zero-based index.
4. Compute average rating from the full rated-log set and reverse the recent trend into chronological order.
5. Gate detail-page alert removal behind a confirmation dialog.

## Implementation Status

| ID | Status | Notes |
| --- | --- | --- |
| R1 | Implemented | The mobile drawer now closes on route changes, releases scroll lock correctly, and exposes an explicit `aria-controls` relationship for the drawer trigger (`src/components/Navbar.tsx`). |
| R2 | Implemented | Collection and alerts now avoid false-zero KPI flashes by switching to loading-aware subtitle, tab-count, and summary-card states until data resolves (`src/app/collection/page.tsx`, `src/app/alerts/page.tsx`). |
| R3 | Implemented | Quiz progress now reflects the visible step count and the completion screen carries an explicit 100% state for first-run clarity (`src/app/quiz/page.tsx`, `src/app/quiz/_components/QuizSummary.tsx`). |
| R4 | Implemented | Stats now averages every rated play and the recent-ratings chart is explicitly chronological, so the dashboard copy matches the underlying history (`src/app/stats/page.tsx`, `src/app/stats/_components/SummaryCards.tsx`, `src/app/stats/_components/StatsCharts.tsx`). |
| R5 | Implemented | Detail-page price-alert removal now uses the same confirmation pattern as the rest of the app before deleting a saved alert (`src/app/games/[id]/page.tsx`, `src/app/games/[id]/_components/PriceComparison.tsx`). |
