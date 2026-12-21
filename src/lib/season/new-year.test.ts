import { describe, expect, it } from 'vitest';
import { fireworksMessage, isNewYearSeason, newYearMoment, newYearVerdict } from './new-year';
import { seasonFor } from './season';

describe('new year season', () => {
  it('runs 1 to 7 January, right after Christmas', () => {
    expect(seasonFor('2026-12-31')).toBe('christmas');
    expect(seasonFor('2027-01-01')).toBe('newyear');
    expect(seasonFor('2027-01-07')).toBe('newyear');
    expect(seasonFor('2027-01-08')).toBeNull();
    expect(seasonFor('2026-11-30')).toBeNull();
    expect(isNewYearSeason('2027-02-01')).toBe(false);
  });

  it('marks New Year’s Day', () => {
    expect(newYearMoment('2027-01-01')).toBe('day');
    expect(newYearMoment('2027-01-02')).toBeNull();
  });

  it('never cheers a student who is short', () => {
    expect(newYearVerdict('recovery', 'red', 'day')).toMatch(/75%/);
    expect(newYearVerdict('budget', 'red', 'day')).toMatch(/every class/);
    expect(newYearVerdict('budget', 'lime', null)).toMatch(/strong start/);
  });

  it('words the fireworks by tier', () => {
    expect(fireworksMessage('red')).toMatch(/class/);
    expect(fireworksMessage(undefined)).toMatch(/Bunk responsibly/);
  });
});
