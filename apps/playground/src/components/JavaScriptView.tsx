'use client';

import { useState } from 'react';
import { Copy } from 'lucide-react';
import type { Compiled } from '@/lib/program';

/** The JavaScript a program becomes. */
export function JavaScriptView({ compiled }: Readonly<{ compiled: Compiled }>) {
  const [message, setMessage] = useState('');

  if (!compiled.success) {
    return <p className="p-5 text-soft">Fix the mistake in your code to see it as JavaScript.</p>;
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(compiled.code ?? '');
      setMessage('Copied');
    } catch {
      setMessage('Copying was blocked');
    }
    setTimeout(() => setMessage(''), 2000);
  };

  return (
    <div className="p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-3">
        <p className="mr-auto text-soft">This is what the browser runs.</p>
        <span role="status" className="text-soft">{message}</span>
        <button type="button" className="button button-plain h-9" onClick={copy} disabled={!compiled.code}>
          <Copy className="h-4 w-4" /> Copy
        </button>
      </div>
      <pre className="overflow-x-auto font-mono text-[15px] leading-7">{compiled.code}</pre>
    </div>
  );
}
