'use client';

import { useCallback, useEffect, useState } from 'react';
import { storage } from '@/lib/storage';

/** The ids finished in one game, kept in this browser. */
export function useProgress(key: string): [string[], (id: string) => void] {
  const [done, setDone] = useState<string[]>([]);

  useEffect(() => setDone((storage.get(key) ?? '').split(',').filter(Boolean)), [key]);

  const complete = useCallback(
    (id: string) =>
      setDone((all) => {
        if (all.indexOf(id) !== -1) return all;
        const next = all.concat(id);
        storage.set(key, next.join(','));
        return next;
      }),
    [key]
  );

  return [done, complete];
}
