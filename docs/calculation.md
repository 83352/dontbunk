# How the numbers are worked out

dontbunk answers one question: how many more periods can a student miss and still finish the semester at 75%? This page explains where every input comes from and which rules apply. The code is in `src/domain/attendance/` and `src/domain/schedule/`, which have no React or portal imports and are unit-tested next to the source.

## Inputs

| Input | Source |
| --- | --- |
| Periods held and attended so far | The portal's exact counts, never its rounded percentage |
| Past periods the portal hasn't marked yet | The student's answers ("did you attend?"), kept in their browser |
| Future periods | The student's own timetable from the portal, patched by the calendar overrides below |
| Holidays, exams, working Saturdays | The portal, plus [`calendar-overrides.json`](../src/lib/portal/calendar-overrides.json) for anything it hasn't published yet |

All date logic runs in IST (`Asia/Kolkata`), whatever the device's time zone. **Today is never counted**: its attendance isn't final, so planning starts tomorrow and runs to the end of the semester. Today's classes that have already ended but aren't marked are asked about.

## Which day is what

When sources disagree about a day, the first match wins:

1. **Holiday**: no periods
2. **Exam day**: the exam's periods
3. **Working Saturday**: copies another weekday's timetable
4. **Normal weekday**: the student's own timetable from the portal
5. **Other weekend days**: no periods

The overrides only fill gaps. Once the portal publishes the same holiday, Saturday or exam, its rows win. The calendar on screen and the result use the same order, so they never disagree.

## The result

- **Bunk budget**: the most regular periods the student can miss and still end at or above 75%.
- **Exam periods** count toward the percentage but can never be bunked, so the budget is capped at the regular periods left.
- **Recovery**: when a student is below 75%, how many periods in a row they need to attend to get back, and the date that lands on. When 75% is out of reach, the best percentage they can still finish at.
- **Full days off** and **bunks per week** are derived from the same budget.

The per-subject list is for information only: the college rule is on the aggregate, not each subject.

## The Planner

A plan is any mix of days away, whole days and single classes after today. Planned periods come off the bunk budget; unplanned classes in between count as attended. The Planner shows where the student would finish, warns if the running percentage dips under 75% on the way and when it recovers, and puts a red dot on the Planner button when a saved plan no longer fits. Exam periods can't be planned. The main result never changes because of a plan.

## The college rules behind it

The 75% rule comes from MGIT's academic regulations: clause 6 of MR-25 (students admitted from 2025) and clause 8 of MR-22 (earlier batches) say the same thing.

- A student needs 75% aggregate attendance across all credit and mandatory courses to sit the Semester End Examinations.
- Appearing for a theory course's internal (mid-term) exam earns two periods of attendance for that course. dontbunk models a mid-term week as two attended periods a day, which matches one theory exam a day.
- From 65% to under 75%, the Institute Academic Committee may condone the shortage on medical grounds, for a fee. Below 65% is never condoned. Without condonation the student is detained and that semester's registration is cancelled.

dontbunk always plans to 75% and never counts on condonation.
