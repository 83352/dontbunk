import { seasonFor, type ResultMode, type Tier } from './season';

/** 1 to 7 January, by an IST date string (YYYY-MM-DD). */
export function isNewYearSeason(istDate: string): boolean {
  return seasonFor(istDate) === 'newyear';
}

export type NewYearMoment = 'day' | null;

export function newYearMoment(istDate: string): NewYearMoment {
  return isNewYearSeason(istDate) && istDate.slice(8, 10) === '01' ? 'day' : null;
}

/** The result card's New Year line: a resolution that matches the tier, never a cheerier one. */
export function newYearVerdict(mode: ResultMode, tier: Tier, moment: NewYearMoment): string {
  if (mode === 'unreachable') return 'A hard term. A new year to rebuild.';
  if (mode === 'recovery') return 'Resolution: back to 75%. Classes first.';
  if (moment === 'day') return tier === 'red' ? 'Happy New Year. Resolution: every class.' : 'Happy New Year. A fresh start, same 75%.';
  switch (tier) {
    case 'lime': return 'New year, strong start. Keep it going.';
    case 'yellow': return 'A good start to the year. Easy on the bunks.';
    case 'orange': return 'Resolution: go to class. It’s close.';
    case 'red': return 'Resolution: every class this month.';
  }
}

/** The party hat's Easter egg: fireworks, and a line by the result card's tier. */
export function fireworksMessage(tier: string | undefined): string {
  if (tier === 'red') return 'Happy New Year. Now, to class.';
  if (tier === 'orange') return 'Happy New Year. Close call this term.';
  return 'Happy New Year. Bunk responsibly.';
}
