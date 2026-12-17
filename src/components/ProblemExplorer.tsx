'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import type { Difficulty } from '@/contract/types';
import { formatDate, plural } from '@/lib/format';
import { langLabel } from '@/lib/langs';
import { saveTrail } from '@/lib/ledger-nav';
import { filterRows, type Facets, type Filters, type ProblemRow } from '@/lib/rows';
import { filtersFromParams, filtersToQuery } from '@/lib/url-filters';
import { CopyButton } from './CopyButton';
import { DifficultyLabel } from './Difficulty';

const PAGE = 40;
const DIFFICULTIES: Difficulty[] = ['Easy', 'Medium', 'Hard'];

const field =
  'rounded-md border border-rule bg-panel px-2.5 py-1.5 text-ink placeholder:text-soft focus:border-pen';
const attemptsText = (r: ProblemRow) =>
  r.solved ? (r.tries === undefined ? '' : plural(r.tries, 'attempt')) : `Still working on it\n${plural(r.tries ?? 0, 'attempt')} so far`;

const button = (on: boolean) =>
  `cursor-pointer rounded-md border px-3 py-1.5 ${on ? 'border-pen bg-pen text-paper' : 'border-rule bg-panel text-ink hover:border-soft'}`;

interface Props {
  rows: ProblemRow[];
  facets: Facets;
  hasFeatured: boolean;
}

/**
 * The ledger. The address bar is only known in the browser, so the prerendered page shows the
 * default view as the Suspense fallback and the filtered one takes over on load.
 */
export function ProblemExplorer(props: Props) {
  return (
    <Suspense fallback={<Ledger {...props} filters={filtersFromParams(new URLSearchParams(), props.hasFeatured)} onChange={() => {}} />}>
      <UrlLedger {...props} />
    </Suspense>
  );
}

function UrlLedger(props: Props) {
  const key = useSearchParams().toString();
  const read = (query: string) => filtersFromParams(new URLSearchParams(query), props.hasFeatured);
  // `written` holds the addresses this component has set that the hook has not reported back yet.
  const [state, setState] = useState(() => ({ key, filters: read(key), written: [] as string[] }));

  // The hook can report our own writes late, and must not undo what was typed since. Any other
  // change (a link, the heatmap, back/forward) replaces the filters.
  if (state.key !== key) {
    const echo = state.written.indexOf(key);
    setState(echo >= 0 ? { ...state, key, written: state.written.slice(echo + 1) } : { key, filters: read(key), written: [] });
  }

  const onChange = (filters: Filters) => {
    const query = filtersToQuery(filters, props.hasFeatured);
    // An unchanged address is never reported back, so it must not be left waiting.
    setState((s) => ({ ...s, filters, written: query === (s.written.at(-1) ?? s.key) ? s.written : [...s.written, query] }));
    window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname);
  };

  return <Ledger {...props} filters={state.filters} onChange={onChange} />;
}

