# Handoff: the interactive portfolio site

Written for the AI agent that picks up LeetWinston next. Read this, then
`AGENTS.md` (Next.js here has breaking changes: read the relevant guide in
`node_modules/next/dist/docs/` before writing code), `README.md` and
`GITHUB_BEST_PRACTICES.md`. Another agent is working in parallel in the sibling
repo (LeetResume); see "Boundaries" below.

## What this project is

LeetWinston is the author's personal portfolio site. Its job: show **technical
recruiters** how the author solves LeetCode problems, with emphasis on the
**thought process**, not a solved-count. Data comes from `leetcode-index.json` in a
GitHub repo the LeetResume Chrome extension writes to, plus the solution files
beside it. New submissions flow in automatically, so the site must keep working as
the data grows.

## State at handoff

- Branch `feat/portfolio-ui` (from `feat/scaffold`). Committed locally; **nothing
  pushed, no PR.** Do not push or merge unless the user says so.
- 66 tests pass, `pnpm compile` clean, production build prerenders 155 pages
  (with `LEETWINSTON_ALLOW_FIXTURE=1`).
- **The first UI version exists and the user said to keep the proposed design for
  now.** Iterate on it; do not redesign it. It was checked at desktop width only.
- It has only ever run against the bundled fixture (`fixtures/large.index.json`:
  150 problems, 68 with notes, 8 featured, timezone America/Los_Angeles). It has
  never read a real submissions repository or real solution code.

### What exists

- **Home** (`src/app/page.tsx`): opens with the latest written takeaway, a sentence
  summary with difficulty bar, activity heatmap, topic bars, and a client-side
  ledger (`ProblemExplorer`) with search, difficulty, topic, pattern, language
  filters and Featured/All toggle (40 rows at a time).
- **Problem pages** (`src/app/problems/[slug]/page.tsx`): takeaway, rendered
  thought process (react-markdown), approaches compared, at-a-glance facts, per
  language solutions with runtime/memory/percentiles and Shiki highlighting
  (light and dark via CSS variables). Page shell is static; the URL-dependent body
  is in `<Suspense>` (required by Partial Prefetching).
- **Data layer** (`src/lib/`): `load-index.ts` (GitHub contents API, validation,
  clear errors, `loadSolutionSource` with path whitelist), `index-data.ts`
  (`getSite`, `getSlugs`, `getProblem`, cached with `'use cache'` + `cacheLife('hours')`),
  `stats.ts` (streaks, heatmap, summary), `rows.ts` (ledger rows, filters, facets,
  opening takeaway), `highlight.ts`, `langs.ts`, `format.ts`.
- Design tokens are in `src/app/globals.css` (cool paper, ink blue type, pen-blue
  accent, three difficulty inks; Newsreader for reading text, Geist for UI).

### Rules the code already follows (keep them)

- **Totals, difficulty split and streaks are derived**, never stored in the index.
  Problems are keyed by `slug`. "Today" is computed in the index's timezone.
- A bad or unreachable index **throws and fails the build**; it must never publish a
  broken site. The fixture is allowed only in development or with
  `LEETWINSTON_ALLOW_FIXTURE=1`.
- Solution paths from the index are whitelisted (`problems/<dir>/<file>`) before
  fetching. Shiki output is the only HTML injected, and it escapes source.
- Color is never the only signal (difficulty is always a word); keyboard focus is
  visible; reduced motion is respected.

## Environment

| Variable | Purpose |
| --- | --- |
| `LEETCODE_INDEX_REPO` | `owner/repo` the extension writes to. Required for production. |
| `LEETCODE_INDEX_BRANCH` | Optional branch. |
| `GITHUB_TOKEN` | Read-only token, only if that repo is private. |
| `LEETWINSTON_ALLOW_FIXTURE` | `1` lets a production build use the fixture (previews). |

