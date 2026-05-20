# UI Coverage Report

## Summary

GameScout already covers the core journey well: landing → quiz → recommendations → detail → collection/stats. The audited UI entry points are `/`, `/discover`, `/quiz`, `/collection`, `/stats`, `/games/[id]`, `/privacy`, and `/terms`, backed by REST routes in `src/app/api/*`. No explicit feature-flag system exists; the only environment-based branching found was `NEXT_PUBLIC_BASE_URL` in `src/app/sitemap.ts` and `src/app/robots.ts`.

The highest-value UX gaps are concentrated around capabilities that exist in the backend or data model but are not fully surfaced in the UI: saved quiz recall (`/api/quiz`), category/mechanic filtering (`/api/games`), price-alert management (`/api/price-alerts`), and play-log score capture (`/api/play-logs`).

## Phase 1 — Feature Inventory

### Domain: Entry, Navigation, and Trust
1. Landing page hero, primary CTAs, and value proposition (`src/app/page.tsx`).
2. Top-rated games showcase on the homepage (`src/components/TopGamesShowcase.tsx`).
3. Global desktop/mobile navigation and quiz CTA (`src/components/Navbar.tsx`).
4. Footer links and legal/trust content (`src/app/layout.tsx`, `src/app/privacy/page.tsx`, `src/app/terms/page.tsx`).

### Domain: Personalization and Recommendations
5. Ten-game taste-profile rating flow (`src/app/quiz/page.tsx`, `src/app/quiz/_components/GameRatingStep.tsx`).
6. Preference questions for player count, duration, complexity, and themes (`src/app/quiz/page.tsx`, `src/app/quiz/_components/PreferenceStep.tsx`).
7. Quiz completion summary and recommendation handoff (`src/app/quiz/_components/QuizSummary.tsx`).
8. Saved quiz-answer retrieval API for returning users (`src/app/api/quiz/route.ts`).
9. Personalized recommendation feed with profile summary (`src/app/discover/page.tsx`, `src/app/api/recommendations/route.ts`, `src/lib/recommendations.ts`).

### Domain: Discovery
10. Mood-based browsing (`src/app/discover/page.tsx`, `src/lib/moods.ts`).
11. Text search against the game catalog (`src/app/discover/page.tsx`, `src/app/api/games/route.ts`).
12. Numeric browse filters for players, complexity, and playtime (`src/app/discover/page.tsx`).
13. Category filtering supported by the API (`src/app/api/games/route.ts`).
14. Mechanic filtering supported by the API (`src/app/api/games/route.ts`).
15. Collection actions directly from discovery cards (`src/components/GameCard.tsx`, `src/app/api/collection/route.ts`).

### Domain: Game Detail, Commerce, and Community
16. Game overview, metadata, and similar titles (`src/app/games/[id]/page.tsx`, `src/app/games/[id]/_components/GameHero.tsx`).
17. Collection and wishlist actions from the detail page (`src/app/games/[id]/_components/GameHero.tsx`).
18. Price comparison and active deal surfacing (`src/app/games/[id]/_components/PriceComparison.tsx`, `src/app/api/games/[id]/route.ts`).
19. Deal-alert creation from the detail page (`src/app/games/[id]/_components/PriceComparison.tsx`, `src/app/api/price-alerts/route.ts`).
20. Deal-alert review/edit/remove flows (`src/app/api/price-alerts/route.ts`).
21. Review creation and readback (`src/app/games/[id]/_components/ReviewSection.tsx`, `src/app/api/reviews/route.ts`).
22. Play logging with date, players, winner, rating, score, and notes (`src/app/games/[id]/_components/PlayLogSection.tsx`, `src/app/api/play-logs/route.ts`).

### Domain: Collection and Activity
23. Owned/wishlist shelf management with sorting (`src/app/collection/page.tsx`).
24. Move wishlist item to owned (`src/app/collection/page.tsx`).
25. Collection-side play-log review and deletion (`src/app/collection/page.tsx`, `src/app/api/play-logs/route.ts`).

