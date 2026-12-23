# dontbunk V2: audit and plan (23 Dec 2026)

## What the audit found, by value to a student
1. **The page asks "Can I bunk?" and never answers it for a day.** "81 periods" is a semester number. Between classes the question is "can I skip the rest of today, or tomorrow?" (An old backlog item left this out of the previous app; V2 answers it.)
2. **Subjects costs a 30-90 s wait on CampX's slowest call**, though the timetable already on the page carries every marked class. When its totals equal CampX's own, the subject counts are the same counts.
3. **The daily questions are long**: six classes take about 1,000px on a phone, two full-width buttons each, no grouping by day.
4. **A page left open goes stale silently.** An installed app opened the next morning still shows yesterday's CampX read, with no way to refresh but a reload.
5. **The planner makes students do the searching.** Finding "the cheapest long weekend" means trying dates by hand, in native `mm/dd/yyyy` fields.
6. **Sign-in asks for a college password before showing what it's for.** On a laptop half the screen is empty.
7. **Touch**: the sheet looks draggable and isn't; months don't swipe.
8. **Look**: strong poster numbers, but under them a generic 2x2 metric grid, a stack of identical boxes, and a key that explains marks the month doesn't have.
9. No offline story: a classroom with no signal gets the browser's error page.

## Direction: "The printed slip", taken literally
Keep the identity Teja chose (cream, ink, lime, orange, Anton, tier-filled top). Make the slip real: the answer card reads like a printed receipt, ledger lines with leaders instead of metric tiles, and a **ruler** printed along its colour showing where you stand against the 75% mark. One heavy frame per screen; everything else gets quieter. Motion belongs to touch: things follow the finger, and the ruler's pointer slides when an answer changes.

## Checklist
- [x] A. Text face and shared chrome (type, buttons, slips)
- [x] B. Result card: ruler and ledger
- [x] C. "Today / tomorrow" card: built, then removed at Teja's request (23 Dec 2026)
- [x] D. Subjects: instant when the timetable's totals match CampX's, the slow call only otherwise
- [x] E. Questions: grouped by day, one compact row per class, "all" per day
- [x] F. Calendar: swipe between months, key shows only what the month has
- [x] G. Sheets: drag down to close
- [x] H. Refresh: tap the stamp, and by itself when the app comes back after a while
- [x] I. Planner: cheapest long breaks, added in one tap
- [x] J. Sign-in: show an example answer (removed later at the owner's request)
- [x] K. Habits: which weekdays and subjects the bunks go to
- [x] L. Midpoint review and fixes
- [x] M. Offline page with the last number
- [x] N. Share the number (now the whole receipt, with the metrics and "My bunks")
- [x] O. Dead code, docs, final checks, screenshots
- [x] P. "Keep me signed in" tested against a made-up CampX and database; page always rendered per visit
- [x] Q. 320 and 360 px phones, large text, phones on their side
- [x] R. Sheets close at the finger's speed; the ruler's pointer slides
- [x] S. Break finder checked by brute force: it now offers extending days that are already off
