'use client';

import { useEffect, useState } from 'react';
import { announce, storage, watch } from '@/lib/storage';
import { TYPING_KEY } from '@/lib/typing';

const read = () => storage.get(TYPING_KEY) !== 'off';

/** Whether keywords typed in English letters turn into Malayalam. Shared by every editor. */
export function useTyping(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(true);
  useEffect(() => {
    setOn(read());
    return watch(() => setOn(read()));
  }, []);
  return [
    on,
    (next) => {
      storage.set(TYPING_KEY, next ? 'on' : 'off');
      setOn(next);
      announce();
    },
  ];
}
