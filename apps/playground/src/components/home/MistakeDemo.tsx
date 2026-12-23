'use client';

import { useState } from 'react';

/** A misspelt word, and the one press that fixes it. */
export function MistakeDemo() {
  const [fixed, setFixed] = useState(false);

  return (
    <div className="overflow-hidden rounded-lg border bg-surface">
      <pre className="overflow-x-auto border-b px-5 py-6 font-mono text-xl sm:px-8 sm:text-2xl">
        {fixed ? (
          <span className="tok-keyword">കാണിക്കുക</span>
        ) : (
          <span className="underline decoration-bus decoration-wavy underline-offset-8">കാണികുക</span>
        )}
        (<span className="tok-string">&quot;ഹലോ&quot;</span>)
      </pre>
      <div role="status" className="grid min-h-[210px] content-center p-5 sm:p-8">
        {fixed ? (
          <>
            <p className="text-soft">Output</p>
            <p lang="ml" className="painted mt-1 text-5xl">ഹലോ</p>
            <button type="button" className="button button-plain mt-5 w-fit" onClick={() => setFixed(false)}>
              Break it again
            </button>
          </>
        ) : (
          <>
            <p lang="ml" className="text-2xl font-bold">‘കാണികുക’ എന്നൊരു പേര് ഇല്ല.</p>
            <p className="mt-1.5 text-lg text-soft">Nothing is named ‘കാണികുക’ yet.</p>
            <button type="button" className="button button-bus mt-5 h-12 w-fit px-6 text-lg" onClick={() => setFixed(true)}>
              Change to കാണിക്കുക
            </button>
          </>
        )}
      </div>
    </div>
  );
}
