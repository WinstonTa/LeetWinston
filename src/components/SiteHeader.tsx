import Link from 'next/link';
import { SITE } from '@/lib/site';
import { ThemeToggle } from './ThemeToggle';

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-4">
      <Link href="/" className="text-xl font-bold tracking-tight text-ink no-underline">
        {SITE.brand}
      </Link>
      <nav aria-label="Main" className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <Link href="/solutions" className="py-1">Solutions</Link>
        {SITE.links.map((l) => (
          <a key={l.href} href={l.href} className="py-1">{l.label}</a>
        ))}
        <ThemeToggle />
      </nav>
    </header>
  );
}
