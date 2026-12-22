import { describe, expect, it } from 'vitest';
import { calculateAttendance } from '@/domain/attendance/engine';
import type { CalendarOverrides } from './calendar-overrides';
import type { PortalSyncResult, PortalTimetableSession } from './campx-client';
import { decideDay, decisionDays, type DecisionDay } from './day-decision';
import { answerKey } from './saved-answers';
import { buildCalculationInput } from './to-calculation-input';

const NONE = { attended: 0, bunked: 0 };
// Thu 10 Sep 2026, 11:00 in India.
const now = new Date('2026-09-10T05:30:00.000Z');
const TODAY = '2026-09-10';

const session = (date: string, hour: number, partial: Partial<PortalTimetableSession> = {}): PortalTimetableSession => ({
  date, day: 'X', fromTime: `${String(hour).padStart(2, '0')}:00:00`, toTime: `${String(hour + 1).padStart(2, '0')}:00:00`, periods: [hour],
  subjectName: `S${hour}`, subjectCode: '', facultyNames: [], groupName: null, isSuspended: false, completed: false, attended: null, ...partial,
});
const dataWith = (held: number, present: number, timetable: PortalTimetableSession[]): PortalSyncResult => ({
  currentSemNo: 3, fetchedAt: 0, callTimings: [], timetable,
  primaryAttendance: { numberOfClasses: held, present, absent: held - present, totalSessionsIncludingActivity: held, percentage: 0 },
});
const dayOf = (date: string, count: number) => Array.from({ length: count }, (_, index) => session(date, 9 + index));
const decide = (data: PortalSyncResult, day: DecisionDay, skipped: PortalTimetableSession[]) =>
  decideDay({ data, overrides: null, now, pastOverrides: NONE, day, skip: new Set(skipped.map(answerKey)), target: 75 });

describe('decisionDays', () => {
  it('offers what is left of today and the next day with classes', () => {
    const timetable = [...dayOf(TODAY, 4), ...dayOf('2026-09-14', 2), ...dayOf('2026-09-15', 2)];
    const days = decisionDays(timetable, now);
    expect(days.map((day) => [day.date, day.isToday, day.sessions.length])).toEqual([[TODAY, true, 2], ['2026-09-14', false, 2]]);
  });

  it('leaves out marked and suspended classes, and exam days', () => {
    const overrides: CalendarOverrides = { holidays: [], specialSaturdays: [], ignoredSessions: [], exams: [{ name: 'Mid', start: '2026-09-11', end: '2026-09-12', periodsPerDay: 2 }] };
    const timetable = [session(TODAY, 12, { attended: true }), session(TODAY, 13, { isSuspended: true }), ...dayOf('2026-09-11', 2), ...dayOf('2026-09-14', 1)];
    expect(decisionDays(timetable, now, overrides).map((day) => day.date)).toEqual(['2026-09-14']);
  });

  it('has nothing to offer once the semester has no classes left', () => {
    expect(decisionDays([session('2026-09-01', 9, { attended: true })], now)).toEqual([]);
  });
});

