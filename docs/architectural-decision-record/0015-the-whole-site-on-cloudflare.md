# The whole site is hosted on Cloudflare, not GitHub Pages

**Replaced by [ADR-0021](0021-the-site-is-built-on-vercel.md) on 28 December 2026, before it was carried out.**

GitHub Pages holds at most 1 GB, and with 10 of the 50 Worlds the site takes 997 MB. It would also need the repository to be public before anything could go online. So the built site goes to Cloudflare Workers Static Assets, which takes 20,000 files of up to 25 MiB each and charges nothing for storing or sending them. The code, issues and releases stay in GitHub.

50 Worlds are estimated at about 5 GB and 6,000 files. Cloudflare documents no limit on the total size, which doesn't prove that there is none. So before any code changes, a trial uploads that much made-up data. If it fails, this decision is made again, starting with R2 for the models.

One command checks, builds, deploys and smoke tests the site. The owner runs it on their Mac while the repository is private, because the £0 budget doesn't cover the Actions time, and GitHub Actions runs the same command once the repository is public.

We rejected:

- **Cloudflare R2 for the models only.** Its free 10 GB is enough, but on an address of its own it needs CORS, changes to the service worker and two deployments that must stay in step.
- **Making the models smaller.** They would have to shrink to about a fifth to fit 50 Worlds on GitHub Pages, and quality comes first ([ADR-0004](0004-high-quality-stylised-models-at-no-cost.md)).
- **GitHub Pages until launch, then moving.** The hosting would be set up twice, with almost no space left in between.

## Consequences

- This is done after the other v1 issues and before the site first goes live, so the checks and playtests that need the live site wait for it (#210).
- A deployment from the Mac makes no release, and skips Playwright in Firefox and WebKit, which are run separately before launch. The page still shows the commit.
- Each deployment holds only its own files, so [ADR-0013](0013-updates-wait-for-the-player.md) still applies to a page that is too old.
- A bad deployment is reverted and deployed again. Cloudflare's rollback is only for emergencies, because older code may meet saves that newer code wrote.
- Cloudflare can have browsers report failed requests to it. That and its analytics are turned off, to keep the promise in [ADR-0003](0003-no-backend-or-data-collection-in-v1.md). The first is one switch for the whole of `adrianeyre.co.uk`.
- The build fails above 15,000 files or if a file is over 20 MB, well before Cloudflare's limits.
- The repository still grows with every model, which #289 is about.
