import type { Difficulty } from '@/contract/types';

const COLOR: Record<Difficulty, string> = { Easy: 'text-easy', Medium: 'text-medium', Hard: 'text-hard' };
const BAR: Record<Difficulty, string> = { Easy: 'bg-easy', Medium: 'bg-medium', Hard: 'bg-hard' };

/** Difficulty as a colored word; the word itself is always present, so color is never the only signal. */
export function DifficultyLabel({ value }: { value: Difficulty }) {
  return <span className={`font-medium ${COLOR[value]}`}>{value}</span>;
}

/** Proportions of the three difficulties in one bar. Decorative: the same numbers are written out beside it. */
export function DifficultyBar({ counts }: { counts: Record<Difficulty, number> }) {
  const total = counts.Easy + counts.Medium + counts.Hard || 1;
  return (
    <div className="flex h-2 w-full overflow-hidden rounded-full bg-paper-2" aria-hidden>
      {(['Easy', 'Medium', 'Hard'] as const).map((d) => (
        <span key={d} className={BAR[d]} style={{ width: `${(counts[d] / total) * 100}%` }} />
      ))}
    </div>
  );
}
