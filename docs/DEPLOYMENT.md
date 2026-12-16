# Deploying and configuring

Name, tagline and header links are in [`src/lib/site.ts`](../src/lib/site.ts).

## Environment variables

| Variable | Purpose |
| --- | --- |
| `LEETCODE_INDEX_REPO` | `owner/repo` that LeetResume writes to. Required for production builds. |
| `LEETCODE_INDEX_BRANCH` | Branch to read. Defaults to the repository's default branch. |
| `GITHUB_TOKEN` | Read-only token. Required if the repository is private, and recommended if it is public: without one GitHub allows 60 API requests per hour per IP address, which shared build hosts can use up. |
| `SITE_URL` | Public address, used in share cards and the sitemap. On Vercel the production domain is picked up without it. |
| `REVALIDATE_SECRET` | Long random string that protects `POST /api/revalidate`. Without it the route is off. |
| `LEETWINSTON_ALLOW_FIXTURE` | Set to `1` to let a production build use the bundled fixture, for previews. |

## Build behavior

- In development with no repository set, the site renders the bundled sample data.
- A bad or unreachable index, or a solution file that cannot be fetched, fails the build instead of publishing a broken site. A file that is missing shows a note in its place.
- The index and the code are read at the same commit.
- Pages are cached for an hour, so a new submission shows up within that window.

## Showing new submissions sooner

LeetResume commits to the repository this site is built from, so a host that deploys on every push to `main` (Vercel's Git integration does) already publishes each new solve.

Where that is not the case (another submissions repository, or automatic deploys turned off), call the site instead. The next visit rebuilds the pages in the background, and the one after shows the change. Use either of these:

- **A webhook** on the submissions repository (**Settings**, **Webhooks**): payload URL `https://<site>/api/revalidate`, content type `application/json`, secret equal to `REVALIDATE_SECRET`, just the push event.
- **A GitHub Action** there, with the same value saved as an Actions secret:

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
