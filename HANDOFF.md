# Handoff: dontbunk V2 (23 Dec 2026)

**State:** finished on local branch `v2` in `C:\dontbunk-v2`. Nothing pushed, deployed or migrated. Plan and findings: `V2-PLAN.md`.

## Next step
Look at the before/after sheets in `.v2-review\sheets\` (not in git), then decide whether to push `v2` for a preview.

## What changed
- Result card is a printed receipt: a ruler showing now against 75%, ledger lines, a stamp with Share and Refresh.
- Day card: yes or no for today and the next day with classes, all of it or some classes.
- Subjects load at once from the timetable when its totals equal CampX's exactly; the slow call is the fallback.
- Questions grouped by day in compact rows. Planner offers the cheapest breaks. "Your bunks" shows habits.
- Sign-in page has a labelled example. Months swipe, sheets drag closed.
- CampX down or offline: the last result is shown instead of the password form or the browser's error page.
- Text face is Archivo (was Inter).

## Checked
Tests, types, lint, production build. End-to-end against a made-up CampX and database: sign-in, refresh,
CampX down, offline, log-out, signing back in, a refused password. Phone 320-390 px, tablet, desktop, landscape,
light, dark, Christmas and New Year.

## Not checked
- A real CampX sign-in, a real iPhone or Android phone, the share sheet on a phone.

## Decisions to confirm
- The day card reverses old backlog item 10 ("no direct answer").
- A service worker now exists (offline page only; caches no data).
- The last result (a few numbers) is kept in the browser until log-out.

## Key files
- `src/lib/portal/`: `day-decision.ts`, `timetable-subjects.ts`, `breaks.ts`, `habits.ts`, `last-result.ts`
- `src/app/portal-sync/`: `ResultCard.tsx`, `DayCard.tsx`, `HabitsCard.tsx`, `TroubleCard.tsx`, `ExampleResult.tsx`
- `src/lib/use-drag.ts`, `src/lib/share-card.ts`, `public/sw.js`, `public/offline/`
