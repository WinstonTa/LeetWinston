// Vendors the data contract from the LeetResume repo (the owner of the schema).
// Usage: pnpm contract:sync [path-to-LeetResume]   (defaults to the sibling checkout)
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..');
const source = path.resolve(process.argv[2] ?? path.join(repoRoot, '..', '..', 'LeetResume', 'LeetResume'));

const BANNER = '// VENDORED from LeetResume by `pnpm contract:sync`. Do not edit here; change it in LeetResume.\n';
const outDir = path.join(repoRoot, 'src', 'contract');
mkdirSync(outDir, { recursive: true });

for (const file of ['types.ts', 'dates.ts', 'paths.ts', 'validate.ts']) {
  let text = readFileSync(path.join(source, 'core', 'contract', file), 'utf8');
  // The schema sits next to the code in this repo.
  text = text.replace("'../../schema/leetcode-index.schema.json'", "'./leetcode-index.schema.json'");
  writeFileSync(path.join(outDir, file), BANNER + text);
}
cpSync(path.join(source, 'schema', 'leetcode-index.schema.json'), path.join(outDir, 'leetcode-index.schema.json'));
cpSync(path.join(source, 'fixtures'), path.join(repoRoot, 'fixtures'), { recursive: true });
console.log(`Contract vendored from ${source}`);
