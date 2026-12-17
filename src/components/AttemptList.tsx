'use client';

import { useState, type ReactNode } from 'react';

type Show = 'all' | 'accepted' | 'missed';

const button = (on: boolean) =>
  `cursor-pointer rounded-md border px-3 py-1.5 ${on ? 'border-pen bg-pen text-paper' : 'border-rule bg-panel text-ink hover:border-soft'}`;

/** The timeline, narrowed to successful or missed attempts. Numbers stay as they were. */
export function AttemptList({ items }: { items: { id: string; accepted: boolean; content: ReactNode }[] }) {
  const [show, setShow] = useState<Show>('all');
  const successful = items.filter((i) => i.accepted).length;
  const missed = items.length - successful;
  const options: [Show, string][] = [
    ['all', `All ${items.length}`],
    ['accepted', `Successful ${successful}`],
    ['missed', `Missed ${missed}`],
  ];

  return (
    <>
      {successful > 0 && missed > 0 && (
        <div className="mb-6 flex flex-wrap gap-1.5" role="group" aria-label="Which attempts to show">
          {options.map(([value, label]) => (
            <button key={value} type="button" className={button(show === value)} aria-pressed={show === value} onClick={() => setShow(value)}>
              {label}
            </button>
          ))}
        </div>
      )}
      <ol className="ml-2 space-y-8 border-l-[3px] border-pen">
        {items.map((i) => (
          // Hidden rather than removed, so opened code stays open when the filter changes back.
          <li key={i.id} hidden={show !== 'all' && i.accepted !== (show === 'accepted')} className="relative min-w-0 pl-6">
            <span aria-hidden className={`absolute -left-[9px] top-1.5 size-[15px] rounded-full border-4 bg-paper ${i.accepted ? 'border-pen' : 'border-signal'}`} />
            {i.content}
          </li>
        ))}
      </ol>
    </>
  );
}
