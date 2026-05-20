# UX Coverage Report

## Summary
GameScout currently covers the full core journey: landing, quiz-driven personalization, discovery, game detail exploration, collection tracking, price alerts, and stats. This audit found **five actionable UX items** in the current codebase — not a no-op pass — concentrated in quiz reliability, discovery filter accuracy, collection error recovery, price-alert input ergonomics, and trust-copy polish. No runtime UX feature-flag system was found; the only environment-driven branch in scope is `NEXT_PUBLIC_BASE_URL` in `src/app/robots.ts` and `src/app/sitemap.ts`.

## Phase 1 — Feature Inventory by Domain

### 1. Marketing, navigation, and wayfinding
- Landing hero, top-games showcase, feature highlights, and primary CTAs (`src/app/page.tsx`, `src/components/TopGamesShowcase.tsx`).
- Global navigation, mobile menu, skip link, and legal footer (`src/components/Navbar.tsx`, `src/app/layout.tsx`).

### 2. Personalization and onboarding
- Taste profile quiz with saved local state and resume-from-session entry (`src/app/quiz/page.tsx`, `src/app/quiz/_components/QuizSummary.tsx`, `src/app/quiz/_components/SavedQuizEntryCard.tsx`).
- Quiz persistence and restore API (`src/app/api/quiz/route.ts`).

### 3. Discovery and recommendation browsing
- Personalized recommendations with profile summary (`src/app/discover/page.tsx`, `src/app/api/recommendations/route.ts`).
- Browse filters for mood, players, complexity, playtime, category, and mechanic (`src/app/discover/page.tsx`, `src/app/api/games/route.ts`, `src/lib/moods.ts`).
- Free-text catalog search and game cards (`src/app/discover/page.tsx`, `src/components/GameCard.tsx`).

### 4. Game detail engagement
- Full game detail page with hero, prices, deals, reviews, play logs, and similar games (`src/app/games/[id]/page.tsx`, `src/app/games/[id]/_components/*`).
- Detail APIs for games, reviews, and play logs (`src/app/api/games/[id]/route.ts`, `src/app/api/reviews/route.ts`, `src/app/api/play-logs/route.ts`).

### 5. Collection, alerts, and insights
- Owned/wishlist collection management plus recent-play peek (`src/app/collection/page.tsx`, `src/app/api/collection/route.ts`, `src/app/api/play-logs/route.ts`).
- Dedicated alert-management surface (`src/app/alerts/page.tsx`, `src/app/api/price-alerts/route.ts`).
- Stats dashboard with summary cards, charts, and recent plays (`src/app/stats/page.tsx`, `src/app/stats/_components/*`).

### 6. Trust, legal, and operations
- Privacy and terms pages (`src/app/privacy/page.tsx`, `src/app/terms/page.tsx`).
- SEO/supporting routes (`src/app/robots.ts`, `src/app/sitemap.ts`).
- Health endpoint with no in-app UI by design (`src/app/api/health/route.ts`).

## Phase 2 — UI Coverage

