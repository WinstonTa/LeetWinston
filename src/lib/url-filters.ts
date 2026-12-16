import type { Difficulty } from '@/contract/types';
import { NO_FILTERS, type Filters } from './rows';

const DIFFICULTIES: Difficulty[] = ['Easy', 'Medium', 'Hard'];
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Filters as written in the address bar, so a view can be shared. Anything unrecognized is ignored.
 * With no `view` parameter the list shows featured problems, if there are any.
 */
export function filtersFromParams(params: URLSearchParams, hasFeatured: boolean): Filters {
  const asked = (params.get('difficulty') ?? '').split(',');
  const day = params.get('day') ?? '';
  return {
    ...NO_FILTERS,
    query: params.get('q') ?? '',
    difficulties: DIFFICULTIES.filter((d) => asked.some((a) => a.toLowerCase() === d.toLowerCase())),
    tag: params.get('topic') ?? '',
    pattern: params.get('pattern') ?? '',
    lang: params.get('lang') ?? '',
    day: DAY_RE.test(day) ? day : '',
    reasoningOnly: params.get('reasoning') === '1',
    featuredOnly: hasFeatured && params.get('view') !== 'all',
  };
}

/** The query string (without "?") for these filters; empty for the default view. */
export function filtersToQuery(f: Filters, hasFeatured: boolean): string {
  const p = new URLSearchParams();
  if (f.query) p.set('q', f.query);
  if (f.difficulties.length) p.set('difficulty', f.difficulties.join(','));
  if (f.tag) p.set('topic', f.tag);
  if (f.pattern) p.set('pattern', f.pattern);
  if (f.lang) p.set('lang', f.lang);
  if (f.day) p.set('day', f.day);
  if (f.reasoningOnly) p.set('reasoning', '1');
  if (hasFeatured && !f.featuredOnly) p.set('view', 'all');
  return p.toString();
}
