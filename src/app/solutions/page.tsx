import type { Metadata } from 'next';
import { DayPicker } from '@/components/DayPicker';
import { DifficultyBar } from '@/components/Difficulty';
import { Heatmap } from '@/components/Heatmap';
import { ProblemExplorer } from '@/components/ProblemExplorer';
import { RecentSolves } from '@/components/RecentSolves';
import { StillWorkingOn } from '@/components/StillWorkingOn';
import { Topics } from '@/components/Topics';
import { plural } from '@/lib/format';
import { getSite } from '@/lib/index-data';
import { SITE } from '@/lib/site';

export const metadata: Metadata = { title: 'Solutions', alternates: { canonical: '/solutions' } };

export default async function Solutions() {
  const site = await getSite();
  const { summary, streaks } = site;
  const { Easy, Medium, Hard } = summary.byDifficulty;

  if (summary.solved === 0) {
    return (
      <main className="mx-auto w-full max-w-6xl px-6 pb-24 pt-10">
        <h1 className="max-w-[34ch] text-3xl font-semibold leading-tight tracking-tight">{SITE.tagline}</h1>
        <p className="mt-8 text-lg">No problems here yet. The first solve will show up on this page.</p>
        <div className="mt-12"><StillWorkingOn problems={site.unsolved} /></div>
      </main>
    );
  }

  const topics = (id: string, className: string) => (
    <section aria-labelledby={id} className={className}>
      <h2 id={id} className="mb-3 text-lg font-semibold">Topics practiced</h2>
      <Topics topics={summary.topics} limit={8} />
    </section>
  );

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-x-14 gap-y-12 px-6 pb-24 pt-8 lg:grid-cols-[20rem_minmax(0,1fr)]">
      {/* Stays in view while the history scrolls, on screens tall enough to hold all of it. */}
      <div className="self-start lg:[@media(min-height:52rem)]:sticky lg:[@media(min-height:52rem)]:top-4">
        <h1 className="max-w-[34ch] text-2xl font-bold leading-snug tracking-tight">{SITE.tagline}</h1>
        <section aria-label="Summary" className="mt-6">
          <dl className="mb-2 grid max-w-xs grid-cols-3">
            {([['easy', Easy, 'text-easy'], ['medium', Medium, 'text-medium'], ['hard', Hard, 'text-hard']] as const).map(([word, n, color]) => (
              <div key={word} className="flex flex-col-reverse">
                <dt>{word}</dt>
                <dd className={`text-4xl font-bold leading-none ${color}`}>{n}</dd>
              </div>
            ))}
          </dl>
          <DifficultyBar counts={summary.byDifficulty} />
          <p className="mt-4 text-soft">
            {plural(summary.solved, 'problem')} solved: {Easy} easy, {Medium} medium, {Hard} hard.{' '}
            {summary.withNotes > 0 && <>I have written out my reasoning for {summary.withNotes}. </>}
            {streaks.longest > 1 && <>Longest streak: {plural(streaks.longest, 'day')}{streaks.current > 1 ? `, and ${streaks.current} days running now` : ''}.</>}
          </p>
        </section>
        {topics('topics-heading', 'mt-8 hidden lg:block')}
      </div>

      <div className="min-w-0 space-y-12">
        <RecentSolves solves={site.recent} />
        <StillWorkingOn problems={site.unsolved} />
        <section aria-labelledby="activity-heading">
          <h2 id="activity-heading" className="mb-4 text-2xl font-semibold">Activity</h2>
          <div className="rounded-md border border-rule bg-panel p-4">
            <DayPicker>
              <Heatmap weeks={site.heatmap} />
            </DayPicker>
          </div>
        </section>
        {topics('topics-heading-narrow', 'lg:hidden')}
        <ProblemExplorer rows={site.rows} facets={site.facets} hasFeatured={site.rows.some((r) => r.featured)} />
      </div>
    </main>
  );
}
