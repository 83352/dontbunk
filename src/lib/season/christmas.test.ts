import { describe, expect, it } from 'vitest';
import { christmasMoment, festiveVerdict, isChristmasSeason, sleighLoad } from './christmas';

describe('christmas season', () => {
  it('is on for every day of December and no other', () => {
    expect(isChristmasSeason('2026-12-01')).toBe(true);
    expect(isChristmasSeason('2026-12-31')).toBe(true);
    expect(isChristmasSeason('2026-11-30')).toBe(false);
    expect(isChristmasSeason('2027-01-01')).toBe(false);
  });

  it('marks Christmas Eve and Christmas Day', () => {
    expect(christmasMoment('2026-12-24')).toBe('eve');
    expect(christmasMoment('2026-12-25')).toBe('day');
    expect(christmasMoment('2026-12-26')).toBe(null);
    expect(christmasMoment('2026-06-25')).toBe(null);
  });

  it('never puts a student who is short on the nice list', () => {
    expect(festiveVerdict('budget', 'lime', null)).toMatch(/^Nice list/);
    expect(festiveVerdict('budget', 'red', null)).toMatch(/Naughty/);
    expect(festiveVerdict('recovery', 'red', 'eve')).not.toMatch(/nice list\./);
    expect(festiveVerdict('budget', 'red', 'eve')).not.toMatch(/nice list/);
  });

  it('loads the sleigh by tier', () => {
    expect(sleighLoad('lime')).toBe('presents');
    expect(sleighLoad(undefined)).toBe('presents');
    expect(sleighLoad('orange')).toBe('mixed');
    expect(sleighLoad('red')).toBe('coal');
  });
});
