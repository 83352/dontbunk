'use client';

import { useEffect } from 'react';
import { isDaytimeInHyderabad } from '@/domain/schedule/sun';
import { applyTabIcon } from '@/lib/tab-icon';
import { festiveSeason, subscribeFestive } from '@/lib/season/season';

/**
 * Switches the browser-tab icon with the sun in Hyderabad: the day icon from sunrise to sunset, the
 * usual one after. Only the tab's icon links change; the home-screen icon and the manifest stay. It acts
 * after mount, so the server render and hydration are untouched. A minute timer and visibilitychange
 * catch sunrise and sunset in a tab left open, after sleep, and in a throttled background tab; a head
 * observer puts the day icon back if React or Next re-renders a link. In development, `?sun=day|night`
 * forces it, for checking. While a seasonal edition's decorations are on, the tab icon and the
 * home-screen icon offered at "Add to home screen" wear its hat; the festive switch takes it off.
 */
export function TabIcon() {
  useEffect(() => {
    const sync = () => {
      const forced = process.env.NODE_ENV === 'production' ? null : new URLSearchParams(location.search).get('sun');
      const day = forced ? forced === 'day' : isDaytimeInHyderabad(new Date());
      const links = document.head.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]');
      applyTabIcon(links, day, festiveSeason() || null);
    };
    sync();
    const timer = setInterval(sync, 60_000);
    document.addEventListener('visibilitychange', sync);
    // Writing an unchanged link does nothing, so this settles after one pass.
    const observer = new MutationObserver(sync);
    observer.observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ['href'] });
    const unsubscribe = subscribeFestive(sync);
    return () => {
      unsubscribe();
      clearInterval(timer);
      document.removeEventListener('visibilitychange', sync);
      observer.disconnect();
    };
  }, []);
  return null;
}
