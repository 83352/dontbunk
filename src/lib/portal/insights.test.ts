import { describe, expect, it } from 'vitest';
import { cheapestBreaks } from './breaks';
import type { PortalTimetableSession } from './campx-client';
import { bunkHabits } from './habits';
import { answerKey } from './saved-answers';
import { subjectsFromTimetable } from './timetable-subjects';

const session = (date: string, periods: number, partial: Partial<PortalTimetableSession> = {}): PortalTimetableSession => ({
  date, day: 'X', fromTime: '09:00:00', toTime: '10:00:00', periods: Array.from({ length: periods }, (_, index) => index + 1),
  subjectName: 'Maths', subjectCode: '', facultyNames: [], groupName: null, isSuspended: false, completed: false, attended: null, ...partial,
});
const totals = (numberOfClasses: number, present: number) => ({ numberOfClasses, present, absent: numberOfClasses - present, totalSessionsIncludingActivity: numberOfClasses, percentage: 0 });

describe('subjectsFromTimetable', () => {
  const timetable = [
    session('2026-09-01', 1, { attended: true }), session('2026-09-02', 3, { attended: false, subjectName: 'Lab' }),
    session('2026-09-03', 2, { attended: true }), session('2026-09-04', 1, { attended: true, isSuspended: true }), session('2026-09-20', 1),
  ];
  it('adds up marked periods per subject when the totals are exactly CampX’s', () => {
    expect(subjectsFromTimetable({ timetable, primaryAttendance: totals(6, 3) })).toEqual([
      { subjectName: 'Maths', numberOfClasses: 3, present: 3, absent: 0, percentage: 100 },
      { subjectName: 'Lab', numberOfClasses: 3, present: 0, absent: 3, percentage: 0 },
    ]);
  });
  it('gives nothing when either total is off by one, or nothing is marked', () => {
    expect(subjectsFromTimetable({ timetable, primaryAttendance: totals(7, 3) })).toBeNull();
    expect(subjectsFromTimetable({ timetable, primaryAttendance: totals(6, 4) })).toBeNull();
    expect(subjectsFromTimetable({ timetable: [], primaryAttendance: totals(0, 0) })).toBeNull();
  });
});

describe('cheapestBreaks', () => {
  // Thu 10 Sep today. Classes Mon-Fri for two weeks: 7 periods, Fridays 4. Wed 16 Sep is a holiday.
  const days = ['11', '14', '15', '17', '18', '21', '22', '23', '24', '25'];
  const plannable = days.map((day) => session(`2026-09-${day}`, day === '11' || day === '18' || day === '25' ? 4 : 7));
  const base = { plannable, plannedKeys: new Set<string>(), exams: [], todayIso: '2026-09-10', lastListed: '2026-09-25', budget: 40 };

  it('finds the fewest periods for each length, using weekends and holidays', () => {
    expect(cheapestBreaks(base)).toEqual([
      { from: '2026-09-11', to: '2026-09-13', days: 3, cost: 4 },
      { from: '2026-09-16', to: '2026-09-20', days: 5, cost: 11 },
      // Not from Fri 11: its 4 periods buy only one day more.
      { from: '2026-09-12', to: '2026-09-20', days: 9, cost: 25 },
    ]);
  });
  it('never costs more than the budget, crosses an exam, or runs past the listed timetable', () => {
    expect(cheapestBreaks({ ...base, budget: 3 })).toEqual([]);
    const exams = [{ name: 'Mid', start: '2026-09-17', end: '2026-09-18', periodsPerDay: 2 as const }];
    for (const found of cheapestBreaks({ ...base, exams, plannable: plannable.filter((s) => s.date < '2026-09-17' || s.date > '2026-09-18') })) {
      expect(found.to < '2026-09-17' || found.from > '2026-09-18').toBe(true);
    }
    expect(cheapestBreaks({ ...base, lastListed: null })).toEqual([]);
    expect(cheapestBreaks({ ...base, lastListed: '2026-09-12', lengths: [3] })).toEqual([]);
  });
  it('counts classes already planned as free, and skips a break that is planned already', () => {
    const plannedKeys = new Set([answerKey(plannable[0])]);
    expect(cheapestBreaks({ ...base, plannedKeys, lengths: [3] })[0]).not.toMatchObject({ from: '2026-09-11', to: '2026-09-13' });
  });
});

describe('bunkHabits', () => {
  it('finds the weekday and subject missed most, and the run since the last miss', () => {
    const timetable = [
      session('2026-09-04', 4, { attended: false }), session('2026-09-07', 4, { attended: false, subjectName: 'Lab' }), session('2026-09-08', 6, { attended: true }),
      session('2026-09-14', 4, { attended: true, subjectName: 'Lab' }), session('2026-09-15', 1, { attended: false, isSuspended: true }), session('2026-09-16', 1),
    ];
    const habits = bunkHabits(timetable)!;
    expect(habits.worst).toMatchObject({ weekday: 5, held: 4, missed: 4 });
    expect(habits.weekdays.map((day) => day.weekday)).toEqual([1, 2, 5]);
    expect(habits.missed).toBe(8);
    expect(habits.streak).toBe(10);
  });
  it('does not call one bunked working Saturday a habit', () => {
    const timetable = [
      session('2026-09-07', 7, { attended: false }), session('2026-09-14', 7), session('2026-09-21', 7), session('2026-09-28', 7),
      session('2026-09-12', 7, { attended: false }),
    ].map((item) => ({ ...item, attended: item.attended ?? true }));
    expect(bunkHabits(timetable)!.worst?.weekday).toBe(1);
  });
  it('stays quiet until there is enough to call a habit', () => {
    expect(bunkHabits([session('2026-09-04', 4, { attended: false })])).toBeNull();
  });
});
