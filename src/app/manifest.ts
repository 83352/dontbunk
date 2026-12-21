import type { MetadataRoute } from 'next';
import { currentIstDate } from '@/domain/schedule/calendar';
import { seasonFor } from '@/lib/season/season';

// Read per request, so the icons put on a hat for a seasonal edition (a Santa hat in December, a party
// hat from 1 to 7 January, by the IST date) and take it off after. Only a phone that installs the app in
// season gets the hatted icon; one already installed keeps the icon it was given.
export const dynamic = 'force-dynamic';

const SEASON_TAG = { christmas: '-xmas', newyear: '-ny' } as const;

export default function manifest(): MetadataRoute.Manifest {
  const season = seasonFor(currentIstDate(new Date()));
  const tag = season ? SEASON_TAG[season] : '';
  return {
    name: 'dontbunk',
    short_name: 'dontbunk',
    description: 'Check your safe bunk count in seconds.',
    start_url: '/',
    display: 'standalone',
    // The splash screen sits behind the page, so it matches the cream paper
    // background; theme_color tints the browser chrome, which sits against the
    // black site header.
    background_color: '#f5f2e9',
    theme_color: '#111111',
    icons: [
      {
        src: `/icon-512${tag}.png`,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        // A separate file, not the 'any' icon reused: Android crops a maskable
        // icon to a circle, so this one keeps the mark inside the middle 80%
        // and bleeds its background to the edge.
        src: `/icon-512-maskable${tag}.png`,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
