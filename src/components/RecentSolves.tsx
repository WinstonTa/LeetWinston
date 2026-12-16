import Link from 'next/link';
import { formatDate } from '@/lib/format';
import type { RecentSolve } from '@/lib/rows';
import { DifficultyLabel } from './Difficulty';

/** The last few problems worked on, each with what was learned from it. */
export function RecentSolves({ solves }: { solves: RecentSolve[] }) {
  return (
    <section aria-labelledby="recent-heading">
      <h2 id="recent-heading" className="mb-4 text-2xl font-semibold">Recently solved</h2>
      <ul className="ml-2 space-y-6 border-l-[3px] border-pen">
        {solves.map((s) => (
          <li key={s.slug} className="relative pl-6">
            <span aria-hidden className="absolute -left-[10px] top-1.5 size-[17px] rounded-full border-4 border-signal bg-paper" />
            <h3 className="text-lg font-semibold">
              <Link href={`/problems/${s.slug}`}>{s.title}</Link>
            </h3>
            <p className="text-soft">
              <DifficultyLabel value={s.difficulty} />, {formatDate(s.lastDate)}
              {s.solveCount > 1 ? `, solved ${s.solveCount} times` : ''}
            </p>
            {s.takeaway && <p className="mt-1 max-w-[62ch]">{s.takeaway}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
