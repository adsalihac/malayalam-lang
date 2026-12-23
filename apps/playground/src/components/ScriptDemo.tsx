'use client';

import { useState } from 'react';
import { convertScript, type Script } from '@malayalamlang/core';
import { HighlightedCode } from './HighlightedCode';
import { ScriptSwitch } from './ScriptSwitch';

const PROGRAM = `ഫങ്ക്ഷൻ fare(km) {
  എങ്കിൽ (km <= 2) {
    മടങ്ങി 10
  }
  മടങ്ങി 10 + (km - 2) * 2
}

കാണിക്കുക(fare(12))`;

export function ScriptDemo() {
  const [script, setScript] = useState<Script>('malayalam');
  return (
    <div className="rounded-lg border bg-surface">
      <div className="border-b p-2">
        <ScriptSwitch value={script} onChange={setScript} />
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-base leading-8 sm:p-5">
        <HighlightedCode code={convertScript(PROGRAM, script)} />
      </pre>
    </div>
  );
}
