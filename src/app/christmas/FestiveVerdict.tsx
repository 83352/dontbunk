import { festiveVerdict, type ResultMode, type Tier } from '@/lib/season/christmas';
import { HollySprig } from './ornaments';

/**
 * The result card's Christmas line: where the student stands on the list, in the tier's own ink.
 * All three days' lines are drawn and CSS picks one (data-xmas), so the server render always matches.
 */
export function FestiveVerdict({ mode, tier }: { mode: ResultMode; tier: Tier }) {
  return (
    <p className="xmas-only xmas-flex mt-3 items-center gap-2 border-t border-dashed border-current/40 pt-2.5 text-[13.5px] leading-[1.35] font-bold">
      <HollySprig className="size-[18px] flex-none" />
      <span className="xmas-ordinary">{festiveVerdict(mode, tier, null)}</span>
      <span className="xmas-eve-only">{festiveVerdict(mode, tier, 'eve')}</span>
      <span className="xmas-day-only">{festiveVerdict(mode, tier, 'day')}</span>
    </p>
  );
}
