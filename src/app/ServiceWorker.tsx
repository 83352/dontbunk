'use client';

import { useEffect } from 'react';

/**
 * Registers public/sw.js, whose only job is the offline page. Production only: in development it would sit between
 * the browser and the dev server for every project on this port.
 */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    // Never worth an error: without it, a dead connection shows the browser's own page, as before.
    navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).catch(() => {});
  }, []);
  return null;
}
