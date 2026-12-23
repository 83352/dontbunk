import type { Weekday } from '@/domain/schedule/types';
import type { PortalTimetableSession } from './campx-client';

export type Habits = {
  /** Periods held and missed on each weekday that has had classes, Monday first. */
  weekdays: { weekday: Weekday; held: number; missed: number }[];
  /** The weekday missed the most, by share; null when nothing was missed. */
  worst: { weekday: Weekday; held: number; missed: number } | null;
  /** The subject with the most missed periods. */
  topSubject: { name: string; held: number; missed: number } | null;
  missed: number;
  /** Periods attended in a row, up to the last one marked. */
  streak: number;
};

/** The share of a weekday's periods missed, as a whole percentage. */
export const missedShare = (day: { held: number; missed: number }) => Math.round((day.missed / day.held) * 100);

/** Too little to call it a habit. */
const MIN_MISSED = 5;

/** Where the bunks went, from the classes already marked (the student's own answers included, if the timetable carries them). Null until there's enough to say. */
export function bunkHabits(timetable: PortalTimetableSession[]): Habits | null {
  const marked = timetable.filter((session) => session.attended !== null && !session.isSuspended);
  const weekdays = new Map<Weekday, { held: number; missed: number }>();
  const subjects = new Map<string, { held: number; missed: number }>();
  let missed = 0;
  let streak = 0;
  for (const session of [...marked].sort((a, b) => (a.date + a.fromTime).localeCompare(b.date + b.fromTime))) {
    const periods = Math.max(1, session.periods.length);
    const lost = session.attended ? 0 : periods;
    const weekday = new Date(`${session.date}T00:00:00Z`).getUTCDay() as Weekday;
    const day = weekdays.get(weekday) ?? { held: 0, missed: 0 };
    const subject = subjects.get(session.subjectName) ?? { held: 0, missed: 0 };
    weekdays.set(weekday, { held: day.held + periods, missed: day.missed + lost });
    subjects.set(session.subjectName, { held: subject.held + periods, missed: subject.missed + lost });
    missed += lost;
    streak = lost > 0 ? 0 : streak + periods;
  }
  if (missed < MIN_MISSED) return null;
  const list = [...weekdays].map(([weekday, counts]) => ({ weekday, ...counts })).sort((a, b) => ((a.weekday + 6) % 7) - ((b.weekday + 6) % 7));
  // A weekday with few classes (one working Saturday) isn't a habit: only days with a fair share of the classes compete.
  const busiest = Math.max(...list.map((day) => day.held));
  const worst = list.filter((day) => day.held * 3 >= busiest).reduce((most, day) => (day.missed / day.held > most.missed / most.held ? day : most));
  const topSubject = [...subjects].map(([name, counts]) => ({ name, ...counts })).reduce((most, subject) => (subject.missed > most.missed ? subject : most));
  return { weekdays: list, worst, topSubject, missed, streak };
}
