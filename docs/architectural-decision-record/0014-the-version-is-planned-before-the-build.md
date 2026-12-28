# The version is planned before the build, and published after the tests

The footer shows the version, and opens the changelog. Both are part of the build, and CI deploys exactly the build that it tested. semantic-release does its work at the end: once everything has passed it chooses the version, writes the changelog and pushes a commit. The site would then show the version before, or have to be built again after the tests.

So the work is in two halves. On `main`, [`plan.ts`](../../release/plan.ts) has semantic-release work out the next version and its notes without publishing anything, and writes them into the clone that is then built and tested. When every check has passed, [`publish.ts`](../../release/publish.ts) commits the same version and notes, tags the commit that was tested and creates the GitHub release. Then the build is deployed.

It also keeps the token that can write to the repository away from code that others wrote. The half that runs semantic-release can only read. The other half installs nothing.

We rejected:

- **semantic-release as it comes.** It needs a second build that no test has seen, and gives a token that can write to hundreds of packages.
- **Loading the changelog from GitHub when it is opened.** It wouldn't open offline, and the privacy policy promises that the game contacts no other site.
- **A pull request for each release**, as release-please makes. Somebody would have to merge it before players see the right version.

## Consequences

- Commits on `main` must follow [Conventional Commits](../../CONTRIBUTING.md#commit-messages). One without a type is deployed, but makes no release.
- The first release counts from the commit that added `CHANGELOG.md`, so that no tag has to be pushed by hand.
- A pull request's build shows the version before, with its own commit.
- The commit that a release adds to `main` skips CI, because the site that it describes is already deployed.
- If two merges are close together, the second waits for the first, so that they don't choose the same version.
