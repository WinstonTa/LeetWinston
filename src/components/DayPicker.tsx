'use client';

import type { MouseEvent, ReactNode } from 'react';

/**
 * Lets a pointer pick a day on the heatmap. The cells are too small and too many to be tab stops;
 * the ledger's "Solved on" field does the same job from the keyboard.
 */
export function DayPicker({ children }: { children: ReactNode }) {
  const pick = (event: MouseEvent) => {
    const day = (event.target as Element).closest('[data-day]')?.getAttribute('data-day');
    if (!day) return;
    window.history.pushState(null, '', `/solutions?day=${day}&view=all`);
    document.getElementById('problems')?.scrollIntoView();
  };
  return <div onClick={pick}>{children}</div>;
}