### Domain: Insights and System
26. Stats summary cards, charts, most-played list, and recent-play table (`src/app/stats/page.tsx`, `src/app/stats/_components/*`).
27. Error, loading, and empty states across top-level routes (`src/app/loading.tsx`, `src/app/error.tsx`, `src/app/not-found.tsx`, route-level loading/error files, `src/components/EmptyState.tsx`).
28. SEO and operational support routes (`src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/api/health/route.ts`).

## Phase 2 — UI Coverage Mapping

| # | Feature | Domain | UI Status | Notes |
| --- | --- | --- | --- | --- |
| 1 | Landing page hero and CTAs | Entry | [COVERED] | Strong first-run entry at `/` with direct links into `/quiz` and `/discover`. |
| 2 | Top-rated showcase | Entry | [COVERED] | Server-rendered discovery teaser on the homepage. |
| 3 | Global navigation | Entry | [COVERED] | Accessible mobile menu, but only exposes Home / Discover / Collection / Stats / Quiz today. |
| 4 | Footer and legal pages | Entry | [COVERED] | Privacy and Terms are reachable from the persistent footer. |
| 5 | Quiz rating flow | Personalization | [COVERED] | Clear single-question flow with progress and skip/back actions. |
| 6 | Preference questions | Personalization | [COVERED] | Structured option cards for player count, duration, complexity, and themes. |
| 7 | Quiz completion summary | Personalization | [COVERED] | Summary card and recommendation CTA exist before redirect. |
| 8 | Saved quiz-answer recall | Personalization | [MISSING] | `GET /api/quiz` exists, but `/quiz` does not surface previously saved answers to returning users. |
| 9 | Personalized recommendations | Personalization | [COVERED] | “For You” tab and profile summary are visible on `/discover`. |
| 10 | Mood browsing | Discovery | [COVERED] | Browse chips map cleanly to the shared mood model in `src/lib/moods.ts`. |
| 11 | Text search | Discovery | [COVERED] | Dedicated Search tab with typed query feedback and empty states. |
| 12 | Numeric browse filters | Discovery | [COVERED] | Players, complexity, and playtime filters are exposed in Browse. |
| 13 | Category filtering | Discovery | [MISSING] | API accepts `category`, but no category control exists in `src/app/discover/page.tsx`. |
| 14 | Mechanic filtering | Discovery | [MISSING] | API accepts `mechanic`, but no mechanic control exists in `src/app/discover/page.tsx`. |
| 15 | Card-level collection actions | Discovery | [COVERED] | Discovery and recommendation cards can add/remove owned/wishlist status. |
| 16 | Game overview and similar titles | Detail | [COVERED] | Detail page covers metadata, taxonomy, and similar-game shelf. |
| 17 | Detail-page collection actions | Detail | [COVERED] | Owned/wishlist/log-play actions are prominent beside the box art. |
| 18 | Price comparison and active deals | Detail | [COVERED] | Retailer snapshots and seeded deals are clearly grouped. |
| 19 | Deal-alert creation | Detail | [PARTIAL] | Users can set an alert, but the success state is shallow and not hydrated on revisit. |
| 20 | Deal-alert management | Detail | [MISSING] | `GET` and `DELETE` exist in `/api/price-alerts`, but there is no route or management surface. |
| 21 | Reviews | Detail | [COVERED] | Read/write reviews are available inline on the game page. |
| 22 | Play logging (including score) | Detail | [PARTIAL] | The API and log readback support `score`, but the modal only captures date/players/winner/rating/notes. |
| 23 | Collection shelf management | Collection | [COVERED] | Tabs, sorting, remove, and add-more affordances are present. |
| 24 | Move wishlist to owned | Collection | [COVERED] | Wishlist cards include a one-click move-to-owned action. |
| 25 | Collection-side play-log review/delete | Collection | [COVERED] | Logs can be viewed and deleted from `/collection`, albeit behind a toggle. |
| 26 | Stats dashboard | Insights | [COVERED] | Summary cards, charts, most-played, and recent plays are all surfaced. |
| 27 | Route-level errors/loading/empty states | System | [COVERED] | Most primary routes provide graceful error/loading/empty-state handling. |
| 28 | Sitemap / robots / health | System | [SYSTEM] | Operational/SEO routes exist, but `health` is intentionally non-UI. |

