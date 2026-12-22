import type { AttendanceResult } from '@/domain/attendance/types';
import { rollTag } from './plans';
import { readRawLast, writeRawLast } from './saved-answers';

/** The last result this device showed: enough to say it again when CampX or the connection is down, and no more. */
export type LastResult = {
  mode: 'budget' | 'recovery' | 'unreachable';
  /** Periods to bunk, periods in a row to attend, or the best finish, by mode. */
  headline: number;
  currentPercentage: number;
  /** When CampX was read (ms since epoch). */
  fetchedAt: number;
};

export function lastResultOf(result: AttendanceResult, fetchedAt: number): LastResult {
  const { reachable, periodsRequired, bestAchievablePercentage } = result.recoveryToTarget;
  const mode = !reachable ? 'unreachable' : (periodsRequired ?? 0) > 0 ? 'recovery' : 'budget';
  return { mode, headline: mode === 'unreachable' ? bestAchievablePercentage : mode === 'recovery' ? (periodsRequired ?? 0) : result.maximumBunks, currentPercentage: result.currentPercentage, fetchedAt };
}

/** Tolerant of a missing, corrupt or hand-edited value. */
export function parseLastResult(raw: string | null): LastResult | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<LastResult> & { v?: number };
    if (value.v !== 1 || !['budget', 'recovery', 'unreachable'].includes(value.mode ?? '')) return null;
    if (![value.headline, value.currentPercentage, value.fetchedAt].every((number) => typeof number === 'number' && Number.isFinite(number))) return null;
    return { mode: value.mode!, headline: value.headline!, currentPercentage: value.currentPercentage!, fetchedAt: value.fetchedAt! };
  } catch {
    return null;
  }
}

export function saveLastResult(result: AttendanceResult, fetchedAt: number, rollNumber: string | null): void {
  const next = JSON.stringify({ v: 1, roll: rollNumber ? rollTag(rollNumber) : null, ...lastResultOf(result, fetchedAt) });
  if (next !== readRawLast()) writeRawLast(next);
}

/** "81 periods to bunk", in the words of the card it came from. */
export function describeLast({ mode, headline }: LastResult): { number: string; label: string } {
  const periods = headline === 1 ? 'period' : 'periods';
  if (mode === 'unreachable') return { number: `${headline.toFixed(2)}%`, label: 'the best you could finish at' };
  if (mode === 'recovery') return { number: String(headline), label: `${headline === 1 ? periods : `${periods} in a row`} to get back to 75%` };
  return { number: String(headline), label: `${periods} you could bunk` };
}
