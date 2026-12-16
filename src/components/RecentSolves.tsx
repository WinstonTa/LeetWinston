import Link from 'next/link';
import { formatDate } from '@/lib/format';
import type { RecentSolve } from '@/lib/rows';
import { DifficultyLabel } from './Difficulty';

/** The last few problems worked on, each with what was learned from it. */
export function RecentSolves({ solves }: { solves: RecentSolve[] }) {
  return (
    <section aria-labelledby="recent-heading">
      <h2 id="recent-heading" className="mb-4 text-2xl font-semibold">Recently solved</h2>
      <ul className="grid gap-x-10 gap-y-8 md:grid-cols-3">
        {solves.map((s) => (
          <li key={s.slug} className="border-t-2 border-ink pt-3">
            <h3 className="text-lg font-semibold">
              <Link href={`/problems/${s.slug}`}>{s.title}</Link>
            </h3>
            <p className="text-soft">
              <DifficultyLabel value={s.difficulty} />, {formatDate(s.lastDate)}
              {s.solveCount > 1 ? `, solved ${s.solveCount} times` : ''}
            </p>
            {s.takeaway && <p className="mt-2 font-serif text-lg leading-snug">{s.takeaway}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
