# Handoff: dontbunk V2 (23 Dec 2026)

**State:** finished on local branch `v2` in `C:\dontbunk-v2`. Pushed to GitHub as `v2` on 23 Dec 2026 for a preview (https://dontbunk-git-v2-tmanchikatla2007gmailcoms-projects.vercel.app). Not merged; the live site is unchanged. Plan and findings: `V2-PLAN.md`.

## Next step
Try the preview on a phone with a real CampX sign-in, then decide whether to merge `v2` into `main`. Before/after sheets: `.v2-review\sheets\` (not in git).

## What changed
- Result card is a printed receipt: a ruler showing now against 75%, ledger lines, a stamp with Share and Refresh.
- Subjects load at once from the timetable when its totals equal CampX's exactly; the slow call is the fallback.
- Questions grouped by day in compact rows. Planner offers the cheapest breaks. "Your bunks" shows habits.
- Share sends a tall picture of the whole receipt: the answer, the ruler, the metrics and "My bunks". Never the student's name or roll number.
- Months swipe, sheets drag closed.
- CampX down or offline: the last result is shown instead of the password form or the browser's error page.
- Text face is Archivo (was Inter).

## Checked
Tests, types, lint, production build. End-to-end against a made-up CampX and database: sign-in, refresh,
CampX down, offline, log-out, signing back in, a refused password. Phone 320-390 px, tablet, desktop, landscape,
light, dark, Christmas and New Year.

## Not checked
- A real CampX sign-in, a real iPhone or Android phone, the share sheet on a phone.

## Decisions
- The yes/no day card and the sign-in page's example were built and then removed at Teja's request; don't add them back unasked.
- A service worker now exists (offline page only; caches no data).
- The last result (a few numbers) is kept in the browser until log-out.

## Key files
- `src/lib/portal/`: `timetable-subjects.ts`, `breaks.ts`, `habits.ts`, `last-result.ts`
- `src/app/portal-sync/`: `ResultCard.tsx`, `HabitsCard.tsx`, `TroubleCard.tsx`
- `src/lib/use-drag.ts`, `src/lib/share-card.ts`, `public/sw.js`, `public/offline/`
