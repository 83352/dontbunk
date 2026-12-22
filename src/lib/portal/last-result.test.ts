import { describe, expect, it } from 'vitest';
import type { AttendanceResult } from '@/domain/attendance/types';
import { describeLast, lastResultOf, parseLastResult } from './last-result';

const result = (partial: { periodsRequired: number | null; reachable: boolean }, maximumBunks = 12) => ({
  maximumBunks, currentPercentage: 80, recoveryToTarget: { ...partial, bestAchievablePercentage: 72.5 },
}) as unknown as AttendanceResult;

describe('the last result kept on the device', () => {
  it('keeps the card’s headline for each case', () => {
    expect(lastResultOf(result({ reachable: true, periodsRequired: 0 }), 5)).toEqual({ mode: 'budget', headline: 12, currentPercentage: 80, fetchedAt: 5 });
    expect(lastResultOf(result({ reachable: true, periodsRequired: 28 }), 5)).toMatchObject({ mode: 'recovery', headline: 28 });
    expect(lastResultOf(result({ reachable: false, periodsRequired: null }), 5)).toMatchObject({ mode: 'unreachable', headline: 72.5 });
  });
  it('reads back what it wrote and nothing else', () => {
    const last = lastResultOf(result({ reachable: true, periodsRequired: 0 }), 5);
    expect(parseLastResult(JSON.stringify({ v: 1, roll: 'x', ...last }))).toEqual(last);
    for (const raw of [null, '', '{', '[]', '{"v":1}', JSON.stringify({ v: 2, ...last }), JSON.stringify({ v: 1, ...last, headline: 'lots' })]) expect(parseLastResult(raw)).toBeNull();
  });
  it('says it in the card’s words', () => {
    const base = { currentPercentage: 80, fetchedAt: 5 };
    expect(describeLast({ ...base, mode: 'budget', headline: 1 }).label).toBe('period you could bunk');
    expect(describeLast({ ...base, mode: 'recovery', headline: 1 }).label).toBe('period to get back to 75%');
    expect(describeLast({ ...base, mode: 'unreachable', headline: 72.5 }).number).toBe('72.50%');
  });
});
