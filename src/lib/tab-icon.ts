import type { Season } from './season/season';

// The browser-tab icon follows the sun (see TabIcon). Next links the night icons itself, from
// src/app/icon.svg and favicon.ico; the day twins, and every icon's seasonal twin wearing a hat (a Santa
// hat at Christmas, a party hat at New Year), are drawn by scripts/brand-assets.mjs into public/. The
// home-screen icon (apple-icon.png) only takes the hat: it has no day twin.
const FILES: Record<string, { day?: string; christmas: string; newyear: string; dayChristmas?: string; dayNewyear?: string }> = {
  '/icon.svg': { day: '/icon-day.svg', christmas: '/icon-xmas.svg', newyear: '/icon-ny.svg', dayChristmas: '/icon-day-xmas.svg', dayNewyear: '/icon-day-ny.svg' },
  '/favicon.ico': { day: '/favicon-day.ico', christmas: '/favicon-xmas.ico', newyear: '/favicon-ny.ico', dayChristmas: '/favicon-day-xmas.ico', dayNewyear: '/favicon-day-ny.ico' },
  '/apple-icon.png': { christmas: '/apple-icon-xmas.png', newyear: '/apple-icon-ny.png' },
};

function fileFor(path: string, day: boolean, season: Season | null): string | null {
  const files = FILES[path];
  if (!files) return null;
  if (season === 'christmas') return (day && files.dayChristmas) || files.christmas;
  if (season === 'newyear') return (day && files.dayNewyear) || files.newyear;
  return day ? files.day ?? null : null;
}

/** The part of a `<link>` this needs, so tests can use a plain object. */
export type IconLink = {
  getAttribute(name: string): string | null;
  setAttribute(name: string, value: string): void;
};

const NIGHT = 'data-night-href';
const WRITTEN = 'data-written-href';

/**
 * Points each icon link at the day or the night file, wearing the season's hat while `season` is set.
 * Returns whether it changed any link. Safe to call again and again: it writes only where a link is
 * wrong. A link's own href is read as the night original unless it is the one written here, so a link
 * Next or React re-renders with a new href (a new hash after a deploy, say) is picked up too. Other
 * links are left alone.
 */
export function applyTabIcon(links: Iterable<IconLink>, day: boolean, season: Season | null = null): boolean {
  let changed = false;
  for (const link of links) {
    const href = link.getAttribute('href');
    if (!href) continue;
    const original = href === link.getAttribute(WRITTEN) ? (link.getAttribute(NIGHT) ?? href) : href;
    const path = original.split('?')[0];
    if (!FILES[path]) continue;
    // The day and seasonal files have no content hash, so they are fetched as they are.
    const wanted = fileFor(path, day, season) ?? original;
    link.setAttribute(NIGHT, original);
    link.setAttribute(WRITTEN, wanted);
    if (href !== wanted) {
      link.setAttribute('href', wanted);
      changed = true;
    }
  }
  return changed;
}
