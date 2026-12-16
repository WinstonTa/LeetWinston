'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const PAGES = [
  { href: '/', label: 'About' },
  { href: '/solutions', label: 'Solutions' },
];

const STYLE = 'py-1 text-ink no-underline decoration-signal decoration-[3px] underline-offset-8 hover:underline aria-[current=page]:underline';

/** The site's own pages, with the one being read underlined. */
export function NavLinks() {
  return <PageLinks path={usePathname()} />;
}

export function PageLinks({ path }: { path?: string }) {
  return PAGES.map((p) => (
    <Link key={p.href} href={p.href} aria-current={path === p.href ? 'page' : undefined} className={STYLE}>
      {p.label}
    </Link>
  ));
}
