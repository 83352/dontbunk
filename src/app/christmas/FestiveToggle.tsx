'use client';

import { toggleFestive } from '@/lib/season/season';

/**
 * The header's Christmas switch, beside light/dark. It shows only in December (data-season) and
 * says what it does: a tree with a lit star while the decorations are up. CSS picks the icon and the
 * name, so the first paint is already right; the choice is kept until next December.
 */
export function FestiveToggle() {
  return (
    <button
      type="button"
      onClick={toggleFestive}
      className="xmas-season-only xmas-switch size-11 cursor-pointer items-center justify-center text-header-ink transition-[color,scale] duration-150 ease-out hover:text-header-accent active:scale-90"
    >
      <svg viewBox="0 0 16 16" width={18} height={18} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={32 / 18} strokeLinecap="square" strokeLinejoin="miter">
        <g className="season-xmas">
          <path d="M8 3.5 3 12h10z" />
          <path d="M8 12v2.5" />
          <g className="xmas-switch-on">
            <path d="M8 .2 9 2.2 8 4.2 7 2.2z" fill="var(--xmas-gold)" stroke="var(--xmas-gold)" strokeWidth={1} />
          </g>
        </g>
        {/* New Year: a four-point sparkle, filled while the decorations are up. */}
        <g className="season-ny" strokeWidth={1.4}>
          <path d="M8 1.5 9.3 6.7 14.5 8 9.3 9.3 8 14.5 6.7 9.3 1.5 8 6.7 6.7z" />
          <path className="xmas-switch-on" d="M8 1.5 9.3 6.7 14.5 8 9.3 9.3 8 14.5 6.7 9.3 1.5 8 6.7 6.7z" fill="var(--xmas-gold)" stroke="none" />
        </g>
      </svg>
      <span className="season-xmas xmas-switch-on sr-only">Turn off the Christmas decorations</span>
      <span className="season-xmas xmas-switch-off sr-only">Turn on the Christmas decorations</span>
      <span className="season-ny xmas-switch-on sr-only">Turn off the New Year decorations</span>
      <span className="season-ny xmas-switch-off sr-only">Turn on the New Year decorations</span>
    </button>
  );
}