function Ledger({ rows, facets, hasFeatured, filters, onChange }: Props & { filters: Filters; onChange: (f: Filters) => void }) {
  const query = filtersToQuery(filters, hasFeatured);
  const [page, setPage] = useState({ query, shown: PAGE });
  const shown = page.query === query ? page.shown : PAGE;
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        search.current?.focus();
      }
    };
    window.addEventListener('keydown', focusSearch);
    return () => window.removeEventListener('keydown', focusSearch);
  }, []);

  const matches = useMemo(() => filterRows(rows, filters), [rows, filters]);
  const visible = matches.slice(0, shown);
  const active = filters.query || filters.difficulties.length || filters.tag || filters.pattern || filters.lang || filters.day || filters.reasoningOnly;

  const toggleDifficulty = (d: Difficulty) =>
    set({ difficulties: filters.difficulties.includes(d) ? filters.difficulties.filter((x) => x !== d) : [...filters.difficulties, d] });

  return (
    <section id="problems" aria-labelledby="problems-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="problems-heading" className="text-2xl font-semibold">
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

      <div className="mt-4 flex flex-col gap-3 rounded-md border border-rule bg-panel p-4">
        <label className="sr-only" htmlFor="q">Search problems</label>
        <input ref={search} id="q" type="search" aria-keyshortcuts="Control+K Meta+K" title="Ctrl+K or ⌘K" className={`${field} w-full`} placeholder="Search by number, title or topic" value={filters.query} onChange={(e) => set({ query: e.target.value })} />
        <div className="flex flex-wrap gap-1.5">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Difficulty">
            {DIFFICULTIES.map((d) => (
              <button key={d} type="button" className={button(filters.difficulties.includes(d))} aria-pressed={filters.difficulties.includes(d)} onClick={() => toggleDifficulty(d)}>
                {d}
              </button>
            ))}
          </div>
        <button type="button" className={button(filters.reasoningOnly)} aria-pressed={filters.reasoningOnly} onClick={() => set({ reasoningOnly: !filters.reasoningOnly })}>
          With reasoning
        </button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select id="topic" label="Topic" all="Any topic" value={filters.tag} options={facets.tags.map((t) => [t, t])} onChange={(tag) => set({ tag })} />
          {facets.patterns.length > 0 && (
            <Select id="pattern" label="Pattern" all="Any pattern" value={filters.pattern} options={facets.patterns.map((t) => [t, t])} onChange={(pattern) => set({ pattern })} />
          )}
          <Select id="lang" label="Language" all="Any language" value={filters.lang} options={facets.langs.map((l) => [l, langLabel(l)])} onChange={(lang) => set({ lang })} />
          <label className="flex items-center gap-2 text-soft">
            Solved on
            <input type="date" className={field} value={filters.day} onChange={(e) => set({ day: e.target.value })} />
          </label>
          {active ? (
            <button type="button" className="cursor-pointer px-2 text-pen underline underline-offset-4" onClick={() => set({ query: '', difficulties: [], tag: '', pattern: '', lang: '', day: '', reasoningOnly: false })}>
              Clear filters
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-soft" role="status" aria-live="polite">
          {matches.length === 0 ? 'No problems match these filters.' : `${matches.length} ${matches.length === 1 ? 'problem' : 'problems'}`}
        </p>
        {query && <CopyButton label="Copy link to this view" text={() => window.location.href} />}
      </div>

      {matches.length > 0 && (
        <table className="mt-2 w-full border-collapse text-left">
          <thead className="sr-only">
            <tr>
              <th>Number</th>
              <th>Problem</th>
              <th>Difficulty</th>
              <th className="hidden md:table-cell lg:hidden xl:table-cell">Topics</th>
              <th className="hidden sm:table-cell lg:hidden xl:table-cell">Languages</th>
              <th className="hidden sm:table-cell">Attempts</th>
              <th className="hidden sm:table-cell">Last solved or tried</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.slug} className="border-t border-rule align-baseline hover:bg-paper-2/60">
                <td className="w-12 py-3 pr-3 text-soft">{r.frontendId}</td>
                <td className="py-3 pr-4">
                  <Link href={`/problems/${r.slug}`} onClick={() => saveTrail({ query, slugs: matches.map((m) => m.slug) })} className="font-medium text-ink underline decoration-rule underline-offset-4 hover:decoration-pen">
                    {r.title}
                  </Link>
                  {(r.pattern || r.hasReasoning || r.solveCount > 1) && (
                    <span className="mt-0.5 block text-soft">
                      {[r.pattern, r.timeComplexity && `time ${r.timeComplexity}`, r.hasReasoning && 'reasoning written', r.solveCount > 1 && `solved ${r.solveCount} times`].filter(Boolean).join(', ')}
                    </span>
                  )}
                  {attemptsText(r) && <span className="mt-0.5 block whitespace-pre-line text-soft sm:hidden">{attemptsText(r)}</span>}
                </td>
                <td className="py-3 pr-4"><DifficultyLabel value={r.difficulty} /></td>
                <td className="hidden py-3 pr-4 text-soft md:table-cell lg:hidden xl:table-cell">{r.tags.slice(0, 3).join(', ')}</td>
                <td className="hidden py-3 pr-4 text-soft sm:table-cell lg:hidden xl:table-cell">{r.langs.map(langLabel).join(', ')}</td>
                <td className={`hidden whitespace-pre py-3 pr-4 sm:table-cell ${r.solved ? 'text-soft' : 'font-medium text-ink'}`}>{attemptsText(r)}</td>
                <td className="hidden whitespace-nowrap py-3 text-right text-soft sm:table-cell">{formatDate(r.lastDate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {matches.length > shown && (
        <button type="button" className={`${button(false)} mt-4`} onClick={() => setPage({ query, shown: shown + PAGE })}>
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
