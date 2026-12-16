'use client';

import { useSyncExternalStore } from 'react';
import { THEME_KEY, isTheme, type Theme } from '@/lib/theme';

const CHANGED = 'themechange';
const systemDark = () => window.matchMedia('(prefers-color-scheme: dark)');

function current(): Theme {
  const chosen = document.documentElement.dataset.theme;
  return isTheme(chosen) ? chosen : systemDark().matches ? 'dark' : 'light';
}

function subscribe(onChange: () => void) {
  const media = systemDark();
  media.addEventListener('change', onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    media.removeEventListener('change', onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

/** A sun-and-moon slider. The choice is remembered in this browser. */
export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, () => current() === 'dark', () => false);

  const toggle = () => {
    const next: Theme = current() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Not remembered, but the switch still works for this visit.
    }
    window.dispatchEvent(new Event(CHANGED));
  };

  return (
    <button type="button" role="switch" aria-checked={dark} aria-label="Dark mode" onClick={toggle} className="group flex cursor-pointer items-center gap-2 py-1">
      <span aria-hidden className="text-soft">☀</span>
      <span className="relative h-6 w-11 rounded-full border border-rule bg-paper-2">
        {/* Positioned by CSS from the color scheme, so it is right before React loads. */}
        <span className="theme-knob absolute top-[2px] size-[18px] rounded-full bg-ink transition-[left]" />
      </span>
      <span aria-hidden className="text-soft">☾</span>
    </button>
  );
}
