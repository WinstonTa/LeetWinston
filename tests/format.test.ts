import { describe, expect, it } from 'vitest';
import { formatDate, percentileText, plural } from '../src/lib/format';
import { langLabel, shikiLang } from '../src/lib/langs';

describe('formatDate', () => {
  it('formats a calendar date without touching time zones', () => {
    expect(formatDate('2026-12-05')).toBe('5 Dec 2026');
    expect(formatDate('2027-01-31')).toBe('31 Jan 2027');
  });
  it('returns unexpected input unchanged', () => {
    expect(formatDate('soon')).toBe('soon');
  });
});

describe('percentileText', () => {
  it.each([
    [69.1, '69th percentile'],
    [1, '1st percentile'],
    [22, '22nd percentile'],
    [43, '43rd percentile'],
    [11, '11th percentile'],
    [12.4, '12th percentile'],
    [100, '100th percentile'],
  ])('%s -> %s', (p, text) => expect(percentileText(p)).toBe(text));
});

describe('plural and languages', () => {
  it('pluralizes', () => {
    expect([plural(1, 'problem'), plural(0, 'problem'), plural(5, 'day')]).toEqual(['1 problem', '0 problems', '5 days']);
  });
  it('maps LeetCode slugs to names and grammars, with a safe fallback', () => {
    expect(langLabel('python3')).toBe('Python');
    expect(shikiLang('golang')).toBe('go');
    expect(langLabel('brainfuck')).toBe('brainfuck');
    expect(shikiLang('brainfuck')).toBe('text');
  });
});
