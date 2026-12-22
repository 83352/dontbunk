import { addDays, dateInRange, datesBetween } from '@/domain/schedule/calendar';
import type { ExamPeriod } from '@/domain/schedule/types';
import type { PortalTimetableSession } from './campx-client';
import { answerKey } from './saved-answers';

/** A stretch of days with no college, once the classes in it are bunked. */
export type Break = { from: string; to: string; days: number; /** Periods it takes from the bunk budget. */ cost: number };

/**
 * The cheapest breaks ahead: for each length asked for, the stretch of at least that many days off in a row that
 * takes the fewest periods, using weekends and holidays already there (the longer one on a tie, then the sooner).
 * Never includes an exam day, a day CampX hasn't listed yet, or more periods than `budget`; classes already
 * planned cost nothing more. The same stretch is offered once.
 */
export function cheapestBreaks({ plannable, plannedKeys, exams, todayIso, lastListed, budget, lengths = [3, 5, 9] }: {
  /** Classes that can be planned (plannableSessions): after today, not suspended, not on an exam day. */
  plannable: PortalTimetableSession[];
  plannedKeys: ReadonlySet<string>;
  exams: ExamPeriod[];
  todayIso: string;
  /** The last day CampX lists classes for. */
  lastListed: string | null;
  budget: number;
  lengths?: number[];
}): Break[] {
  const start = addDays(todayIso, 1);
  if (!lastListed || lastListed < start) return [];
  const cost = new Map<string, number>();
  const busy = new Set<string>();
  for (const session of plannable) {
    busy.add(session.date);
    if (!plannedKeys.has(answerKey(session))) cost.set(session.date, (cost.get(session.date) ?? 0) + session.periods.length);
  }
  const days = datesBetween(start, lastListed);
  const isExam = (date: string) => exams.some((exam) => dateInRange(date, exam.start, exam.end));

  const found: Break[] = [];
  for (const length of lengths) {
    let best: Break | null = null;
    for (let first = 0; first < days.length; first++) {
      // A stretch starts on a class day or right after one, so it isn't offered cut short.
      if (first > 0 && !busy.has(days[first]) && !busy.has(days[first - 1]) && !isExam(days[first - 1])) continue;
      let total = 0;
      let last = first;
      for (; last < days.length && !isExam(days[last]); last++) {
        const next = total + (cost.get(days[last]) ?? 0);
        // Long enough: carry on only through days that are free anyway. Days already free on their own are no offer,
        // so those run on until they include a class.
        if (total > 0 && last - first >= length && next > total) break;
        total = next;
        if (total > budget) break;
      }
      const count = last - first;
      if (count < length || total === 0 || total > budget) continue;
      const candidate = { from: days[first], to: days[last - 1], days: count, cost: total };
      if (!best || candidate.cost < best.cost || (candidate.cost === best.cost && candidate.days > best.days)) best = candidate;
    }
    if (best && !found.some((other) => other.from === best.from && other.to === best.to)) found.push(best);
  }
  return found;
}
