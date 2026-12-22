import { useEffect, useRef, type RefObject } from 'react';

/** Movement before a touch counts as a drag, and the speed (px/ms) that finishes one early. */
const START_PX = 8;
const FLICK = 0.45;

type Drag = {
  axis: 'x' | 'y';
  /** The part that starts the drag; the part that moves is `move`. */
  handle: RefObject<HTMLElement | null>;
  move: RefObject<HTMLElement | null>;
  /** Where the moved part goes for a finger this far along: resistance, or 0 to refuse a direction. */
  follow: (distance: number) => number;
  /** How far is far enough to act. */
  threshold: number;
  /** Let go far enough, or flicked. The inline position is already cleared. */
  onRelease: (direction: 1 | -1) => void;
};

/**
 * A touch drag along one axis that the page follows directly, then either acts or settles back. Touch only: a mouse
 * has buttons for the same thing. The handle needs `touch-action` for the other axis, or the browser takes the gesture.
 */
export function useDrag(drag: Drag) {
  const latest = useRef(drag);
  useEffect(() => { latest.current = drag; });
  const { handle, move } = drag;
  useEffect(() => {
    const element = handle.current;
    if (!element) return;
    let start: { id: number; x: number; y: number; at: number } | null = null;
    let dragging = false;

    const along = (event: PointerEvent) => (latest.current.axis === 'x' ? event.clientX - start!.x : event.clientY - start!.y);
    const across = (event: PointerEvent) => (latest.current.axis === 'x' ? event.clientY - start!.y : event.clientX - start!.x);
    const settle = (animate: boolean) => {
      const target = move.current;
      if (!target) return;
      target.style.transition = animate ? 'translate .28s var(--ease-out)' : '';
      if (animate) target.addEventListener('transitionend', () => { target.style.transition = ''; }, { once: true });
      target.style.translate = '';
    };
    const down = (event: PointerEvent) => {
      if (event.pointerType !== 'touch' || !event.isPrimary) return;
      start = { id: event.pointerId, x: event.clientX, y: event.clientY, at: event.timeStamp };
      dragging = false;
    };
    const moved = (event: PointerEvent) => {
      if (!start || event.pointerId !== start.id) return;
      const distance = along(event);
      if (!dragging) {
        if (Math.abs(across(event)) > START_PX) { start = null; return; }
        if (Math.abs(distance) < START_PX) return;
        dragging = true;
        element.setPointerCapture(event.pointerId);
      }
      const target = move.current;
      if (!target) return;
      const offset = latest.current.follow(distance);
      target.style.transition = 'none';
      target.style.translate = latest.current.axis === 'x' ? `${offset}px 0` : `0 ${offset}px`;
    };
    const up = (event: PointerEvent) => {
      if (!start || event.pointerId !== start.id) return;
      const distance = along(event);
      const speed = Math.abs(distance) / Math.max(1, event.timeStamp - start.at);
      const wasDragging = dragging;
      start = null;
      if (!wasDragging) return;
      // The tap that ends a drag isn't a tap on whatever is under the finger.
      const swallow = (click: Event) => { click.stopPropagation(); click.preventDefault(); };
      element.addEventListener('click', swallow, { capture: true });
      setTimeout(() => element.removeEventListener('click', swallow, { capture: true }), 60);
      dragging = false;
      const { threshold, follow, onRelease } = latest.current;
      const allowed = Math.abs(follow(distance)) >= Math.abs(distance) * 0.9;
      if (allowed && (Math.abs(distance) > threshold || (speed > FLICK && Math.abs(distance) > 24))) {
        settle(false);
        onRelease(distance > 0 ? 1 : -1);
      } else settle(true);
    };
    const cancel = () => {
      if (dragging) settle(true);
      start = null;
      dragging = false;
    };
    element.addEventListener('pointerdown', down);
    element.addEventListener('pointermove', moved);
    element.addEventListener('pointerup', up);
    element.addEventListener('pointercancel', cancel);
    return () => {
      element.removeEventListener('pointerdown', down);
      element.removeEventListener('pointermove', moved);
      element.removeEventListener('pointerup', up);
      element.removeEventListener('pointercancel', cancel);
    };
  }, [handle, move]);
}

/** A bottom sheet's header, dragged down to close it. Only where it is a sheet (below 650px). */
export function useSheetDrag(handle: RefObject<HTMLElement | null>, dialog: RefObject<HTMLDialogElement | null>) {
  useDrag({
    axis: 'y',
    handle,
    move: dialog,
    follow: (distance) => (distance > 0 && !window.matchMedia('(min-width: 650px)').matches ? distance : 0),
    threshold: 90,
    onRelease: () => {
      const sheet = dialog.current;
      if (!sheet) return;
      sheet.setAttribute('data-dragged', '');
      sheet.close();
      setTimeout(() => { sheet.removeAttribute('data-dragged'); }, 400);
    },
  });
}
