'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import { useHatHint } from '@/lib/season/use-hat-hint';
import { HatHintTag } from './HatHint';
import { SantaHatArt } from './ornaments';

export const SLEIGH_EVENT = 'dontbunk:sleigh';
const TAPS_FOR_SLEIGH = 5;
const TAP_WINDOW_MS = 4000;

/**
 * The hat on the logo's "d". Each tap gives it a wobble; five taps inside a few seconds send the sleigh
 * (Sleigh.tsx) across the sky. Shown only while the decorations are up.
 */
export function SantaHat() {
  const taps = useRef<number[]>([]);
  const hat = useRef<HTMLButtonElement>(null);
  const [streak, setStreak] = useState(0);
  const hint = useHatHint(streak, TAPS_FOR_SLEIGH);
  // A run that stalls starts over, and so does the countdown on the tag.
  useEffect(() => {
    if (streak === 0) return;
    const timer = window.setTimeout(() => setStreak(0), TAP_WINDOW_MS);
    return () => window.clearTimeout(timer);
  }, [streak]);

  function tap() {
    const element = hat.current;
    if (element) {
      // Restarted on every tap, so quick taps each wobble.
      element.removeAttribute('data-tapped');
      void element.offsetWidth;
      element.setAttribute('data-tapped', '');
    }
    const now = Date.now();
    taps.current = [...taps.current.filter((at) => now - at < TAP_WINDOW_MS), now];
    if (taps.current.length >= TAPS_FOR_SLEIGH) {
      taps.current = [];
      setStreak(0);
      hint.done();
      window.dispatchEvent(new CustomEvent(SLEIGH_EVENT));
      return;
    }
    setStreak(taps.current.length);
  }

  return (
    <Fragment>
    <button ref={hat} type="button" className="xmas-only xmas-block xmas-hat" data-hint={hint.inviting ? '' : undefined} onClick={tap} onAnimationEnd={() => hat.current?.removeAttribute('data-tapped')} aria-label="Santa hat. Tap it a few times.">
      <SantaHatArt />
    </button>
    <HatHintTag label={hint.label} className="xmas-only xmas-block" />
    </Fragment>
  );
}

const BULBS = Array.from({ length: 44 }, (_, index) => index);

/** A string of lights along the header's bottom edge: a scalloped wire, a bulb at each low point. */
export function HeaderLights() {
  return (
    <div className="xmas-only xmas-block xmas-lights" aria-hidden="true">
      {/* One scallop per bulb, dipping where each bulb hangs. */}
      <svg className="xmas-lights-wire">
        <defs>
          <pattern id="xmas-wire" width="56" height="12" patternUnits="userSpaceOnUse" x="14">
            <path d="M0 1Q28 9 56 1" fill="none" stroke="var(--xmas-wire)" strokeWidth="1.5" />
          </pattern>
        </defs>
        <rect width="100%" height="12" fill="url(#xmas-wire)" />
      </svg>
      <div className="xmas-lights-row">
        {BULBS.map((index) => (
          <span key={index} className="xmas-bulb">
            <svg viewBox="0 0 8 12">
              <rect className="xmas-bulb-cap" x="2" y="0" width="4" height="3" />
              <path className="xmas-bulb-glass" d="M4 2.5C1.2 2.5.8 6 1.2 8.2 1.6 10.4 2.8 11.4 4 11.4s2.4-1 2.8-3.2C7.2 6 6.8 2.5 4 2.5z" />
            </svg>
          </span>
        ))}
      </div>
    </div>
  );
}
