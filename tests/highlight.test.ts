import { describe, expect, it } from 'vitest';
import { highlight } from '../src/lib/highlight';

describe('highlight', () => {
  it('emits both color themes as CSS variables, for the visitor scheme to choose', async () => {
    const html = await highlight('def f(x):\n    return x', 'python3');
    expect(html).toContain('class="shiki');
    expect(html).toContain('--shiki-light');
    expect(html).toContain('--shiki-dark');
  });

  it('escapes the source, so code can never inject markup', async () => {
    const html = await highlight('x = "<script>alert(1)</script>"', 'python3');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&#x3C;');
  });

  it('falls back to plain text for a language it does not know', async () => {
    const html = await highlight('whatever', 'brainfuck');
    expect(html).toContain('whatever');
  });
});
