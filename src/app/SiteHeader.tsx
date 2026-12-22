import Link from 'next/link';
import { HowItWorks } from './HowItWorksModal';
import { SchemeToggle } from './SchemeToggle';
import { FestiveToggle } from './christmas/FestiveToggle';
import { HeaderLights, SantaHat } from './christmas/HeaderDecor';
import { HeaderBunting, PartyHat } from './new-year/NewYear';

export function SiteHeader() {
  return (
    // The ink bar runs edge to edge (and under a notch); what's on it lines up with the page column.
    <header className="site-header border-b border-header-rule bg-header pt-[env(safe-area-inset-top)] text-header-ink">
      <div className="page-column flex h-[52px] items-center justify-between">
        {/* The padding widens the tap target; the negative margin keeps the word on the page column. */}
        {/* relative: the Christmas hat sits on the logo's "d". */}
        <span className="relative">
        <Link className="-ml-2.5 inline-flex min-h-11 items-center px-2.5 font-display text-[25px] leading-none tracking-[.01em] text-header-ink no-underline" href="/" aria-label="dontbunk home">
          dont<span className="text-header-accent">bunk</span>
        </Link>
        <SantaHat />
        <PartyHat />
        </span>
        <div className="flex items-center">
          <FestiveToggle />
          <SchemeToggle />
          <HowItWorks />
        </div>
      </div>
      <HeaderLights />
      <HeaderBunting />
    </header>
  );
}
