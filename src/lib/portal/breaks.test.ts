import { describe, expect, it } from 'vitest';
import { addDays } from '@/domain/schedule/calendar';
import { cheapestBreaks } from './breaks';
import type { PortalTimetableSession } from './campx-client';
import { answerKey } from './saved-answers';

const TODAY = '2026-09-10';

describe('cheapestBreaks', () => {
  it('finds the lowest price there is, on 300 made-up timetables', () => {
    let seed = 11;
    const random = (below: number) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * below); };
    for (let round = 0; round < 300; round++) {
      const total = 10 + random(40);
      const dates = Array.from({ length: total }, (_, index) => addDays(TODAY, index + 1));
      const examAt = random(total);
      const exams = random(2) === 0 ? [{ name: 'Mid 1', periodsPerDay: 2 as const, start: dates[examAt], end: dates[Math.min(total - 1, examAt + 3)] }] : [];
      const isExam = (date: string) => exams.some((exam) => date >= exam.start && date <= exam.end);
      const plannable = dates.flatMap((date) => (isExam(date) || random(3) === 0 ? [] : [{
        date, fromTime: '09:10:00', toTime: '10:00:00', periods: Array.from({ length: 1 + random(7) }, (_, index) => index + 1), subjectName: 'Maths', attended: null, isSuspended: false,
      } as unknown as PortalTimetableSession]));
      const plannedKeys = new Set(plannable.filter(() => random(6) === 0).map(answerKey));
      const budget = random(40);
      const price = (from: number, to: number) => plannable
        .filter((session) => session.date >= dates[from] && session.date <= dates[to] && !plannedKeys.has(answerKey(session)))
        .reduce((sum, session) => sum + session.periods.length, 0);

      const found = cheapestBreaks({ plannable, plannedKeys, exams, todayIso: TODAY, lastListed: dates[total - 1], budget });
      for (const item of found) {
        const [from, to] = [dates.indexOf(item.from), dates.indexOf(item.to)];
        expect(to - from + 1).toBe(item.days);
        expect(price(from, to)).toBe(item.cost);
        expect(item.cost).toBeLessThanOrEqual(budget);
        expect(dates.slice(from, to + 1).some(isExam)).toBe(false);
      }
      for (const length of [3, 5, 9]) {
        let lowest = Infinity;
        for (let from = 0; from + length <= total; from++) {
          if (dates.slice(from, from + length).some(isExam)) continue;
          const cost = price(from, from + length - 1);
          if (cost > 0) lowest = Math.min(lowest, cost);
        }
        const long = found.filter((item) => item.days >= length);
        // A stretch that is already free, or longer free days around it, can only make the offer cheaper or absent, never dearer.
        if (long.length > 0) expect(Math.min(...long.map((item) => item.cost))).toBeLessThanOrEqual(lowest);
        else if (lowest <= budget) expect({ round, length, lowest, budget, found }).toBe('nothing was offered');
      }
    }
  });
});
