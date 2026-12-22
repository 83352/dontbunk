import { calculateAttendance } from '@/domain/attendance/engine';
import { lowestPoint } from '@/domain/attendance/lowest-point';
import type { CalculationRequest } from '@/domain/attendance/types';
import { currentIstDate } from '@/domain/schedule/calendar';
import type { Weekday } from '@/domain/schedule/types';
import type { CalendarOverrides } from './calendar-overrides';
import type { PortalSyncResult, PortalTimetableSession } from './campx-client';
import { answerKey } from './saved-answers';
import { buildCalculationInput, currentIstTime, periodCount, plannableSessions, type PastOverrides } from './to-calculation-input';

/** A day the student can still decide about: what's left of today, or the next day with classes. */
export type DecisionDay = { date: string; isToday: boolean; sessions: PortalTimetableSession[] };

/**
 * The days "can I bunk?" is asked about: today, while a class is still to end, and the next day with classes.
 * Exam days are never offered (nothing on them can be bunked). Pass the already patched timetable.
 */
export function decisionDays(patched: PortalTimetableSession[], now: Date, overrides: CalendarOverrides | null = null): DecisionDay[] {
  const today = currentIstDate(now);
  const time = currentIstTime(now);
  // plannableSessions leaves today out (it isn't final), so ask it from yesterday's point of view for today's rows.
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const restOfToday = plannableSessions(patched, yesterday, overrides).filter(
    (session) => session.date === today && session.attended === null && session.toTime > time,
  );
  const ahead = plannableSessions(patched, now, overrides);
  const next = ahead.reduce<string | null>((first, session) => (first === null || session.date < first ? session.date : first), null);
  return [
    ...(restOfToday.length > 0 ? [{ date: today, isToday: true, sessions: restOfToday }] : []),
    ...(next ? [{ date: next, isToday: false, sessions: ahead.filter((session) => session.date === next) }] : []),
  ];
}

export type DayDecision = {
  /**
   * `yes`: the budget covers it. `last`: it does, with nothing left after. `dip`: it does, but the percentage goes
   * under the target for a while. `over`: it finishes below the target. `behind`: already under the target, so it
   * makes the way back longer. `lost`: already under, and this puts the target out of reach. `out`: the target is
   * out of reach whatever happens. `go`: nothing is skipped.
   */
  verdict: 'yes' | 'last' | 'dip' | 'over' | 'behind' | 'lost' | 'out' | 'go';
  /** Periods skipped, and periods on the day. */
  skipped: number;
  periods: number;
  /** Bunks left afterwards, skipping these; and going to all of them. */
  left: number;
  leftIfGoing: number;
  /** Periods past the budget. */
  overBy: number;
  /** The percentage at the end of that day, skipping these. */
  percentageAfter: number;
  /** Finish attending everything after that day. */
  finish: number;
  /** Periods in a row to get back to the target, skipping these and going to all of them; null when out of reach. */
  toRecover: number | null;
  toRecoverIfGoing: number | null;
  /** Nothing has been held yet: there's no percentage to drop from. */
  firstDay: boolean;
  /** The first day back at the target after a dip. */
  backFrom: string | null;
};

/**
 * What skipping some of a day's classes does. The day's own periods are counted either way (held, and attended
 * unless skipped), which is what makes the answer exact for today too: the main result leaves today out because
 * it isn't final, while this asks "if it goes like this". It changes nothing and saves nothing.
 */
export function decideDay({ data, overrides, now, pastOverrides, day, skip, target }: {
  data: PortalSyncResult;
  overrides: CalendarOverrides | null;
  now: Date;
  /** The student's answers about unmarked past periods. */
  pastOverrides: PastOverrides;
  day: DecisionDay;
  /** answerKeys of the classes skipped. */
  skip: ReadonlySet<string>;
  target: number;
}): DayDecision {
  const periods = day.sessions.reduce((sum, session) => sum + periodCount(session), 0);
  const skipped = day.sessions.reduce((sum, session) => sum + (skip.has(answerKey(session)) ? periodCount(session) : 0), 0);

  // Today joins the periods still to come, flagged like any other day's, so both days run through the same maths.
  const base = buildCalculationInput(data, target, pastOverrides, now, overrides, day.isToday ? new Set() : skip);
  const others = base.futurePeriods.filter((period) => period.date !== day.date);
  const weekday = new Date(`${day.date}T00:00:00Z`).getUTCDay() as Weekday;
  const requestFor = (skipping: ReadonlySet<string>): CalculationRequest => ({
    ...base,
    futurePeriods: [
      ...day.sessions.flatMap((session) => Array.from({ length: periodCount(session) }, () => ({ date: day.date, weekday, plannedBunk: skipping.has(answerKey(session)) }))),
      ...others,
    ],
  });
  const request = requestFor(skip);
  const after = calculateAttendance(request);
  const going = calculateAttendance(requestFor(new Set()));
  // What can still be bunked once the day is over: never more than the periods after it.
  const laterPeriods = after.regularRemainingPeriods - periods;

  const percentageAfter = ((request.attended + periods - skipped) / (request.held + periods)) * 100;
  const overBy = after.planOverBudgetBy;
  const below = going.recoveryToTarget.periodsRequired !== 0;
  const lowest = skipped > 0 ? lowestPoint(request) : null;
  const dips = lowest !== null && lowest.belowSpans.length > 0;

  const verdict: DayDecision['verdict'] = !going.recoveryToTarget.reachable ? 'out'
    : skipped === 0 ? 'go'
    : below ? (after.recoveryToTarget.reachable ? 'behind' : 'lost')
    : overBy > 0 ? 'over'
    : dips ? 'dip'
    : after.maximumBunks === 0 ? 'last'
    : 'yes';

  return {
    verdict,
    skipped,
    periods,
    left: Math.min(after.maximumBunks, laterPeriods),
    leftIfGoing: Math.min(going.maximumBunks, laterPeriods),
    overBy,
    percentageAfter,
    finish: after.finalPercentageAsPlanned,
    toRecover: after.recoveryToTarget.periodsRequired,
    toRecoverIfGoing: going.recoveryToTarget.periodsRequired,
    firstDay: request.held === 0,
    backFrom: verdict === 'dip' ? lowest?.backFrom ?? null : null,
  };
}
