/** The list a visitor was looking at when they opened a problem, so previous and next follow it. */
export interface Trail {
  query: string;
  slugs: string[];
}

const KEY = 'ledger-trail';

export function saveTrail(trail: Trail): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(trail));
  } catch {
    // Storage can be blocked; previous and next then follow the full list.
  }
}

export function readTrailText(): string {
  try {
    return sessionStorage.getItem(KEY) ?? '';
  } catch {
    return '';
  }
}

export function parseTrail(text: string): Trail | null {
  try {
    const t = JSON.parse(text) as Partial<Trail>;
    return typeof t?.query === 'string' && Array.isArray(t.slugs) && t.slugs.every((s) => typeof s === 'string') ? { query: t.query, slugs: t.slugs } : null;
  } catch {
    return null;
  }
}

/** The neighbors of a problem: in the visitor's list if it is there, otherwise in the full one. */
export function neighbors(slug: string, all: string[], trail: Trail | null) {
  const inTrail = trail !== null && trail.slugs.includes(slug);
  const list = inTrail ? trail.slugs : all;
  const i = list.indexOf(slug);
  return {
    query: inTrail ? trail.query : '',
    previous: i > 0 ? list[i - 1] : undefined,
    next: i >= 0 ? list[i + 1] : undefined,
  };
}
