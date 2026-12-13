# Running and maintaining dontbunk

Configuration, deployment and the routine upkeep the site needs each semester.

## Environment variables

Put them in `.env.local` for local work (never commit it). On Vercel, changes apply on the next deploy.

| Variable | Needed | What it does |
| --- | --- | --- |
| `SESSION_SECRET` | Production | Long random string that encrypts the sign-in cookie. Without it, sign-in works for that visit only: the student is asked again next time and the Subjects list isn't available. Changing it signs everyone out. |
| `REMEMBER_SECRET` | Optional | Long random string, different from `SESSION_SECRET`, that encrypts the details kept by "Keep me signed in". Changing it ends every saved sign-in. |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional | The Supabase project that holds `remembered_sign_ins` and `portal_events`. "Keep me signed in" is offered only when these and `REMEMBER_SECRET` are all set. |
| `NEXT_PUBLIC_SITE_URL` | Optional | Public URL for metadata, `robots.txt` and the sitemap. Defaults to `https://dontbunk.vercel.app`. |
| `MAINTENANCE_MODE` | Optional | `on` forces the maintenance notice; `off` lets a deployment through while the switch in code is on. |
| `NEXT_PUBLIC_SHOW_DATA_CHECK` | Optional | `1` shows the "Data check" panel and per-call portal timings, for debugging against the portal. |
| `PORTAL_TIMING_LOG` | Optional | `1` or `true` logs each portal call's status and duration in production (always on in development). |

A quick way to make a secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

## Supabase

Only two features use a database, and both are optional:

- **`remembered_sign_ins`** ([migration 019](../supabase/migrations/019_remembered_sign_ins.sql)): one row per "Keep me signed in", holding a random id and the hash of a one-time token. Reached only through its token-checking functions.
- **`portal_events`** ([migrations 017–018](../supabase/migrations/)): why students get signed out, for diagnostics. Only the cause, the CampX endpoint path, the status and the session's age are written; never roll numbers, tokens or attendance. Writes give up after 3 seconds and never hold up a page.

Apply the migrations in order to your project. Their numbering continues from the earlier Supabase app on the `portal` branch.

## Deployment

The site runs on Vercel in the Mumbai region (`bom1`, set in [`vercel.json`](../vercel.json)). Set `SESSION_SECRET`, and optionally the "Keep me signed in" variables, for both Production and Preview.

Production builds redirect every other address a production deployment answers on (its own URL, the branch and team URLs) to the same path on `dontbunk.vercel.app`, so students only ever use one address. This is `redirects()` in [`next.config.ts`](../next.config.ts), keyed on `VERCEL_ENV=production`. Preview deployments keep their own address.

## Checks

CI ([`.github/workflows/ci.yml`](../.github/workflows/ci.yml)) runs these in order on pushes to `main` and on pull requests. Run them locally before pushing:

```bash
npx next typegen
npm run lint
npm run typecheck
npm test
npm run build
```

## Maintenance switch

[`src/lib/maintenance.ts`](../src/lib/maintenance.ts) turns the whole site off: every page shows "dontbunk will be back soon" and sign-in is refused on the server. To close the site, set `ON_BY_DEFAULT` to `true` and push, or set `MAINTENANCE_MODE=on` on one deployment.

Separately, every portal response is checked against the fields dontbunk reads ([`src/lib/portal/contract.ts`](../src/lib/portal/contract.ts)). If one is missing, has the wrong type, or an endpoint is gone, the student sees a maintenance notice instead of a wrong number, and the server logs which endpoint and field failed, never any student data. Only check fields that are actually read: checking an unused one risks locking students out over a harmless portal change.

## Updating the calendar each semester

The portal is often late to publish holidays, working Saturdays and exam dates. Add them to [`src/lib/portal/calendar-overrides.json`](../src/lib/portal/calendar-overrides.json) and push.

The top-level `holidays` list applies to every semester. Everything else is keyed by CampX semester number. For example:

```json
"holidays": [
  { "name": "Republic Day", "start": "2027-01-26", "end": "2027-01-26" }
],
"4": {
  "start": "2026-11-30",
  "holidays": [],
  "specialSaturdays": [{ "date": "2026-12-19", "copiedWeekday": 5 }],
  "exams": [{ "name": "Mid 1", "start": "2027-01-25", "end": "2027-01-29", "periodsPerDay": 2 }],
  "ignoredSessions": [{ "date": "2026-07-18", "subjectName": "Node JS/React JS/Django", "fromTime": "11:15", "reason": "Portal bug" }]
}
```

- Dates are `YYYY-MM-DD`; `copiedWeekday` is 1 (Monday) to 5 (Friday).
- `start` is the semester's first day. Anything dated before it is ignored, so one semester's entries never carry into the next.
- An exam takes over a holiday on the same day.
- Semester numbers repeat every year, so **move each `start` and the exam weeks on by hand** when a new academic year begins. A `start` more than 210 days old logs a `[calendar] semester N starts ... update it for this year` warning on the server.
- Semester starts and mid-term weeks come from MGIT's published almanacs at [mgit.ac.in/academic-calendar](https://mgit.ac.in/academic-calendar).
- The portal wins once it publishes the same thing, so stale entries are harmless.
