import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { CommitGraph } from '@/components/CommitGraph';
import { plural, solveSummary } from '@/lib/format';
import { getSite } from '@/lib/index-data';
import { langLabel } from '@/lib/langs';
import { SITE } from '@/lib/site';

export const metadata: Metadata = { alternates: { canonical: '/' } };

const BUTTON = 'inline-block rounded-full bg-signal px-6 py-3 font-bold text-on-signal no-underline';

export default async function Home() {
  const { latest, recent, summary } = await getSite();
  const noted = recent.find((r) => r.takeaway);
  const { name, url, note } = SITE.extension;

  return (
    <main className="mx-auto w-full max-w-6xl px-6 pb-24">
      <div className="pb-12 pt-16">
        <h1 className="max-w-[12ch] text-5xl font-bold leading-[1.05] tracking-tighter sm:text-7xl lg:text-8xl">Every solve is a commit.</h1>
        <p className="mt-6 max-w-[58ch] text-xl text-soft">{SITE.tagline}</p>
        <p className="mt-8">
          <Link href="/solutions" className={BUTTON}>Read the history</Link>
        </p>
      </div>

      <CommitGraph>
        <Commit title="I solve a problem" text={`${name}, my Chrome extension, catches the accepted submission with its code, runtime and memory.`}>
          {latest && (
            <Message head={`solve: ${latest.frontendId}. ${latest.title} (${latest.difficulty}, ${latest.lang})`}>
              {solveSummary(latest)}
              {latest.runtime ? `, ${latest.runtime} in ${langLabel(latest.lang)}` : ''}
            </Message>
          )}
        </Commit>
        <Commit branch title="I write down the reasoning" text="Pattern, complexity and what I learned, typed into a panel on the LeetCode page before I forget it.">
          {noted && <Message head={`notes: ${noted.title}`}>“{noted.takeaway}”</Message>}
        </Commit>
        <Commit title="GitHub is the database" text="A GitHub App limited to the one repository you choose, or a fine-grained token. There is no server in between.">
          <Message head="leetcode-index.json">Every problem, solve and note, in one versioned file</Message>
        </Commit>
        <Commit title="The site redeploys" text="Each push rebuilds this portfolio, so the newest work appears without anyone touching the site.">
          <Message head="deploy: main">{plural(summary.solved, 'problem')} solved, {summary.withNotes} with the reasoning written out</Message>
        </Commit>
        <Commit last title="Point it at your repository" text={url ? `${name} works with any repository of yours. ${note}` : `${name} is built for anyone’s repository. It is not published yet.`}>
          <p className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link href="/solutions" className={BUTTON}>See the result</Link>
            {url && <a href={url}>Get {name}</a>}
          </p>
        </Commit>
      </CommitGraph>
    </main>
  );
}

/** One step of the story, hung on the line. The reasoning sits on its own branch. */
function Commit({ title, text, branch, last, children }: { title: string; text: string; branch?: boolean; last?: boolean; children: ReactNode }) {
  return (
    <li className="relative grid gap-x-10 gap-y-4 py-8 pl-14 md:grid-cols-2">
      <div aria-hidden data-rail className="absolute inset-y-0 left-0 w-10">
        <span className={`absolute left-2 top-0 w-1 bg-pen ${last ? 'h-12' : 'h-full'}`} />
        {branch && (
          <>
            <svg viewBox="0 0 24 36" className="absolute left-2 top-0 h-9 w-6 overflow-visible fill-none stroke-signal" strokeWidth={4}>
              <path d="M2 0 C2 18 22 18 22 36" />
            </svg>
            <span className="absolute bottom-9 left-[1.75rem] top-9 w-1 bg-signal" />
            <svg viewBox="0 0 24 36" className="absolute bottom-0 left-2 h-9 w-6 overflow-visible fill-none stroke-signal" strokeWidth={4}>
              <path d="M22 0 C22 18 2 18 2 36" />
            </svg>
          </>
        )}
      </div>
      <span aria-hidden className={`absolute top-10 size-5 rounded-full border-[5px] bg-paper ${branch ? 'left-5 border-signal' : 'left-0 border-pen'}`} />
      <div>
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
        <p className="mt-2 max-w-[52ch]">{text}</p>
      </div>
      <div className="min-w-0 self-start">{children}</div>
    </li>
  );
}

function Message({ head, children }: { head: string; children: ReactNode }) {
  return (
    <div className="break-words rounded-md border border-rule bg-panel p-5 font-mono text-sm">
      <p className="font-semibold">{head}</p>
      <p className="mt-2 text-soft">{children}</p>
    </div>
  );
}
