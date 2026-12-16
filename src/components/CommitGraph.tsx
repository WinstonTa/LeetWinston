'use client';

import { useRef, type ReactNode } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Draws the history's line as the visitor scrolls. Without scripts, or with reduced motion, it is simply there. */
export function CommitGraph({ children }: { children: ReactNode }) {
  const root = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        for (const rail of gsap.utils.toArray<HTMLElement>('[data-rail]', root.current)) {
          gsap.fromTo(
            rail,
            { clipPath: 'inset(0 0 100% 0)' },
            { clipPath: 'inset(0 0 0% 0)', ease: 'none', scrollTrigger: { trigger: rail, start: 'top 80%', end: 'bottom 90%', scrub: true } },
          );
        }
      });
    },
    { scope: root },
  );

  return <ol ref={root}>{children}</ol>;
}
