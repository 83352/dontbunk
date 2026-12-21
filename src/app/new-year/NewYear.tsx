'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import { useHatHint } from '@/lib/season/use-hat-hint';
import { HatHintTag } from '../christmas/HatHint';
import { fireworksMessage, newYearVerdict } from '@/lib/season/new-year';
import type { ResultMode, Tier } from '@/lib/season/season';

const FIREWORKS_EVENT = 'dontbunk:fireworks';
const TAPS = 5;
const TAP_WINDOW_MS = 4000;
const SHOW_MS = 3600;

/** A paper party hat on the logo's "d". Five taps inside a few seconds set off the fireworks. */
export function PartyHat() {
  const taps = useRef<number[]>([]);
  const hat = useRef<HTMLButtonElement>(null);
  const [streak, setStreak] = useState(0);
  const hint = useHatHint(streak, TAPS);
  // A run that stalls starts over, and so does the countdown on the tag.
  useEffect(() => {
    if (streak === 0) return;
    const timer = window.setTimeout(() => setStreak(0), TAP_WINDOW_MS);
    return () => window.clearTimeout(timer);
  }, [streak]);

  function tap() {
    const element = hat.current;
    if (element) {
      element.removeAttribute('data-tapped');
      void element.offsetWidth;
      element.setAttribute('data-tapped', '');
    }
    const now = Date.now();
    taps.current = [...taps.current.filter((at) => now - at < TAP_WINDOW_MS), now];
    if (taps.current.length >= TAPS) {
      taps.current = [];
      setStreak(0);
      hint.done();
      window.dispatchEvent(new CustomEvent(FIREWORKS_EVENT));
      return;
    }
    setStreak(taps.current.length);
  }

  return (
    <Fragment>
    <button ref={hat} type="button" className="ny-only ny-hat" data-hint={hint.inviting ? '' : undefined} onClick={tap} onAnimationEnd={() => hat.current?.removeAttribute('data-tapped')} aria-label="Party hat. Tap it a few times.">
      <svg viewBox="0 0 24 30" aria-hidden="true">
        <path d="M12 4 3 27h18z" fill="#b7f14a" stroke="#000" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M9.2 11.2 15 13.6M6.9 17.1 17.4 21.3" stroke="#ff4b00" strokeWidth="2.6" />
        <path d="M12 4 3 27h18z" fill="none" stroke="#000" strokeWidth="1.6" strokeLinejoin="round" />
        <g className="ny-tassel">
          <path d="M12 4.5 9.5.8M12 4.5 12 .2M12 4.5 14.5.8" stroke="#f4d035" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      </svg>
    </button>
    <HatHintTag label={hint.label} className="ny-only" />
    </Fragment>
  );
}

const PENNANTS = ['#b7f14a', '#ff4b00', '#f4d035', '#fffdf7'];

/** Cut-paper bunting along the header's bottom edge, in the house colours. */
export function HeaderBunting() {
  return (
    <div className="ny-only ny-bunting" aria-hidden="true">
      <svg>
        <defs>
          <pattern id="ny-bunting" width="88" height="20" patternUnits="userSpaceOnUse" x="6">
            <path d="M0 1.5Q44 6 88 1.5" fill="none" stroke="var(--ny-string)" strokeWidth="1.4" />
            {PENNANTS.map((fill, index) => {
              const x = 4 + index * 22;
              const t = (x + 7) / 88;
              const y = 1.5 + 9 * t * (1 - t); // on the string's curve
              return <path key={fill} d={`M${x} ${y}h14l-7 ${12 - index % 2}z`} fill={fill} stroke="var(--ny-edge)" strokeWidth="1.2" strokeLinejoin="round" />;
            })}
          </pattern>
        </defs>
        <rect width="100%" height="20" fill="url(#ny-bunting)" />
      </svg>
    </div>
  );
}

/** The result card's New Year line, in the tier's own ink. CSS picks New Year's Day's line (data-ny). */
export function NewYearVerdict({ mode, tier }: { mode: ResultMode; tier: Tier }) {
  return (
    <p className="ny-only ny-flex mt-3 items-center gap-2 border-t border-dashed border-current/40 pt-2.5 text-[13.5px] leading-[1.35] font-bold">
      <svg viewBox="0 0 16 16" className="size-[16px] flex-none" aria-hidden="true" fill="currentColor">
        <path d="M8 0 9.4 6.6 16 8 9.4 9.4 8 16 6.6 9.4 0 8 6.6 6.6z" />
      </svg>
      <span className="ny-ordinary">{newYearVerdict(mode, tier, null)}</span>
      <span className="ny-day-only">{newYearVerdict(mode, tier, 'day')}</span>
    </p>
  );
}

/** A starburst in 1 January's tile corner. */
export function NewYearMark() {
  return (
    <span className="ny-only ny-day-mark" aria-hidden="true">
      <svg viewBox="0 0 16 16" className="block size-full">
        <path d="M8 0 9.4 6.6 16 8 9.4 9.4 8 16 6.6 9.4 0 8 6.6 6.6z" fill="#f4d035" stroke="#111" strokeWidth="1" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

const BURSTS = [
  { left: '22%', top: '20%', colour: '#b7f14a', delay: 0, size: 120 },
  { left: '72%', top: '14%', colour: '#ff4b00', delay: 450, size: 150 },
  { left: '50%', top: '32%', colour: '#f4d035', delay: 950, size: 110 },
];
const RAYS = Array.from({ length: 12 }, (_, index) => index * 30);

/** Three paper fireworks over the page, then a line by tier. Under reduced motion only the line shows. */
export function Fireworks() {
  const [show, setShow] = useState<{ id: number; tier?: string } | null>(null);

  useEffect(() => {
    const fire = () => {
      const tier = document.querySelector('[data-result-tier]')?.getAttribute('data-result-tier') ?? undefined;
      setShow((current) => current ?? { id: Date.now(), tier });
    };
    window.addEventListener(FIREWORKS_EVENT, fire);
    return () => window.removeEventListener(FIREWORKS_EVENT, fire);
  }, []);

  useEffect(() => {
    if (!show) return;
    const timer = window.setTimeout(() => setShow(null), SHOW_MS);
    return () => window.clearTimeout(timer);
  }, [show]);

  return (
    <>
      {show && (
        <div key={show.id} className="xmas-sky" aria-hidden="true">
          {BURSTS.map((burst) => (
            <svg key={burst.left} viewBox="-50 -50 100 100" className="ny-burst" style={{ left: burst.left, top: burst.top, width: burst.size, height: burst.size, animationDelay: `${burst.delay}ms`, color: burst.colour }}>
              {RAYS.map((angle) => (
                <g key={angle} transform={`rotate(${angle})`}>
                  <path d="M0 -16V-38" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
                  <circle cx="0" cy="-45" r="2.6" fill="currentColor" />
                </g>
              ))}
            </svg>
          ))}
        </div>
      )}
      <p className="sr-only" aria-live="polite">{show ? fireworksMessage(show.tier) : ''}</p>
      {show && (
        <p key={`note-${show.id}`} className="xmas-note pop px-4 py-2.5 text-[14px] leading-snug font-bold text-ink" aria-hidden="true">
          {fireworksMessage(show.tier)}
        </p>
      )}
    </>
  );
}