| # | Feature | Domain | UI Status | Notes |
| --- | --- | --- | --- | --- |
| 1 | Landing hero, nav, and top-games showcase | Marketing | [COVERED] | Strong entry path from `/` into quiz and discovery (`src/app/page.tsx`, `src/components/Navbar.tsx`). |
| 2 | Taste profile quiz and saved-session resume | Personalization | [PARTIAL] | The flow exists, but quiz fallback values and delayed step transitions need polish (`src/app/quiz/page.tsx`, `src/app/api/quiz/route.ts`, `src/lib/recommendations.ts`). |
| 3 | Personalized recommendations tab | Discovery | [COVERED] | Recommendation surfacing is present and tied to quiz output (`src/app/discover/page.tsx`, `src/app/api/recommendations/route.ts`). |
| 4 | Browse filters (mood + structured filters) | Discovery | [PARTIAL] | The UI is rich, but current playtime filtering does not fully match the "Max Playtime" promise (`src/app/discover/page.tsx`, `src/app/api/games/route.ts`). |
| 5 | Free-text catalog search | Discovery | [COVERED] | Search is exposed directly in the Discover tab and renders into the same card system (`src/app/discover/page.tsx`). |
| 6 | Game detail, reviews, play logs, and similar games | Engagement | [COVERED] | The detail page exposes the full per-game loop end to end (`src/app/games/[id]/page.tsx`, `src/app/games/[id]/_components/*`). |
| 7 | Price comparison and alert creation | Commerce | [PARTIAL] | Alerts are exposed on detail pages and on `/alerts`, but editing is still click-first rather than form-first (`src/app/games/[id]/_components/PriceComparison.tsx`, `src/app/alerts/page.tsx`). |
| 8 | Collection shelf management | Library | [PARTIAL] | Collection tabs, sorting, and mutations exist, but load failures currently degrade into weak recovery states (`src/app/collection/page.tsx`, `src/app/api/collection/route.ts`). |
| 9 | Recent play history management | Library | [PARTIAL] | Play-log peek exists inside collection, but fetch failures are not currently handled with user-visible recovery (`src/app/collection/page.tsx`, `src/app/api/play-logs/route.ts`). |
| 10 | Stats dashboard | Insights | [COVERED] | Summary cards, charts, and recent plays are all present (`src/app/stats/page.tsx`, `src/app/stats/_components/*`). |
| 11 | Privacy and terms | Trust | [PARTIAL] | Legal coverage exists, but privacy copy trails current alert-email behavior (`src/app/privacy/page.tsx`, `src/app/terms/page.tsx`). |
| 12 | Health check / robots / sitemap | Ops & SEO | [NONE] | Intentional API/metadata-only surfaces; no user-facing UI is needed (`src/app/api/health/route.ts`, `src/app/robots.ts`, `src/app/sitemap.ts`). |

## Phase 3 — UX Quality Review

| Surface | Status | Severity | Findings |
| --- | --- | --- | --- |
| Home, nav, and basic wayfinding | [COVERED] | [MINOR] | Core navigation and CTA placement are solid. The only new polish item here is helper-text contrast in shared shell/error surfaces (`src/app/layout.tsx`, `src/app/error.tsx`, `src/app/discover/error.tsx`, `src/app/stats/error.tsx`, `src/app/games/[id]/error.tsx`). |
| Quiz funnel and persistence | [PARTIAL] | [MAJOR] | Quiz submission still falls back to an obsolete `30-90` duration range that is not present in the current UI option set, and the stepper uses delayed auto-advance timers that are not explicitly cleared before competing navigation changes (`src/app/quiz/page.tsx`, `src/lib/recommendations.ts`). |
| Discovery browse filters | [PARTIAL] | [MAJOR] | The playtime filter is labeled as a maximum duration, but current logic checks the lower bound of game duration ranges instead of the upper bound, so users can still receive games that run longer than the selected cap (`src/app/discover/page.tsx`, `src/app/api/games/route.ts`). |
| Collection and play-log management | [PARTIAL] | [MAJOR] | Initial collection loads and the play-log peek currently fail quietly into console-only handling, leaving users with empty-or-quiet states instead of retryable recovery UI (`src/app/collection/page.tsx`). |
| Price alerts | [PARTIAL] | [MAJOR] | Alert creation/editing is exposed in the right places, but the current inputs are still optimized for click submission instead of semantic form submission, especially on the game-detail panel (`src/app/games/[id]/_components/PriceComparison.tsx`, `src/app/alerts/page.tsx`). |
| Stats and deeper engagement surfaces | [COVERED] | [MINOR] | No new structural gaps surfaced in stats, reviews, or play-log display. The remaining quality work is mostly shared contrast/supporting-copy polish rather than missing capability (`src/app/stats/page.tsx`, `src/app/stats/_components/*`, `src/app/games/[id]/_components/*`). |
| Privacy / trust copy | [PARTIAL] | [MINOR] | The privacy page still reads like the app never stores contact info, even though price alerts allow optional email capture and management (`src/app/privacy/page.tsx`, `src/app/api/price-alerts/route.ts`). |

