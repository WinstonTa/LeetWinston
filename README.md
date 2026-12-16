# LeetWinston

Interactive frontend resume for technical recruiters to view the LeetCode problems that Winston Ta has solved, as well as his thought process and technical methodology.

> **Status:** deployed at [leetwinston.vercel.app](https://leetwinston.vercel.app). The about, solutions and per-problem pages build from the real submissions repository ([WinstonTa/LeetWinston](https://github.com/WinstonTa/LeetWinston)). See [Roadmap](#roadmap).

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
pnpm test:e2e    # Playwright + axe against a fixture build (uses the installed Edge)
pnpm compile     # next typegen + tsc
pnpm lint
pnpm build
```

Stack: Next.js (App Router), TypeScript, Tailwind CSS, Shiki, Vitest, Playwright with axe.

Engineering conventions (commit format, tests, branching) are in [GITHUB_BEST_PRACTICES.md](GITHUB_BEST_PRACTICES.md).

## Roadmap

- [x] Next.js scaffold, vendored contract, fixture validation test
- [x] Build-time index fetch (authenticated, validated, fails the build on a bad index)
- [x] Derived stats: totals, difficulty split, streak (with tests against the fixtures)
- [x] Summary, activity heatmap, topic chart
- [x] Featured/full toggle with search and difficulty, topic, pattern and language filters
- [x] Problem pages: reasoning beside pre-rendered, highlighted solutions (a page rather than a drawer, so each problem has a shareable link)
- [x] On-demand revalidation so a new submission shows up without a deploy
- [x] Shareable filters, share cards, sitemap, and browser checks at phone, tablet and desktop widths
- [ ] Deploy, then add screenshots here

## Using the site

- Filters live in the address, so any view can be shared: `?difficulty=Hard&topic=Array&view=all`. Also `q`, `pattern`, `lang`, `day` (YYYY-MM-DD) and `reasoning=1`.
- A topic bar or a day on the heatmap filters the list. Previous and next on a problem page follow the list you came from.
- Ctrl+K (⌘K) focuses search.

Name, tagline and header links are in [src/lib/site.ts](src/lib/site.ts).

## Configuration

| Variable | Purpose |
| --- | --- |
| `LEETCODE_INDEX_REPO` | `owner/repo` that LeetResume writes to. Required for production builds. |
| `LEETCODE_INDEX_BRANCH` | Branch to read. Defaults to the repository's default branch. |
| `GITHUB_TOKEN` | Read-only token. Required if the repository is private, and recommended if it is public: without one GitHub allows 60 API requests per hour per IP address, which shared build hosts can use up. |
| `SITE_URL` | Public address, used in share cards and the sitemap. On Vercel the production domain is picked up without it. |
| `REVALIDATE_SECRET` | Long random string that protects `POST /api/revalidate`. Without it the route is off. |
| `LEETWINSTON_ALLOW_FIXTURE` | Set to `1` to let a production build use the bundled fixture, for previews. |

In development with no repository set, the site renders the large fixture. A bad or unreachable index, or a solution file that cannot be fetched, fails the build instead of publishing a broken site (a file that is simply missing shows a note in its place). The index and the code are read at the same commit. Pages are cached for an hour, so a new submission shows up within that window.

## Showing new submissions sooner

LeetResume commits to the repository this site is built from, so a host that deploys on every push to `main` (Vercel's Git integration does) already publishes each new solve. Where that is not the case (another submissions repository, or automatic deploys turned off), call the site instead. The next visit rebuilds the pages in the background, and the one after shows the change.

Either add a webhook to the submissions repository (**Settings, Webhooks**): payload URL `https://<site>/api/revalidate`, content type `application/json`, secret equal to `REVALIDATE_SECRET`, just the push event. Or add a GitHub Action there, with the same value saved as an Actions secret:

```yaml
# .github/workflows/revalidate.yml
on:
  push:
    branches: [main]
jobs:
  revalidate:
    runs-on: ubuntu-latest
    steps:
      - run: curl --fail -X POST -H "Authorization: Bearer $SECRET" https://<site>/api/revalidate
        env:
          SECRET: ${{ secrets.REVALIDATE_SECRET }}
```

<!-- LEETRESUME:START -->
<!-- Generated by LeetResume. Anything between these markers is overwritten on the next sync. -->
## LeetCode progress

**2 solved** · Easy 2 · Medium 0 · Hard 0 · Last solved: [Roman to Integer](https://leetcode.com/problems/roman-to-integer/) on 2026-12-16

| # | Problem | Difficulty | Topics | Solutions | Solves | Last solved |
| ---: | --- | --- | --- | --- | ---: | --- |
| 13 | [Roman to Integer](https://leetcode.com/problems/roman-to-integer/) | Easy | Hash Table, Math, String | [python3](problems/0013-roman-to-integer/solution.py) | 3 | 2026-12-16 |
| 1 | [Two Sum](https://leetcode.com/problems/two-sum/) | Easy | Array, Hash Table | [python3](problems/0001-two-sum/solution.py) | 4 | 2026-12-15 |
<!-- LEETRESUME:END -->
