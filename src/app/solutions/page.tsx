import type { Metadata } from 'next';
import { DayPicker } from '@/components/DayPicker';
import { DifficultyBar } from '@/components/Difficulty';
import { Heatmap } from '@/components/Heatmap';
import { ProblemExplorer } from '@/components/ProblemExplorer';
import { RecentSolves } from '@/components/RecentSolves';
import { Topics } from '@/components/Topics';
import { plural } from '@/lib/format';
import { getSite } from '@/lib/index-data';
import { SITE } from '@/lib/site';

export const metadata: Metadata = { title: 'Solutions', alternates: { canonical: '/solutions' } };

export default async function Solutions() {
  const site = await getSite();
  const { summary, streaks } = site;
  const { Easy, Medium, Hard } = summary.byDifficulty;

  return (
    <div className="mx-auto w-full max-w-6xl px-6 pb-24 pt-10">
      <main className="space-y-16">
        <h1 className="max-w-[34ch] text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{SITE.tagline}</h1>

        {summary.solved === 0 ? (
          <p className="text-lg">No problems here yet. The first solve will show up on this page.</p>
        ) : (
          <>
            <section aria-label="Summary" className="max-w-3xl space-y-4">
              <p className="text-lg">
                {plural(summary.solved, 'problem')} solved: {Easy} easy, {Medium} medium, {Hard} hard.{' '}
                {summary.withNotes > 0 && <>I have written out my reasoning for {summary.withNotes}. </>}
                {streaks.longest > 1 && <>Longest streak: {plural(streaks.longest, 'day')}{streaks.current > 1 ? `, and ${streaks.current} days running now` : ''}.</>}
              </p>
              <DifficultyBar counts={summary.byDifficulty} />
            </section>

            <RecentSolves solves={site.recent} />

            <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr]">
              <section aria-labelledby="activity-heading">
                <h2 id="activity-heading" className="mb-4 text-2xl font-semibold">Activity</h2>
                <DayPicker>
                  <Heatmap weeks={site.heatmap} />
                </DayPicker>
              </section>
              <section aria-labelledby="topics-heading">
                <h2 id="topics-heading" className="mb-4 text-2xl font-semibold">Topics practiced</h2>
                <Topics topics={summary.topics} />
              </section>
            </div>

            <ProblemExplorer rows={site.rows} facets={site.facets} hasFeatured={site.rows.some((r) => r.featured)} />
          </>
        )}
      </main>
    </div>
  );
}
