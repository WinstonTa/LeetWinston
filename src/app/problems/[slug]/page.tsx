import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import Markdown from 'react-markdown';
import { CodeBlock } from '@/components/CodeBlock';
import { DifficultyLabel } from '@/components/Difficulty';
import { LedgerNav } from '@/components/LedgerNav';
import { formatDate, percentileText, solveSummary } from '@/lib/format';
import { getProblem, getSite, getSlugs } from '@/lib/index-data';
import { langLabel } from '@/lib/langs';
import { staticParams } from '@/lib/static-params';

export async function generateStaticParams() {
  return staticParams(await getSlugs());
}

export async function generateMetadata({ params }: PageProps<'/problems/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProblem(slug);
  if (!data) return {};
  const { problem } = data;
  return {
    title: `${problem.frontendId}. ${problem.title}`,
    description: problem.notes?.takeaway ?? `Solutions and reasoning for ${problem.title}.`,
    alternates: { canonical: `/problems/${slug}` },
  };
}

const KIND: Record<string, string> = { 'brute-force': 'Brute force', improved: 'Improved', optimal: 'Optimal', alternative: 'Alternative' };

export default function ProblemPage({ params }: PageProps<'/problems/[slug]'>) {
  // The shell is the same for every problem; only the body depends on the URL.
  return (
    <div className="mx-auto w-full max-w-6xl px-6 pb-24 pt-10">
      <p><Link href="/solutions">All problems</Link></p>
      <Suspense fallback={<p className="mt-8 text-soft">Loading the problem.</p>}>
        <ProblemBody params={params} />
      </Suspense>
    </div>
  );
}

async function ProblemBody({ params }: { params: PageProps<'/problems/[slug]'>['params'] }) {
  const data = await getProblem((await params).slug);
  if (!data) notFound();
  const ledger = (await getSite()).rows.map((r) => ({ slug: r.slug, title: r.title }));
  const { problem, solutions, history } = data;
  const notes = problem.notes;

  return (
    <>
      <header className="mt-8 max-w-3xl">
        <h1 className="text-4xl font-semibold leading-tight">
          {problem.frontendId}. {problem.title}
        </h1>
        <p className="mt-2 text-soft">
          <DifficultyLabel value={problem.difficulty} />, {problem.tags.join(', ')}
        </p>
        {notes?.takeaway && <p className="mt-8 text-2xl leading-snug">{notes.takeaway}</p>}
      </header>

      <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="space-y-12">
          {notes?.thoughtProcess ? (
            <section aria-labelledby="reasoning">
              <h2 id="reasoning" className="mb-4 text-2xl font-semibold">How I approached it</h2>
              <div className="prose-notes"><Markdown>{notes.thoughtProcess}</Markdown></div>
            </section>
          ) : (
            <p className="text-soft">No written reasoning for this problem yet.</p>
          )}

          {notes?.approaches && notes.approaches.length > 0 && (
            <section aria-labelledby="approaches">
              <h2 id="approaches" className="mb-4 text-2xl font-semibold">Approaches I compared</h2>
              <ol className="space-y-5">
                {notes.approaches.map((a) => (
                  <li key={a.name}>
                    <p className="font-medium">
                      {a.name}
                      {a.kind && <span className="font-normal text-soft">, {KIND[a.kind]?.toLowerCase()}</span>}
                    </p>
                    {(a.timeComplexity || a.spaceComplexity) && (
                      <p className="text-soft">{[a.timeComplexity && `time ${a.timeComplexity}`, a.spaceComplexity && `space ${a.spaceComplexity}`].filter(Boolean).join(', ')}</p>
                    )}
                    {a.summary && <p className="mt-1 max-w-[62ch]">{a.summary}</p>}
                  </li>
                ))}
              </ol>
            </section>
          )}

          <section aria-labelledby="facts">
            <h2 id="facts" className="mb-4 text-2xl font-semibold">At a glance</h2>
            <dl className="grid max-w-md grid-cols-[8rem_1fr] gap-x-4 gap-y-2">
              {notes?.pattern && (<><dt className="text-soft">Pattern</dt><dd>{notes.pattern}</dd></>)}
              {notes?.timeComplexity && (<><dt className="text-soft">Time</dt><dd>{notes.timeComplexity}</dd></>)}
              {notes?.spaceComplexity && (<><dt className="text-soft">Space</dt><dd>{notes.spaceComplexity}</dd></>)}
              {history[0] && (
                <>
                  <dt className="text-soft">Latest solve</dt>
                  <dd>
                    {formatDate(history[0].date)}
                    {history[0].attempts ? `, attempt ${history[0].attempts}` : ''}
                    {history[0].elapsedSec !== undefined ? `, ${Math.max(1, Math.round(history[0].elapsedSec / 60))} min` : ''}
                  </dd>
                </>
              )}
              {history[0] && history[0].failedStatuses.length > 0 && (
                <>
                  <dt className="text-soft">Earlier attempts</dt>
                  <dd>{history[0].failedStatuses.join(', ')}</dd>
                </>
              )}
            </dl>
          </section>

          {history.length > 1 && (
            <section aria-labelledby="history">
              <h2 id="history" className="mb-2 text-2xl font-semibold">Solved {history.length} times</h2>
              <p className="mb-4 max-w-[62ch] text-soft">Newest first. The code and notes on this page are from the latest solve in each language.</p>
              <ol className="ml-2 max-w-md space-y-4 border-l-[3px] border-pen">
                {history.map((h) => (
                  <li key={h.submissionId} className="relative pl-5">
                    <span aria-hidden className="absolute -left-[9px] top-1.5 size-[15px] rounded-full border-4 border-pen bg-paper" />
                    <p className="font-medium">
                      {formatDate(h.date)} in {langLabel(h.lang)}
                    </p>
                    <p className="text-soft">{solveSummary(h)}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>

        <section aria-labelledby="code" className="min-w-0">
          <h2 id="code" className="mb-4 text-2xl font-semibold">Solutions</h2>
          <div className="space-y-6">
            {solutions.map((s, i) => (
              <details key={s.lang} open={i === 0} className="group">
                <summary className="cursor-pointer py-1 font-medium">
                  {langLabel(s.lang)}
                  <span className="ml-2 font-normal text-soft">
                    {[s.runtime, s.memory].filter(Boolean).join(', ')}
                  </span>
                </summary>
                {s.runtimePercentile !== undefined && s.measuredOn && (
                  <p className="mt-1 text-soft">
                    Runtime {percentileText(s.runtimePercentile)}
                    {s.memoryPercentile !== undefined ? `, memory ${percentileText(s.memoryPercentile)}` : ''}, measured {formatDate(s.measuredOn)}.
                  </p>
                )}
                {s.html ? (
                  <CodeBlock html={s.html} />
                ) : (
                  <p className="mt-3 rounded-md bg-paper-2 p-4 text-soft">The source file is not available to this site right now.</p>
                )}
              </details>
            ))}
          </div>
        </section>
      </div>

      <LedgerNav slug={data.slug} problems={ledger} />
    </>
  );
}
