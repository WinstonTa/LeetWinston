// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ProblemExplorer } from '../src/components/ProblemExplorer';
import { buildFacets, type ProblemRow } from '../src/lib/rows';

vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams(window.location.search) }));

const row = (title: string, patch: Partial<ProblemRow> = {}): ProblemRow => ({
  slug: title.toLowerCase().replaceAll(' ', '-'),
  frontendId: '1',
  title,
  difficulty: 'Easy',
  tags: ['Array'],
  featured: false,
  hasReasoning: false,
  langs: ['python3'],
  dates: ['2026-12-01'],
  solved: true,
  solveCount: 1,
  lastAt: 0,
  lastDate: '2026-12-01',
  ...patch,
});

const rows = [
  row('Two Sum', { featured: true, hasReasoning: true }),
  row('Coin Change', { difficulty: 'Medium', tags: ['Dynamic Programming'], dates: ['2026-11-15'] }),
];

const show = () => render(<ProblemExplorer rows={rows} facets={buildFacets(rows)} hasFeatured />);
const titles = () => screen.queryAllByRole('link').map((a) => a.textContent);

describe('ProblemExplorer', () => {
  beforeEach(() => window.history.replaceState(null, '', '/'));
  afterEach(cleanup);

  it('starts with featured problems and can show all of them', () => {
    show();
    expect(titles()).toEqual(['Two Sum']);
    fireEvent.click(screen.getByRole('button', { name: 'All 2' }));
    expect(titles()).toEqual(['Two Sum', 'Coin Change']);
    expect(window.location.search).toBe('?view=all');
  });

  it('opens a shared link as it was', () => {
    window.history.replaceState(null, '', '/?difficulty=Medium&view=all');
    show();
    expect(titles()).toEqual(['Coin Change']);
    expect(screen.getByRole('button', { name: 'Medium' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('writes what is typed into the address, and clearing restores the default', () => {
    show();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'two' } });
    expect(window.location.search).toBe('?q=two');
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(window.location.search).toBe('');
  });

  it('filters by the day solved and by written reasoning', () => {
    window.history.replaceState(null, '', '/?day=2026-11-15&view=all');
    show();
    expect(titles()).toEqual(['Coin Change']);
    fireEvent.click(screen.getByRole('button', { name: 'With reasoning' }));
    expect(titles()).toEqual([]);
    expect(screen.getByRole('status').textContent).toBe('No problems match these filters.');
  });

  it('focuses the search box on Ctrl+K', () => {
    show();
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    expect(document.activeElement).toBe(screen.getByRole('searchbox'));
  });
});
