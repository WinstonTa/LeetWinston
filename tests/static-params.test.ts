import { describe, expect, it } from 'vitest';
import { staticParams } from '../src/lib/static-params';

describe('staticParams', () => {
  it('lists every problem', () => {
    expect(staticParams(['two-sum', '3sum'])).toEqual([{ slug: 'two-sum' }, { slug: '3sum' }]);
  });
  it('never returns an empty list', () => {
    expect(staticParams([])).toEqual([{ slug: '__none__' }]);
  });
});
