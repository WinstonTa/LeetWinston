'use client';

import { useState } from 'react';

/** Copies whatever `text` returns, and says whether that worked. */
export function CopyButton({ text, label, className = '' }: { text: () => string; label: string; className?: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text());
      setState('copied');
    } catch {
      setState('failed');
    }
    setTimeout(() => setState('idle'), 2000);
  };

  return (
    <button type="button" onClick={copy} className={`cursor-pointer px-1 py-1 text-pen underline underline-offset-4 ${className}`}>
      <span aria-live="polite">{state === 'copied' ? 'Copied' : state === 'failed' ? 'Could not copy' : label}</span>
    </button>
  );
}
