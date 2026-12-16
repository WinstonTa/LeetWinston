import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE } from '@/lib/site';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-6 pb-24 pt-16">
      <h1 className="max-w-[24ch] text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">{SITE.tagline}</h1>
      <p className="mt-8">
        <Link href="/solutions" className="inline-block rounded-full bg-signal px-5 py-3 font-semibold text-on-signal no-underline">
          See the solutions
        </Link>
      </p>
    </main>
  );
}
