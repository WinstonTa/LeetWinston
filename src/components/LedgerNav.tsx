'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { neighbors, parseTrail, readTrailText } from '@/lib/ledger-nav';

const subscribe = () => () => {};

/** Back to the list as it was filtered, and on to the problem before or after this one in it. */
export function LedgerNav({ slug, problems }: { slug: string; problems: { slug: string; title: string }[] }) {
  const stored = useSyncExternalStore(subscribe, readTrailText, () => '');
  const { query, previous, next } = neighbors(slug, problems.map((p) => p.slug), parseTrail(stored));
  const title = (s: string) => problems.find((p) => p.slug === s)?.title ?? s;

  return (
    <nav aria-label="Problems in this list" className="mt-16 flex flex-wrap justify-between gap-x-8 gap-y-3 border-t border-rule pt-5">
      <span>{previous && <Link href={`/problems/${previous}`} rel="prev">Previous: {title(previous)}</Link>}</span>
      <Link href={query ? `/solutions?${query}#problems` : '/solutions#problems'}>Back to the list</Link>
      <span>{next && <Link href={`/problems/${next}`} rel="next">Next: {title(next)}</Link>}</span>
    </nav>
  );
}
