/** DayCard's stand-in while a returning student's saved answers are read (see SyncedResult) and while the page loads. */
export function DayCardSkeleton({ untilRead }: { untilRead?: 'kept' }) {
  return (
    <div aria-hidden="true" data-until-read={untilRead} className="slip">
      <div className="flex h-11 items-center gap-4 border-b border-edge px-4"><span className="skeleton h-3 flex-1" /><span className="skeleton h-3 flex-1" /></div>
      <div className="grid gap-3 px-4 pt-3.5 pb-4">
        <span className="skeleton h-9 w-24" />
        <span className="skeleton h-4 w-[82%]" />
        <span className="skeleton h-3 w-[56%]" />
      </div>
      <div className="h-11 border-t border-rule" />
    </div>
  );
}
