<a href="https://dontbunk.vercel.app">
  <img src="public/og-card.png" alt="dontbunk: Can I bunk today? Check your safe bunk count in seconds." width="100%">
</a>

<p align="center">
  <a href="https://dontbunk.vercel.app"><strong>dontbunk.vercel.app</strong></a>
  ·
  <a href="docs/calculation.md">How it calculates</a>
  ·
  <a href="docs/security.md">Security</a>
</p>

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-111?logo=nextdotjs">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-111?logo=react">
  <img alt="Hosted on Vercel" src="https://img.shields.io/badge/hosted%20on-Vercel-111?logo=vercel">
</p>

**dontbunk** tells MGIT students how many more classes they can skip and still finish the semester at 75% attendance, the college minimum. Sign in once with your CampX roll number and password; dontbunk reads your real attendance and timetable from the portal and does the maths, down to the period.

It's built for a phone, between classes: the answer is the first thing on the screen.

> [!NOTE]
> dontbunk is an independent student project. It isn't made or endorsed by MGIT or CampX, and it reads the portal through an unofficial API.

## What it shows

<table>
  <tr>
    <td width="33%"><img src="docs/screenshots/sign-in.png" alt="Sign-in card with an example result under it"></td>
    <td width="33%"><img src="docs/screenshots/result.png" alt="Result card: 79 periods you can bunk and still finish at 75%"></td>
    <td width="33%"><img src="docs/screenshots/recovery.png" alt="Recovery card: 204 periods in a row to get back to 75%, back on Mon 8 Feb"></td>
  </tr>
  <tr>
    <td><b>One sign-in.</b> Your CampX roll number and password, nothing else.</td>
    <td><b>Your bunk budget.</b> Periods you can still miss, full days off and bunks per week.</td>
    <td><b>Below 75%?</b> How many classes in a row get you back, and by which date.</td>
  </tr>
  <tr>
    <td width="33%"><img src="docs/screenshots/planner.png" alt="Planner: 81 periods to bunk, a month calendar and the cheapest breaks ahead"></td>
    <td width="33%"><img src="docs/screenshots/subjects.png" alt="Per-subject attendance, three subjects below 75%"></td>
    <td width="33%"><img src="docs/screenshots/result-dark.png" alt="The result card in the dark theme"></td>
  </tr>
  <tr>
    <td><b>Planner.</b> Plan days away or single classes and see where you'd finish.</td>
    <td><b>Subjects.</b> Each subject against 75%, the ones below it first.</td>
    <td><b>Light and dark.</b> Follows your phone, with a switch in the header.</td>
  </tr>
</table>

**Can I bunk tomorrow?** A straight yes or no for today and your next day with classes, and what it costs.

There's also a semester calendar with your attendance marks, holidays, exams and working Saturdays (tap a day for its classes), and on a phone dontbunk can be added to the home screen like an app.

Screenshots use a made-up student from the built-in [dev states page](#working-on-the-ui).

## Why the number can be trusted

- **Exact counts.** It works from the portal's raw held and attended periods, never its rounded percentage.
- **Asks instead of guessing.** Past classes the portal hasn't marked yet are asked about, so nothing is assumed.
- **Knows what's coming.** Holidays, mid-term exams and working Saturdays are counted even before the portal publishes them, from a [hand-kept calendar](docs/operations.md#updating-the-calendar-each-semester). Exam periods count toward your percentage but are never treated as bunkable.
- **IST all the way.** Today is never counted, because its attendance isn't final yet.
- **Stops rather than misleads.** If the portal's responses change shape, the site shows a maintenance notice instead of a wrong number.

The full rules, including the college regulations they come from, are in [docs/calculation.md](docs/calculation.md).

## Your password

Your CampX password is never logged or stored in a database. With **Keep me signed in** ticked, it is kept encrypted (AES-256-GCM) in a cookie on your own device, so dontbunk can sign you back in when CampX ends your session after about a day. Untick it and the password is used once and dropped. Your answers and plans stay in your browser. Details: [docs/security.md](docs/security.md).

## Running it locally

You need Node.js 22 or newer.

```bash
git clone https://github.com/83352/dontbunk.git
cd dontbunk
npm install
npm run dev
```

Open <http://localhost:3000>. Signing in needs a real MGIT CampX account. No environment variables are needed for local work; see [docs/operations.md](docs/operations.md#environment-variables) for what production uses.

### Working on the UI

Without a CampX account, open **<http://localhost:3000/dev/states>** (development only). It renders every screen and state with a made-up student: each result tier, the Planner, Subjects, sign-in errors, maintenance, the install prompt and semester transitions. A few query parameters help with screenshots:

| Parameter | Effect |
| --- | --- |
| `s=<scenario>` | Opens one state, e.g. `s=recovery` |
| `view=plan` | Opens the Planner over any signed-in state |
| `press=Label\|Label` | Clicks those controls after load |
| `still=1` | Stops all motion and hides the Next.js dev badge |
| `scheme=light` | Forces the light palette on a dark machine |

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on port 3000 |
| `npm test` | Unit tests (Vitest) |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no emit (run `npx next typegen` first) |
| `npm run build` | Production build |
| `node scripts/brand-assets.mjs` | Redraws the icons and the link-preview card |

## How it's built

```text
src/domain/          Attendance and calendar maths: plain TypeScript, no React, unit-tested
src/lib/portal/      CampX client, response checks, caching, calendar overrides
src/app/portal-sync/ Sign-in, server actions, encrypted session cookies
src/app/planner/     The Planner screen
src/app/styles/      Tailwind v4 design tokens (light and dark)
supabase/migrations/ Optional tables for "Keep me signed in" and sign-out diagnostics
```

Next.js 16 (App Router, server actions) and React 19, styled with Tailwind CSS v4, deployed on Vercel in Mumbai. There is no database of attendance: every number comes live from CampX, and the business rules live in `src/domain/`, separate from the UI.

| Document | Covers |
| --- | --- |
| [docs/calculation.md](docs/calculation.md) | Inputs, day-type precedence, the result, the Planner, MGIT's attendance rules |
| [docs/operations.md](docs/operations.md) | Environment variables, Supabase, deployment, maintenance switch, updating the calendar each semester |
| [docs/security.md](docs/security.md) | Password handling, Keep me signed in, cookies, rate limiting |
| [CLAUDE.md](CLAUDE.md) | Detailed architecture notes for contributors |

## Branches

`main` is this app. `portal` holds the previous version: a section-picker calculator backed by Supabase, with an admin panel.
