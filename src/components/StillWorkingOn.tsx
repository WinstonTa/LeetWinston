import Link from 'next/link';
import { testsText, type UnsolvedProblem } from '@/lib/attempts';
import { formatDate, plural } from '@/lib/format';
import { DifficultyLabel } from './Difficulty';

/** Problems tried and not yet accepted. Renders nothing until there is one. */
export function StillWorkingOn({ problems }: { problems: UnsolvedProblem[] }) {
  if (problems.length === 0) return null;
  return (
    <section aria-labelledby="unsolved-heading">
      <h2 id="unsolved-heading" className="mb-4 text-2xl font-semibold">Still working on</h2>
      <ul className="ml-2 space-y-6 border-l-[3px] border-signal">
        {problems.map((p) => (
          <li key={p.slug} className="relative pl-6">
            <span aria-hidden className="absolute -left-[10px] top-1.5 size-[17px] rounded-full border-4 border-signal bg-paper" />
            <h3 className="text-lg font-semibold">
              <Link href={`/problems/${p.slug}`}>{p.title}</Link>
            </h3>
            <p className="text-soft">
              <DifficultyLabel value={p.difficulty} />, {plural(p.attemptCount, 'attempt')}, last tried {formatDate(p.lastDate)}
            </p>
            <p className="mt-1">{[p.lastStatus, testsText(p)].filter(Boolean).join(', ')}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
