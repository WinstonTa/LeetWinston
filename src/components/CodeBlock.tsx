'use client';

import { useRef } from 'react';
import { CopyButton } from './CopyButton';

/** Highlighted source (HTML produced by Shiki, which escapes the code) with a copy button. */
export function CodeBlock({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className="mt-3">
      <div className="flex justify-end">
        <CopyButton label="Copy code" text={() => ref.current?.textContent ?? ''} />
      </div>
      <div ref={ref} className="code" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
