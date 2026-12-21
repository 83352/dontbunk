import { seasonFor, type ResultMode, type Tier } from './season';

export type { ResultMode, Tier } from './season';

export type ChristmasMoment = 'eve' | 'day' | null;

/** December, by an IST date string (YYYY-MM-DD). */
export function isChristmasSeason(istDate: string): boolean {
  return seasonFor(istDate) === 'christmas';
}

export function christmasMoment(istDate: string): ChristmasMoment {
  if (!isChristmasSeason(istDate)) return null;
  const day = istDate.slice(8, 10);
  return day === '24' ? 'eve' : day === '25' ? 'day' : null;
}

/** The result card's festive line: where the student stands on the list. Always the plain truth of the tier. */
export function festiveVerdict(mode: ResultMode, tier: Tier, moment: ChristmasMoment): string {
  if (moment === 'day') return 'Merry Christmas. The number keeps till tomorrow.';
  if (mode === 'unreachable') return 'A hard term. Rest well over the break.';
  if (mode === 'recovery') return 'Off the nice list for now. Classes before carols.';
  if (moment === 'eve') return tier === 'red' ? 'Christmas Eve. Every class still counts.' : 'Christmas Eve, and you’re on the nice list.';
  switch (tier) {
    case 'lime': return 'Nice list. Enjoy the holidays.';
    case 'yellow': return 'Still on the nice list. Easy on the bunks.';
    case 'orange': return 'Close to the naughty list. Go to class.';
    case 'red': return 'Naughty list for now. Every class counts.';
  }
}

/** What the sleigh drops: presents when attendance is fine, coal when it isn't, a mix in between. */
export type SleighLoad = 'presents' | 'mixed' | 'coal';

export function sleighLoad(tier: string | undefined): SleighLoad {
  if (tier === 'red') return 'coal';
  if (tier === 'orange') return 'mixed';
  return 'presents';
}

export function sleighMessage(load: SleighLoad): string {
  if (load === 'coal') return 'Coal this year. Go to class.';
  if (load === 'mixed') return 'Some presents, some coal.';
  return 'Ho ho ho. Presents for the nice list.';
}
