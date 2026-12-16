'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { Difficulty } from '@/contract/types';
import { formatDate } from '@/lib/format';
import { langLabel } from '@/lib/langs';
import { NO_FILTERS, filterRows, type Facets, type Filters, type ProblemRow } from '@/lib/rows';
import { DifficultyLabel } from './Difficulty';

const PAGE = 40;
const DIFFICULTIES: Difficulty[] = ['Easy', 'Medium', 'Hard'];

const field =
  'rounded-[3px] border border-rule bg-paper px-2.5 py-1.5 text-ink placeholder:text-soft focus:border-pen';
const button = (on: boolean) =>
  `rounded-[3px] border px-3 py-1.5 ${on ? 'border-pen bg-pen text-paper' : 'border-rule bg-paper text-ink hover:border-soft'}`;

export function ProblemExplorer({ rows, facets, hasFeatured }: { rows: ProblemRow[]; facets: Facets; hasFeatured: boolean }) {
  const [filters, setFilters] = useState<Filters>({ ...NO_FILTERS, featuredOnly: hasFeatured });
  const [shown, setShown] = useState(PAGE);
  const set = (patch: Partial<Filters>) => {
    setFilters((f) => ({ ...f, ...patch }));
    setShown(PAGE);
  };

  const matches = useMemo(() => filterRows(rows, filters), [rows, filters]);
  const visible = matches.slice(0, shown);
  const active = filters.query || filters.difficulties.length || filters.tag || filters.pattern || filters.lang;

  const toggleDifficulty = (d: Difficulty) =>
    set({ difficulties: filters.difficulties.includes(d) ? filters.difficulties.filter((x) => x !== d) : [...filters.difficulties, d] });

  return (
    <section aria-labelledby="problems-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="problems-heading" className="font-serif text-2xl font-semibold">
          Problems
        </h2>
        {hasFeatured && (
          <div className="flex gap-1.5" role="group" aria-label="Which problems to list">
            <button type="button" className={button(filters.featuredOnly)} aria-pressed={filters.featuredOnly} onClick={() => set({ featuredOnly: true })}>
              Featured
            </button>
            <button type="button" className={button(!filters.featuredOnly)} aria-pressed={!filters.featuredOnly} onClick={() => set({ featuredOnly: false })}>
              All {rows.length}
            </button>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <label className="sr-only" htmlFor="q">Search problems</label>
        <input id="q" type="search" className={`${field} w-full sm:w-64`} placeholder="Search by number, title or topic" value={filters.query} onChange={(e) => set({ query: e.target.value })} />
        <div className="flex gap-1.5" role="group" aria-label="Difficulty">
          {DIFFICULTIES.map((d) => (
            <button key={d} type="button" className={button(filters.difficulties.includes(d))} aria-pressed={filters.difficulties.includes(d)} onClick={() => toggleDifficulty(d)}>
              {d}
            </button>
          ))}
        </div>
        <Select id="topic" label="Topic" all="Any topic" value={filters.tag} options={facets.tags.map((t) => [t, t])} onChange={(tag) => set({ tag })} />
        {facets.patterns.length > 0 && (
          <Select id="pattern" label="Pattern" all="Any pattern" value={filters.pattern} options={facets.patterns.map((t) => [t, t])} onChange={(pattern) => set({ pattern })} />
        )}
        <Select id="lang" label="Language" all="Any language" value={filters.lang} options={facets.langs.map((l) => [l, langLabel(l)])} onChange={(lang) => set({ lang })} />
        {active ? (
          <button type="button" className="px-2 text-pen underline underline-offset-4" onClick={() => set({ query: '', difficulties: [], tag: '', pattern: '', lang: '' })}>
            Clear filters
          </button>
        ) : null}
      </div>

      <p className="mt-4 text-soft" role="status" aria-live="polite">
        {matches.length === 0 ? 'No problems match these filters.' : `${matches.length} ${matches.length === 1 ? 'problem' : 'problems'}`}
      </p>

      {matches.length > 0 && (
        <table className="mt-2 w-full border-collapse text-left">
          <thead className="sr-only">
            <tr>
              <th>Number</th>
              <th>Problem</th>
              <th>Difficulty</th>
              <th className="hidden md:table-cell">Topics</th>
              <th className="hidden sm:table-cell">Languages</th>
              <th className="hidden sm:table-cell">Solved</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.slug} className="border-t border-rule align-baseline hover:bg-paper-2/60">
                <td className="w-12 py-3 pr-3 text-soft">{r.frontendId}</td>
                <td className="py-3 pr-4">
                  <Link href={`/problems/${r.slug}`} className="font-medium text-ink underline decoration-rule underline-offset-4 hover:decoration-pen">
                    {r.title}
                  </Link>
                  {(r.pattern || r.hasReasoning) && (
                    <span className="mt-0.5 block text-soft">
                      {[r.pattern, r.timeComplexity && `time ${r.timeComplexity}`, r.hasReasoning && 'reasoning written'].filter(Boolean).join(', ')}
                    </span>
                  )}
                </td>
                <td className="py-3 pr-4"><DifficultyLabel value={r.difficulty} /></td>
                <td className="hidden py-3 pr-4 text-soft md:table-cell">{r.tags.slice(0, 3).join(', ')}</td>
                <td className="hidden py-3 pr-4 text-soft sm:table-cell">{r.langs.map(langLabel).join(', ')}</td>
                <td className="hidden whitespace-nowrap py-3 text-right text-soft sm:table-cell">{formatDate(r.lastDate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {matches.length > shown && (
        <button type="button" className={`${button(false)} mt-4`} onClick={() => setShown((n) => n + PAGE)}>
          Show {Math.min(PAGE, matches.length - shown)} more
        </button>
      )}
    </section>
  );
}

function Select({ id, label, all, value, options, onChange }: { id: string; label: string; all: string; value: string; options: [string, string][]; onChange: (v: string) => void }) {
  return (
    <>
      <label className="sr-only" htmlFor={id}>{label}</label>
      <select id={id} className={field} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{all}</option>
        {options.map(([v, text]) => (
          <option key={v} value={v}>{text}</option>
        ))}
      </select>
    </>
  );
}
