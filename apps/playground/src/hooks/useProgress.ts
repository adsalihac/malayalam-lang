'use client';

import { useCallback, useEffect, useState } from 'react';
import { announce, storage, watch } from '@/lib/storage';

const read = (key: string) => (storage.get(key) ?? '').split(',').filter(Boolean);

/** The ids finished in one game or in the lessons, kept in this browser and shared by the whole page. */
export function useProgress(key: string): [string[], (id: string) => void] {
  const [done, setDone] = useState<string[]>([]);

  // Everything on the page that shows progress hears about a change.
  useEffect(() => watch(() => setDone(read(key))), [key]);

  const complete = useCallback(
    (id: string) => {
      const all = read(key);
      if (all.indexOf(id) !== -1) return;
      storage.set(key, all.concat(id).join(','));
      announce();
    },
    [key]
  );

  return [done, complete];
}