## Phase 3 — UX Quality Assessment

**#8 — Saved quiz-answer recall** `[MAJOR]`  
Criterion: Edge cases / Discoverability  
Problem: Returning users have durable quiz data in `src/app/api/quiz/route.ts`, but `src/app/quiz/page.tsx` always behaves like a fresh-start flow. There is no way to tell that a saved taste profile exists, no shortcut back to recommendations, and no obvious re-entry path for people returning on a later visit.  
Location: `/quiz`, `src/app/quiz/page.tsx`, `src/app/api/quiz/route.ts`.

**#13/#14 — Category and mechanic filtering** `[MAJOR]`  
Criterion: Consistency / Edge cases  
Problem: Discovery promises rich browsing, and `src/app/api/games/route.ts` already supports `category` and `mechanic`, but `src/app/discover/page.tsx` only surfaces mood plus numeric filters. Users hit a ceiling quickly when a mood chip is too broad, and the API/UI contract is out of sync.  
Location: `/discover`, `src/app/discover/page.tsx`, `src/app/api/games/route.ts`.

**#19 — Deal-alert creation** `[MAJOR]`  
Criterion: Feedback  
Problem: After creating an alert, the detail page only flips to a generic confirmation string inside `src/app/games/[id]/_components/PriceComparison.tsx`. Users cannot see the saved target price/email, cannot tell if an alert already exists when they revisit the same game, and have no edit/remove affordance in context.  
Location: `/games/[id]`, `src/app/games/[id]/page.tsx`, `src/app/games/[id]/_components/PriceComparison.tsx`.

**#20 — Deal-alert management** `[MAJOR]`  
Criterion: Discoverability / Accessibility  
Problem: Deal alerts dead-end after creation. `src/app/api/price-alerts/route.ts` exposes list/delete semantics, but there is no route, nav entry, or collection/stats module where keyboard and touch users can review, update, or remove alerts without drilling back into individual games.  
Location: missing UI route between `src/components/Navbar.tsx` and `/api/price-alerts`; backend lives in `src/app/api/price-alerts/route.ts`.

**#22 — Play logging (score capture)** `[MAJOR]`  
Criterion: Consistency / Accessibility  
Problem: The data model, API validation, list rendering, stats table, and README all acknowledge `score`, but the only authoring surface in `src/app/games/[id]/_components/PlayLogSection.tsx` omits a score input. That makes one tracked field unreachable from the UI and breaks the promise of “log plays with scores and notes.”  
Location: `/games/[id]`, `src/app/games/[id]/page.tsx`, `src/app/games/[id]/_components/PlayLogSection.tsx`, `src/app/api/play-logs/route.ts`.

## Phase 4 — Remediation Plan

**Remediation #1** `[S]`  
Description: Add a dedicated alert-management route that lists active alerts, supports inline editing/removal, and gives the feature a persistent navigation entry so created alerts are not stranded.  
Target component/route: `src/app/alerts/page.tsx`, `src/app/alerts/layout.tsx`, `src/components/Navbar.tsx`.  
UI pattern: management list with editable cards, empty state, and primary-nav destination.

**Remediation #2** `[S]`  
Description: Hydrate existing alert state on the game-detail page, and replace the current one-line confirmation with a status card that shows target price/email plus update/remove actions.  
Target component/route: `src/app/api/games/[id]/route.ts`, `src/app/games/[id]/page.tsx`, `src/app/games/[id]/_components/PriceComparison.tsx`, `src/types/index.ts`.  
UI pattern: in-context status card with inline edit form and destructive secondary action.

**Remediation #3** `[S]`  
Description: Expose category and mechanic controls in Browse, then add active-filter chips and a clear-all affordance so users can understand and unwind narrow-result states.  
Target component/route: `src/app/discover/page.tsx`.  
UI pattern: labeled filter selects plus removable active-filter summary chips.

