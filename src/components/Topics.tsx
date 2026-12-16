import Link from 'next/link';
import type { Count } from '@/lib/stats';

/** The most-practiced topics as plain ranked bars; the numbers are printed, so color carries nothing. */
export function Topics({ topics, limit = 10 }: { topics: Count[]; limit?: number }) {
  const shown = topics.slice(0, limit);
  const max = Math.max(1, ...shown.map((t) => t.count));
  return (
    <ul className="space-y-1.5">
      {shown.map((t) => (
        <li key={t.name} className="grid grid-cols-[minmax(0,9.5rem)_1fr_1.5rem] items-center gap-3">
          <Link href={`/solutions?${new URLSearchParams({ topic: t.name, view: 'all' })}#problems`} className="text-ink underline decoration-rule hover:decoration-pen">
            {t.name}
          </Link>
          <span className="h-2 rounded-sm bg-paper-2" aria-hidden>
            <span className="block h-full rounded-sm bg-pen" style={{ width: `${(t.count / max) * 100}%` }} />
          </span>
          <span className="text-right text-soft">{t.count}</span>
        </li>
      ))}
    </ul>
  );
}
