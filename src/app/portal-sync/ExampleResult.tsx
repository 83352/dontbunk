import { Ruler } from './ResultCard';

/**
 * What signing in gets you, on the sign-in page, before anyone types a password into it. Marked as an example, with
 * made-up numbers that agree with each other: 246 of 300 attended with 200 periods left, so 71 can go.
 */
export function ExampleResult() {
  return (
    <figure className="max-w-[520px]">
      <figcaption className="mb-2.5 text-small text-muted"><b className="font-bold text-ink">Example.</b> What you see once you&rsquo;re signed in.</figcaption>
      <div className="slip">
        <div className="bg-tier-lime text-tier-lime-ink">
          <div className="flex items-end gap-3.5 px-4 pt-4 pb-3">
            <span className="-ml-[2px] font-display text-[76px] leading-[.86] tracking-[-.01em]">71</span>
            <p className="max-w-[15em] text-[16px] leading-[1.3] font-bold tracking-[-.01em]">periods you can bunk and still finish at 75%</p>
          </div>
          <Ruler current={82} target={75} />
        </div>
        <div className="flex items-baseline gap-3 border-t border-edge px-4 py-3.5">
          <span className="font-display text-[28px] leading-none text-present">Yes.</span>
          <p className="text-[14px] leading-[1.35] font-semibold">Bunk all 7 periods tomorrow and you&rsquo;ve still got 64 left.</p>
        </div>
      </div>
    </figure>
  );
}