**Remediation #4** `[S]`  
Description: Surface saved quiz answers before the first quiz step with a returning-user summary card and branching actions to resume/update answers or jump straight back to recommendations.  
Target component/route: `src/app/quiz/page.tsx`, new quiz-side entry component under `src/app/quiz/_components/`.  
UI pattern: returning-user summary card with primary/secondary CTAs.

**Remediation #5** `[XS]`  
Description: Add an optional score field to the play-log modal, wire it through page state and POST payloads, and reset it after successful submission.  
Target component/route: `src/app/games/[id]/page.tsx`, `src/app/games/[id]/_components/PlayLogSection.tsx`.  
UI pattern: optional numeric form control inside the existing modal.

## Phase 5 — Priority Stack Rank

### Quick Wins

| Rank | Remediation | Severity | UI Status | Effort | Why now |
| --- | --- | --- | --- | --- | --- |
| 1 | Remediation #5 — Add play-log score input | [MAJOR] | [PARTIAL] | [XS] | Unblocks a promised field already stored, validated, and displayed elsewhere. |
| 2 | Remediation #2 — Hydrate/edit/remove deal alerts in-context | [MAJOR] | [PARTIAL] | [S] | Fixes the shallow success state on a monetizable flow without introducing a new data model. |
| 3 | Remediation #1 — Add alert-management route + nav | [MAJOR] | [MISSING] | [S] | Turns an orphaned backend capability into a usable lifecycle. |
| 4 | Remediation #4 — Surface saved quiz answers on re-entry | [MAJOR] | [MISSING] | [S] | Gives returning users a visible way back into personalization without retaking the quiz blind. |
| 5 | Remediation #3 — Add category/mechanic filters + clear feedback | [MAJOR] | [MISSING] | [S] | Aligns discovery UI with the already-supported API and improves narrow-search recovery. |

### Full Stack Rank

| Rank | Remediation | Impact | Severity | UI Status | Effort |
| --- | --- | --- | --- | --- | --- |
| 1 | Remediation #1 — Add alert-management route + nav | High | [MAJOR] | [MISSING] | [S] |
| 2 | Remediation #4 — Surface saved quiz answers on re-entry | High | [MAJOR] | [MISSING] | [S] |
| 3 | Remediation #3 — Add category/mechanic filters + clear feedback | High | [MAJOR] | [MISSING] | [S] |
| 4 | Remediation #2 — Hydrate/edit/remove deal alerts in-context | Medium-High | [MAJOR] | [PARTIAL] | [S] |
| 5 | Remediation #5 — Add play-log score input | Medium | [MAJOR] | [PARTIAL] | [XS] |

## Phase B — Implementation Status

### Implemented

- **Remediation #1** — Added a dedicated alert-management route and navigation entry (`src/app/alerts/layout.tsx`, `src/app/alerts/page.tsx`, `src/components/Navbar.tsx`).
- **Remediation #2** — Hydrated active alert state on the game-detail page and added update/remove/manage controls (`src/app/api/games/[id]/route.ts`, `src/app/games/[id]/page.tsx`, `src/app/games/[id]/_components/PriceComparison.tsx`, `src/types/index.ts`).
- **Remediation #3** — Added category/mechanic browse filters, active-filter chips, and clear-all feedback on `/discover` (`src/app/discover/page.tsx`).
- **Remediation #4** — Added a returning-user quiz entry card backed by `GET /api/quiz` (`src/app/quiz/page.tsx`, `src/app/quiz/_components/SavedQuizEntryCard.tsx`).
- **Remediation #5** — Added score capture to the play-log modal and POST payload (`src/app/games/[id]/page.tsx`, `src/app/games/[id]/_components/PlayLogSection.tsx`).
- **Validation-only fixes** — Ignored generated Docusaurus build artifacts in the root ESLint config and updated the documentation homepage to satisfy strict CSS-module typing (`eslint.config.mjs`, `website/src/pages/index.tsx`).

### Deferred

- None.

### Validation

- `npm run check` ✅
- `npm run build` ✅
- Runtime smoke tests ✅ (`/alerts`, `/discover`, `/games/1`, `/api/price-alerts`, `/api/quiz` via `npm run start -- --port 3210`)

## Phase C — Commit Log

Recorded in the final delivery summary.