## Phase 4 — Remediation Plan

| ID | Remediation | Scope | Effort |
| --- | --- | --- | --- |
| R1 | Replace stale quiz duration fallbacks with a valid current option and clear pending auto-advance timers before competing step changes. | `src/app/quiz/page.tsx`, `src/lib/recommendations.ts` | S |
| R2 | Make playtime filtering honor the user-visible max-duration promise across browse filters and mood filtering. | `src/app/discover/page.tsx`, `src/app/api/games/route.ts` | S |
| R3 | Add explicit user-visible error + retry handling for collection and collection-side play-log loads. | `src/app/collection/page.tsx` | M |
| R4 | Convert price-alert editing surfaces to semantic forms with keyboard-friendly submission and explicit field labeling. | `src/app/games/[id]/_components/PriceComparison.tsx`, `src/app/alerts/page.tsx` | S |
| R5 | Raise the contrast of helper text in shared shell/error states and refresh privacy copy to match optional alert-email storage. | `src/app/layout.tsx`, `src/app/error.tsx`, `src/app/discover/error.tsx`, `src/app/stats/error.tsx`, `src/app/games/[id]/error.tsx`, `src/app/privacy/page.tsx` | XS |

No other new actionable items surfaced in this pass beyond the five remediations above.

## Phase 5 — Priority Stack Rank

1. **R2 — Fix max-playtime semantics in Discover**: directly impacts recommendation trust and browse correctness.
2. **R1 — Align quiz defaults and step timing**: prevents incorrect saved preferences and flaky progression feel in the onboarding funnel.
3. **R3 — Add collection/play-log recovery UI**: avoids silent failure modes in one of the highest-frequency return surfaces.
4. **R4 — Make alert forms semantic and keyboard-friendly**: improves completion quality for a revenue-adjacent flow with low implementation cost.
5. **R5 — Refresh trust copy + helper contrast**: small polish, but it improves clarity and perceived product quality immediately.

### Quick Wins — Top 5
1. Change stale quiz duration fallback to a current range.
2. Swap playtime filtering to use the game range upper bound.
3. Add retry states to collection and collection-side play logs.
4. Wrap price-alert editors in real forms.
5. Tighten privacy/footer/error helper copy and contrast.

## Implementation Status

All five remediations from this pass were implemented in Phase B and validated with `npm run check` and `npm run build`.

| ID | Status | Notes |
| --- | --- | --- |
| R1 | Implemented | Quiz defaults now use current option values, and pending auto-advance timers are cleared before back/skip/resume transitions (`src/app/quiz/page.tsx`, `src/lib/recommendations.ts`). |
| R2 | Implemented | Browse and mood playtime filters now honor the selected maximum duration using the game range upper bound (`src/app/discover/page.tsx`, `src/app/api/games/route.ts`). |
| R3 | Implemented | Collection and collection-side play-log fetch failures now render visible recovery states with retry actions (`src/app/collection/page.tsx`). |
| R4 | Implemented | Alert editors now use semantic forms, explicit labels, and keyboard-friendly submit/cancel behavior (`src/app/games/[id]/_components/PriceComparison.tsx`, `src/app/alerts/page.tsx`). |
| R5 | Implemented | Helper-text contrast was raised in shared shell/error states, and privacy copy now discloses optional alert-email storage (`src/app/layout.tsx`, `src/app/error.tsx`, `src/app/discover/error.tsx`, `src/app/stats/error.tsx`, `src/app/games/[id]/error.tsx`, `src/app/privacy/page.tsx`). |
