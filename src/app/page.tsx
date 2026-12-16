import type { Metadata } from 'next';
import Link from 'next/link';
import { DayPicker } from '@/components/DayPicker';
import { DifficultyBar } from '@/components/Difficulty';
import { Heatmap } from '@/components/Heatmap';
import { ProblemExplorer } from '@/components/ProblemExplorer';
import { Topics } from '@/components/Topics';
import { formatDate, plural } from '@/lib/format';
import { getSite } from '@/lib/index-data';
import { SITE } from '@/lib/site';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default async function Home() {
  const site = await getSite();
  const { summary, streaks, opening } = site;
  const { Easy, Medium, Hard } = summary.byDifficulty;

  return (
    <div className="mx-auto w-full max-w-5xl px-6 pb-24 pt-10">
      <header>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <p className="font-serif text-xl font-semibold">{SITE.name}</p>
          <nav aria-label="Elsewhere" className="flex gap-4">
            {SITE.links.map((l) => (
              <a key={l.href} href={l.href}>{l.label}</a>
            ))}
          </nav>
        </div>
        <p className="max-w-[62ch] text-soft">{SITE.tagline}</p>
      </header>

      <main className="mt-14 space-y-16">
        {summary.solved === 0 ? (
          <h1 className="max-w-[22ch] font-serif text-4xl leading-[1.15] sm:text-5xl">No problems here yet. The first solve will show up on this page.</h1>
        ) : (
          <>
            {opening ? (
              <figure>
                {/* The takeaway is the visual headline; this names the page for assistive technology. */}
                <h1 className="sr-only">LeetCode problems solved by {SITE.name}</h1>
                <blockquote className="max-w-[26ch] font-serif text-4xl leading-[1.15] sm:text-5xl">{opening.takeaway}</blockquote>
                <figcaption className="mt-5 text-soft">
                  From my notes on{' '}
                  <Link href={`/problems/${opening.slug}`}>{opening.title}</Link>, solved {formatDate(opening.date)}.
                </figcaption>
              </figure>
            ) : (
              <h1 className="max-w-[22ch] font-serif text-4xl leading-[1.15] sm:text-5xl">Problems I have solved, and the reasoning behind them.</h1>
            )}

            <section aria-label="Summary" className="max-w-3xl space-y-4">
              <p className="text-lg">
                {plural(summary.solved, 'problem')} solved: {Easy} easy, {Medium} medium, {Hard} hard.{' '}
                {summary.withNotes > 0 && <>I have written out my reasoning for {summary.withNotes}. </>}
                {streaks.longest > 1 && <>Longest streak: {plural(streaks.longest, 'day')}{streaks.current > 1 ? `, and ${streaks.current} days running now` : ''}.</>}
              </p>
              <DifficultyBar counts={summary.byDifficulty} />
            </section>

            <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr]">
              <section aria-labelledby="activity-heading">
                <h2 id="activity-heading" className="mb-4 font-serif text-2xl font-semibold">Activity</h2>
                <DayPicker>
                  <Heatmap weeks={site.heatmap} />
                </DayPicker>
              </section>
              <section aria-labelledby="topics-heading">
                <h2 id="topics-heading" className="mb-4 font-serif text-2xl font-semibold">Topics practiced</h2>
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
