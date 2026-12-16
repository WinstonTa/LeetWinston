import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateIndex } from '../src/contract/validate';

const fixtures = path.resolve(__dirname, '..', 'fixtures');
const load = (rel: string): unknown => JSON.parse(readFileSync(path.join(fixtures, rel), 'utf8'));

// Guards against the vendored copy drifting from what this site can read.
describe('vendored contract', () => {
  it.each(['minimal.index.json', 'large.index.json'])('accepts %s', (file) => {
    const result = validateIndex(load(file));
    expect(result.ok, result.ok ? '' : result.errors.join('\n')).toBe(true);
  });

  it('rejects every invalid fixture', () => {
    const files = readdirSync(path.join(fixtures, 'invalid'));
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      expect(validateIndex(load(`invalid/${file}`)).ok, file).toBe(false);
    }
  });
});
