# The site is built and hosted on Vercel

The owner chose Vercel on 28 December 2026, instead of Cloudflare ([ADR-0015](0015-the-whole-site-on-cloudflare.md)). The finished site is about 1.6 GB. Vercel's command line uploads at most 100 MB on its Hobby plan and 1 GB on Pro, but Vercel documents no limit on what a build produces. So CI uploads only a small script, and Vercel fetches the commit from the public repository and builds it.

Vercel builds while the checks run, and the domain is pointed at the result only when they have all passed. That saves waiting for one after the other.

## Consequences

- What goes live is built again from the commit that was tested, and isn't the same files. Node, pnpm and every package have the same exact versions, and the smoke test checks the commit.
- The repository has to stay public, or the script needs a token.
- A build of this size on Vercel, and how long it takes, are untested until the first deployment.
- Vercel's plans have a monthly allowance of traffic. If the game becomes popular, its models may have to move elsewhere.
- Hobby is only for personal, non-commercial use.
