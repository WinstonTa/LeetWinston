import { describe, expect, it } from 'vitest';
import { neighbors, parseTrail } from '../src/lib/ledger-nav';

const all = ['a', 'b', 'c'];

describe('neighbors', () => {
  it('follows the list the visitor was looking at', () => {
    expect(neighbors('c', all, { query: 'difficulty=Hard', slugs: ['c', 'a'] })).toEqual({ query: 'difficulty=Hard', previous: undefined, next: 'a' });
  });
  it('follows the full list without a trail, or for a problem outside it', () => {
    expect(neighbors('b', all, null)).toEqual({ query: '', previous: 'a', next: 'c' });
    expect(neighbors('b', all, { query: 'x', slugs: ['a'] })).toEqual({ query: '', previous: 'a', next: 'c' });
  });
  it('has no neighbors for an unknown problem', () => {
    expect(neighbors('zz', all, null)).toEqual({ query: '', previous: undefined, next: undefined });
  });
});

describe('parseTrail', () => {
  it.each(['', '{', 'null', '{"query":1,"slugs":[]}', '{"query":"","slugs":[1]}'])('rejects %j', (text) => {
    expect(parseTrail(text)).toBeNull();
  });
  it('accepts a saved trail', () => {
    expect(parseTrail('{"query":"q=1","slugs":["a"]}')).toEqual({ query: 'q=1', slugs: ['a'] });
  });
});