The real submissions repository name has **not been given yet**. Ask the user for
it (and whether it is private). Never ask them to paste a token; tell them to set
`GITHUB_TOKEN` themselves (locally and in the host's settings). Never print it.

## The data contract

`leetcode-index.json` is owned by LeetResume. Its schema, fixtures, and precompiled
validator are vendored here by `pnpm contract:sync` (files under `src/contract/` and
`fixtures/` are generated; do not hand-edit). Shape in brief: `timezone`,
`problems[slug]` (`frontendId`, `title`, `difficulty`, `tags`, `featured`,
`solutions[lang]` with `path`, `submittedAt`, `runtime`, `memory`, percentiles,
`notes` with `pattern`, `timeComplexity`, `spaceComplexity`, `takeaway`,
`thoughtProcess` Markdown, `approaches[]`, `updatedAt`), and `activity[]` (one entry
per accepted submission: `slug`, `lang`, `at`, `date`, optional `attempts`,
`failedStatuses`, `elapsedSec`). Read `src/contract/types.ts`. Need a schema change?
Ask the user; it must be made in LeetResume.

## Your tasks

1. **Run against real data.** Get the repo name from the user, build with the env
   vars set, and fix whatever real data exposes: missing solution files, odd
   language slugs (`langs.ts` falls back to plain text), long titles, problems
   with no notes, an empty index (an empty-state home page must work), a single
   problem.
2. **Responsive and accessibility pass.** Verify 375 px, 768 px, and 1280 px in
   both color schemes with the browser tools; fix overflow (ledger table, code
   blocks, heatmap), tap targets, focus order, contrast. Run Lighthouse or axe if
   available. Keep the visual design.
3. **More interactivity, within the design.** Ideas, in priority order: filter
   state in the URL so views are shareable (`?difficulty=Hard&topic=...`, mind
   the `searchParams` Suspense rule in the docs); prev/next between problems in
   the current filter; clicking a heatmap day or a topic bar filters the ledger;
   a "reasoning only" filter; copy-link and copy-code buttons; keyboard shortcuts
   for search. Each must work without breaking the static-shell rules.
4. **Freshness.** New submissions must appear without a manual deploy. The data is
   cached for an hour. Add on-demand revalidation (a route handler that calls
   `revalidateTag`/`revalidatePath` per the installed docs, protected by a secret
   env var) and document how to call it from a GitHub Action or webhook in the
   submissions repo. Document the deploy target (Vercel is the likely one; confirm
   with the user before creating projects or changing settings there).
5. **SEO and sharing.** Metadata is set; add Open Graph images (per problem and
   home), `sitemap.ts`, `robots.ts`, and a real site name and bio. The header
   currently says "Winston Ta" with placeholder tagline copy: ask the user what
   they want there, plus links (GitHub, LinkedIn, the extension's store page).
6. **Tests.** Vitest covers lib code. Add component tests for the ledger filters
   and an end-to-end smoke (Playwright) against the fixture build. Keep tests with
   each change.
7. **README and docs.** Update the roadmap and add screenshots when stable.

## Boundaries and coordination

- Do not touch the LeetResume repo. If the data lacks something the UI needs, write
  it down for the user instead of changing the contract.
- Commit style: `<type>/<scope>: <imperative description>`, small commits, tests
  alongside code, feature branches off `feat/portfolio-ui`. Follow
  `GITHUB_BEST_PRACTICES.md`.
- **Do not push, merge, or deploy** unless the user says so. The user gets the PR.
- Never echo secrets. Use test values only.
- `.claude/launch.json` (dev server config for the in-app browser) is untracked on
  purpose.

## Useful commands

```
pnpm dev                                   # uses the fixture when no repo is set
pnpm compile && pnpm test
LEETWINSTON_ALLOW_FIXTURE=1 pnpm build     # production build against the fixture
pnpm contract:sync                         # re-vendor the contract from ../LeetResume
```

On Windows, write files as UTF-8 (Python's default `open()` is cp1252 and can
corrupt characters). CRLF warnings from git are harmless.

## Definition of done for this handoff

The site builds and deploys from the user's real submissions repository; a new
submission shows up within minutes without a manual step; the pages are good on
phone and desktop, in both color schemes, and pass an accessibility check; filters
are shareable by URL; tests cover the data layer, the filters, and a smoke path;
the README shows the finished site.
