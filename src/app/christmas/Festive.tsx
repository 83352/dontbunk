'use client';

import { useSyncExternalStore } from 'react';
import { festiveSeason, subscribeFestive } from '@/lib/season/season';
import { Fireworks } from '../new-year/NewYear';
import { Sleigh } from './Sleigh';
import { Snow } from './Snow';

/** The edition's moving parts, mounted only while the decorations are up; off, nothing runs at all. */
export function Festive() {
  const season = useSyncExternalStore(subscribeFestive, festiveSeason, () => '');
  if (!season) return null;
  if (season === 'newyear') {
    return (
      <>
        <Snow confetti />
        <Fireworks />
      </>
    );
  }
  return (
    <>
      <Snow />
      <Sleigh />
    </>
  );
}
