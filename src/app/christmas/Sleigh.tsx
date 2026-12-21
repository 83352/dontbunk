'use client';

import { useEffect, useState } from 'react';
import { sleighLoad, sleighMessage, type SleighLoad } from '@/lib/season/christmas';
import { SLEIGH_EVENT } from './HeaderDecor';
import { Coal, Present, SleighArt } from './ornaments';

const FLIGHT_MS = 4300;
const DROPS = [12, 24, 36, 48, 60, 72, 84];

/**
 * The hat's Easter egg: a sleigh crosses the top of the screen and drops presents, coal or a mix,
 * by the result card's tier (red: coal; orange: some of each; otherwise presents). Before a result,
 * it brings presents. Under reduced motion only the note shows.
 */
export function Sleigh() {
  const [flight, setFlight] = useState<{ id: number; load: SleighLoad } | null>(null);

  useEffect(() => {
    const fly = () => {
      const tier = document.querySelector('[data-result-tier]')?.getAttribute('data-result-tier') ?? undefined;
      setFlight((current) => current ?? { id: Date.now(), load: sleighLoad(tier) });
    };
    window.addEventListener(SLEIGH_EVENT, fly);
    return () => window.removeEventListener(SLEIGH_EVENT, fly);
  }, []);

  useEffect(() => {
    if (!flight) return;
    const timer = window.setTimeout(() => setFlight(null), FLIGHT_MS);
    return () => window.clearTimeout(timer);
  }, [flight]);

  return (
    <>
      {flight && (
        <div key={flight.id} className="xmas-sky" aria-hidden="true">
          <div className="xmas-sleigh"><SleighArt /></div>
          {DROPS.map((left, index) => {
            const coal = flight.load === 'coal' || (flight.load === 'mixed' && index % 2 === 1);
            const Drop = coal ? Coal : Present;
            return (
              <span
                key={left}
                className="xmas-drop"
                style={{
                  left: `${left}vw`,
                  // Let go as the sleigh passes overhead.
                  animationDelay: `${300 + left * 24}ms`,
                  ['--drift-x' as string]: `${index % 2 ? 26 : 44}px`,
                  ['--spin' as string]: `${index % 2 ? -140 : 190}deg`,
                }}
              >
                <Drop />
              </span>
            );
          })}
        </div>
      )}
      <p className="sr-only" aria-live="polite">{flight ? sleighMessage(flight.load) : ''}</p>
      {flight && (
        <p key={`note-${flight.id}`} className="xmas-note pop px-4 py-2.5 text-[14px] leading-snug font-bold text-ink" aria-hidden="true">
          {sleighMessage(flight.load)}
        </p>
      )}
    </>
  );
}
