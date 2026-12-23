'use client';

import { useEffect, useState } from 'react';
import { readPass, type PassState } from '@/lib/pass';
import { watch } from '@/lib/storage';

/** The pass as saved in this browser. Undefined until the page has loaded it. */
export function usePass(): PassState | undefined {
  const [state, setState] = useState<PassState>();
  useEffect(() => watch(() => setState(readPass())), []);
  return state;
}