describe('decideDay', () => {
  const later = Array.from({ length: 20 }, (_, index) => dayOf(`2026-10-${String(index + 1).padStart(2, '0')}`, 5)).flat();

  it('takes the skipped periods straight off the budget for a day ahead', () => {
    const tomorrow = dayOf('2026-09-11', 5);
    const data = dataWith(100, 85, [...tomorrow, ...later]);
    const day = decisionDays(data.timetable, now)[0];
    const main = calculateAttendance(buildCalculationInput(data, 75, NONE, now));
    const result = decide(data, day, tomorrow);
    expect(result.leftIfGoing).toBe(main.maximumBunks);
    expect(result.left).toBe(main.maximumBunks - 5);
    expect(result.verdict).toBe('yes');
    expect(result.percentageAfter).toBeCloseTo((85 / 105) * 100);
  });

  it('counts today either way, so skipping and going differ by exactly the periods skipped', () => {
    const today = [session(TODAY, 12), session(TODAY, 14)];
    const data = dataWith(100, 85, [...today, ...later]);
    const day = decisionDays(data.timetable, now)[0];
    const all = decide(data, day, today);
    expect(all.leftIfGoing - all.left).toBe(2);
    // By hand: 85 + 100 to come of 202 in all, 75% of 202 is 151.5.
    expect(all.left).toBe(Math.floor(85 + 100 - 151.5));
    expect(decide(data, day, [today[0]]).skipped).toBe(1);
    expect(decide(data, day, []).verdict).toBe('go');
  });

  it('says so when it uses the last of the budget, or goes past it', () => {
    const day = dayOf('2026-09-11', 5);
    // 75 of 100, 20 to come: the budget is exactly 5.
    const data = dataWith(100, 75, [...day, ...later.slice(0, 15)]);
    const last = decide(data, decisionDays(data.timetable, now)[0], day);
    expect([last.left, last.finish]).toEqual([0, 75]);
    // It touches the target only at the very end, so it's under it until then.
    expect(last.verdict).toBe('dip');
    const tight = dataWith(100, 74 + 1, [...day, ...later.slice(0, 5)]);
    const over = decide(tight, decisionDays(tight.timetable, now)[0], day);
    expect(over.verdict).toBe('over');
    expect(over.overBy).toBe(5 - 2);
    expect(over.finish).toBeLessThan(75);
  });

  it('works on the last day of the semester, with no class after it', () => {
    const today = [session(TODAY, 12), session(TODAY, 13)];
    const data = dataWith(100, 90, today);
    const result = decide(data, decisionDays(data.timetable, now)[0], today);
    expect(result).toMatchObject({ verdict: 'last', overBy: 0, left: 0, leftIfGoing: 0 });
  });

  it('warns about a dip under the target, with the day it is back', () => {
    const day = dayOf('2026-09-11', 5);
    const data = dataWith(100, 77, [...day, ...later]);
    const result = decide(data, decisionDays(data.timetable, now)[0], day);
    expect(result.verdict).toBe('dip');
    expect(result.percentageAfter).toBeLessThan(75);
    expect(result.backFrom).toBe('2026-10-02');
  });

  it('under the target, shows how much longer the way back gets, or that it closes', () => {
    const day = dayOf('2026-09-11', 5);
    const data = dataWith(100, 70, [...day, ...later]);
    const behind = decide(data, decisionDays(data.timetable, now)[0], day);
    expect([behind.verdict, behind.toRecoverIfGoing, behind.toRecover]).toEqual(['behind', 20, 35]);
    const short = dataWith(100, 70, [...day, ...later.slice(0, 20)]);
    expect(decide(short, decisionDays(short.timetable, now)[0], day).verdict).toBe('lost');
    const gone = dataWith(100, 40, [...day, ...later.slice(0, 20)]);
    expect(decide(gone, decisionDays(gone.timetable, now)[0], day).verdict).toBe('out');
  });

  it('agrees with counting it out by hand, on 400 made-up semesters', () => {
    let seed = 7;
    const random = (below: number) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * below); };
    for (let round = 0; round < 400; round++) {
      const held = 40 + random(300);
      const present = Math.min(held, Math.round(held * (0.55 + random(45) / 100)));
      const isToday = random(2) === 0;
      const date = isToday ? TODAY : '2026-09-11';
      const classes = Array.from({ length: 1 + random(6) }, (_, index) => session(date, 11 + index, { periods: Array.from({ length: 1 + random(3) }, (_, period) => period + 1) }));
      const data = dataWith(held, present, [...classes, ...later.slice(0, random(later.length))]);
      const day = decisionDays(data.timetable, now)[0];
      const skipped = classes.filter(() => random(3) > 0);
      const result = decide(data, day, skipped);

      const count = (list: PortalTimetableSession[]) => list.reduce((sum, item) => sum + item.periods.length, 0);
      const [periods, missed] = [count(classes), count(skipped)];
      const rest = count(data.timetable) - periods;
      const total = held + periods + rest;
      const attended = present + periods - missed + rest;
      const clears = (bunks: number) => (attended - bunks) * 100 >= 75 * total;
      let left = 0;
      while (left < rest && clears(left + 1)) left += 1;

      expect(result.skipped).toBe(missed);
      expect(result.percentageAfter).toBeCloseTo(((present + periods - missed) / (held + periods)) * 100, 8);
      expect(result.finish).toBeCloseTo((attended / total) * 100, 8);
      if (present * 100 >= 75 * held) {
        // "Yes" in any form means the semester can still finish at 75%, and "no" means it can't.
        expect(['yes', 'last', 'dip', 'go'].includes(result.verdict)).toBe(clears(0) || missed === 0);
        if (result.verdict !== 'over') expect(result.left).toBe(left);
      }
      if (result.verdict === 'lost' || result.verdict === 'out') expect(clears(0)).toBe(false);
      if (result.verdict === 'behind') expect(clears(0)).toBe(true);
    }
  });
});
