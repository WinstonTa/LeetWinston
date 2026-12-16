import { describe, expect, it } from 'vitest';
import { NO_FILTERS } from '../src/lib/rows';
import { filtersFromParams, filtersToQuery } from '../src/lib/url-filters';

const parse = (query: string, hasFeatured = true) => filtersFromParams(new URLSearchParams(query), hasFeatured);

describe('filtersFromParams', () => {
  it('shows featured problems by default, or everything when none are featured', () => {
    expect(parse('')).toEqual({ ...NO_FILTERS, featuredOnly: true });
    expect(parse('', false)).toEqual(NO_FILTERS);
  });
  it('reads every filter', () => {
    expect(parse('q=two+sum&difficulty=hard,Easy&topic=Array&pattern=Math&lang=java&day=2026-12-15&reasoning=1&view=all')).toEqual({
      query: 'two sum', difficulties: ['Easy', 'Hard'], tag: 'Array', pattern: 'Math', lang: 'java', day: '2026-12-15', reasoningOnly: true, featuredOnly: false,
    });
  });
  it('ignores junk', () => {
    expect(parse('difficulty=Impossible&day=yesterday&reasoning=yes&nope=1')).toEqual({ ...NO_FILTERS, featuredOnly: true });
  });
});

describe('filtersToQuery', () => {
  it('is empty for the default view', () => {
    expect(filtersToQuery({ ...NO_FILTERS, featuredOnly: true }, true)).toBe('');
    expect(filtersToQuery(NO_FILTERS, false)).toBe('');
  });
  it('round-trips, including characters that need escaping', () => {
    const filters = { ...NO_FILTERS, query: 'a&b=c', difficulties: ['Medium' as const], tag: 'Heap (Priority Queue)', day: '2026-01-02' };
    expect(parse(filtersToQuery(filters, true))).toEqual(filters);
  });
});
