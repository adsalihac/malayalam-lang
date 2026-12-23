'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

/** Terminal commands with a copy button. */
export function Command({ text }: Readonly<{ text: string }>) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // The browser refused; the text can still be selected by hand.
    }
  };

  return (
    <div className="mt-4 flex items-start gap-2 rounded-lg bg-sunken p-2 pl-4">
      <pre className="min-w-0 flex-1 overflow-x-auto py-2 font-mono text-[15px] leading-7">{text}</pre>
      <button type="button" className="button button-quiet w-10 !px-0" onClick={copy} aria-label={copied ? 'Copied' : 'Copy'}>
        {copied ? <Check className="h-[18px] w-[18px]" /> : <Copy className="h-[18px] w-[18px]" />}
      </button>
    </div>
  );
}
