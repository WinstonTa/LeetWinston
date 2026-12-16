import { monthName } from '@/lib/format';
import type { HeatmapDay } from '@/lib/stats';

const CELL = 11;
const GAP = 3;
const STEP = CELL + GAP;
const LEFT = 26;
const TOP = 16;

const level = (count: number) => (count === 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : count <= 4 ? 3 : 4);

/** Half a year, so the labels stay readable on a phone. */
const NARROW_WEEKS = 26;

/** Solve counts per day: the past year, or the past six months on narrow screens. Never scrolls. */
export function Heatmap({ weeks }: { weeks: HeatmapDay[][] }) {
  return (
    <figure>
      <Grid weeks={weeks.slice(-NARROW_WEEKS)} period="six months" className="sm:hidden" />
      <Grid weeks={weeks} period="year" className="hidden sm:block" />
    </figure>
  );
}

function Grid({ weeks, period, className }: { weeks: HeatmapDay[][]; period: string; className: string }) {
  const width = LEFT + weeks.length * STEP;
  const height = TOP + 7 * STEP;
  const total = weeks.flat().reduce((n, d) => n + d.count, 0);

  // A month label goes above the first week that contains the 1st-7th of that month.
  const labels = weeks.flatMap((week, i) => {
    const first = week.find((d) => Number(d.date.slice(8, 10)) <= 7);
    const monthStart = week[0] && i > 0 && week[0].date.slice(5, 7) !== weeks[i - 1]![0]!.date.slice(5, 7);
    return first && (monthStart || i === 0) ? [{ x: LEFT + i * STEP, text: monthName(first.date) }] : [];
  });

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={`h-auto w-full max-w-full ${className}`} role="img" aria-label={`${total} accepted solves in the past ${period}, by day`}>
      {labels.map((l) => (
        <text key={l.x} x={l.x} y={10} className="fill-soft" fontSize={10}>
          {l.text}
        </text>
      ))}
      {[1, 3, 5].map((row) => (
        <text key={row} x={0} y={TOP + row * STEP + CELL - 1} className="fill-soft" fontSize={10}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][row]}
        </text>
      ))}
      {weeks.map((week, w) =>
        week.map((day, d) => (
          <rect key={day.date} x={LEFT + w * STEP} y={TOP + d * STEP} width={CELL} height={CELL} rx={2} className={`heat-${level(day.count)}${day.count ? ' cursor-pointer' : ''}`} data-day={day.count ? day.date : undefined}>
            <title>{`${day.date}: ${day.count} ${day.count === 1 ? 'solve' : 'solves'}`}</title>
          </rect>
        )),
      )}
    </svg>
  );
}
