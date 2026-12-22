'use client';

import { useRef, type RefObject } from 'react';
import { useSheetDrag } from '@/lib/use-drag';

/**
 * The bar along the top of a pop-up: its title and Close, kept in view while the content scrolls. On phones the
 * pop-up is a sheet, so the bar also has a grip and can be dragged down to close it.
 */
export function SheetHeader({ dialog, title, titleId, closeLabel, large = false }: {
  dialog: RefObject<HTMLDialogElement | null>;
  title: string;
  titleId: string;
  closeLabel?: string;
  /** A page-like pop-up (help) rather than a quick look at a day. */
  large?: boolean;
}) {
  const bar = useRef<HTMLDivElement>(null);
  useSheetDrag(bar, dialog);
  return (
    <div ref={bar} className={`sheet-bar sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-rule bg-panel py-3 ${large ? 'px-5' : 'px-4'}`}>
      <h2 id={titleId} className={large ? 'section-title min-w-0 text-[19px]' : 'min-w-0 text-[15px] leading-[1.3] font-bold'}>{title}</h2>
      <button type="button" onClick={() => dialog.current?.close()} className="btn-secondary shrink-0" aria-label={closeLabel}>Close</button>
    </div>
  );
}
