# LeetWinston

Interactive frontend resume for technical recruiters to view the LeetCode problems that Winston Ta has solved, as well as his thought process and technical methodology.

> **Status:** scaffold. The data contract is vendored and tested; the portfolio UI is not built yet. See [Roadmap](#roadmap).

## How it works

LeetWinston is the reader half of a two-repo system. The [LeetResume](https://github.com/WinstonTa/LeetResume) Chrome extension captures accepted LeetCode submissions and writes them, plus notes on the reasoning, to a submissions repository as `leetcode-index.json`. This site reads that file **at build time on the server**, so visitors never touch the GitHub API.

The two repos share only the JSON contract. LeetResume owns the schema and fixtures; this repo vendors them into `src/contract/` and `fixtures/` with:

```powershell
pnpm contract:sync            # copies from the sibling ../../LeetResume/LeetResume checkout
pnpm contract:sync <path>     # or from an explicit path
```

Vendored files carry a "do not edit" banner. A test validates every fixture on each run so drift fails CI instead of production.

Totals, the Easy/Medium/Hard split and streaks are **derived here** from `problems` and `activity`, never stored in the index.

## Development

Requires Node 22+ and pnpm.

```powershell
pnpm install
pnpm dev         # http://localhost:3000
pnpm test        # Vitest
pnpm compile     # next typegen + tsc
pnpm lint
pnpm build
```

Stack: Next.js (App Router), TypeScript, Tailwind CSS, Vitest. Planned: Shiki for build-time syntax highlighting.

Engineering conventions (commit format, tests, branching) are in [GITHUB_BEST_PRACTICES.md](GITHUB_BEST_PRACTICES.md).

## Roadmap

- [x] Next.js scaffold, vendored contract, fixture validation test
- [ ] Build-time index fetch (authenticated, validated, fails the build on a bad index)
- [ ] Derived stats: totals, difficulty split, streak (with tests against the fixtures)
- [ ] Metrics bar, activity heatmap, topic chart
- [ ] Featured/full toggle with pattern, difficulty, tag and language filters
- [ ] Split-pane problem drawer with pre-rendered, highlighted solutions
- [ ] Deploy hook so a new submission rebuilds the site
