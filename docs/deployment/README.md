# Deployment and releases

Every merge to `main` runs the checks, and Vercel builds the site at the same time, where nobody sees it. When every check has passed, the version is released, the domain is pointed at that build and the live site is smoke tested. If anything fails, nothing goes live. The page shows its version and commit, such as "Version 1.0.0 (69f2ccf)".

The finished site is about 1.6 GB, which is more than Vercel lets anybody upload. So CI uploads only the [`hosting`](../../hosting) folder, whose script fetches the commit from this public repository and builds it on Vercel ([ADR-0021](../architectural-decision-record/0021-the-site-is-built-on-vercel.md)).

## Releases

[semantic-release](https://semantic-release.gitbook.io) works out the version from the [commit messages](../../CONTRIBUTING.md#commit-messages) since the last release. If there is something new for players, CI puts the version and its notes into the build, and once every check has passed it adds them to `apps/web/package.json` and `CHANGELOG.md` on `main`, with a tag and a GitHub release. Never change the version or the changelog by hand.

The `release` job pushes a commit to `main` with the workflow's own token. If a rule protects `main`, let GitHub Actions bypass it.

## The size of the site

CI runs `pnpm site:check` on every build, and fails above any of the limits in [`apps/web/site.json`](../../apps/web/site.json):

| | On 27 December 2026 | Limit | Why |
|---|---|---|---|
| The whole site | 1,622 MB | 1,750 MB | Nearly a tenth more than now. A World's 100 Levels take only about 0.16 MB, so passing it means that many models were added, which should be a decision. Raise it with the next measurement |
| Files | 1,924 | 15,000 | Many more would make Vercel slow to deploy it |
| Largest file | 8.5 MB | 20 MB | More than twice the largest now, so passing it is probably a mistake |

Vercel gives no limit for what a build produces, but a site this large has not been tried there yet. Check the traffic too: somebody who downloads everything takes about 1.6 GB of the plan's monthly allowance.

## One-off setup

1. Create a Vercel project called `noshwick`, without connecting it to the Git repository. CI deploys it, and a connected project would deploy a second time.
2. In the GitHub repository, under **Settings → Secrets and variables → Actions**, add these secrets:
   - `VERCEL_TOKEN`, from **Account Settings → Tokens** on Vercel
   - `VERCEL_ORG_ID`, the Team ID (or your user's ID) from its **Settings → General**
   - `VERCEL_PROJECT_ID`, from the project's **Settings → General**
3. In the Vercel project, under **Settings → Domains**, add `noshwick.adrianeyre.co.uk`.
4. In Cloudflare, add the `CNAME` record that Vercel shows for `noshwick`, and set it to **DNS only**.
5. Merge something to `main`. The smoke test fails until the domain works.

## The Bot's recorded runs

Having the Bot play every Level takes 16 jobs about 22 minutes, so its runs are recorded in `packages/levels/bot-runs.json`, and only Levels that something has changed since are played again. After changing the simulation or Levels, run `pnpm bot:check --record` and commit the file. Without that, CI plays the changed Levels itself, which is right but slow. Every run of CI also plays a few recorded Levels again, and fails if any goes differently.
