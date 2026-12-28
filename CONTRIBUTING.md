# Contributing

To run the project, see [Setup](docs/setup/README.md).

## How work is planned

- **Milestones** are the phases in [PRD section 13](docs/product-requirements-document/noshwick-prd.md#13-milestones). Each of Phases 0 to 3 ends with an exit test, which must pass before the next phase starts.
- **Epics** (label `epic`) group related issues within one phase. The issues are attached to the epic as sub-issues.
- **Issues** are small enough for one pull request and list their own acceptance criteria.
- **"Blocked by" links** show what must be finished first. Don't start an issue while an issue that blocks it is open.
- **Spikes** (label `spike`) are time-limited investigations that end in written findings, not finished features.
- **The `human` label** marks work that only a person can do, such as playtests, testing on real phones and DNS changes. Don't hand it to a coding agent.

**Area labels** show which part of the project an issue changes:

| Label | Covers |
|---|---|
| `area:simulation` | Physics, the hole, growth and scoring |
| `area:mechanics` | Reusable Mechanics, obstacles, Special Rules and Power-ups |
| `area:levels` | Levels, Worlds, the Bot and playtests |
| `area:rendering` | Drawing, camera and visual effects |
| `area:models` | 3D objects, scenery and Landmarks |
| `area:avatar` | The Avatar, Outfits and Appearance |
| `area:audio` | Music and sounds |
| `area:web` | Screens, saves and interface |
| `area:tooling` | Level editor and asset pipeline |
| `area:infra` | CI, deployment, hosting and launch |

New issues start from a [template](.github/ISSUE_TEMPLATE/): feature, spike, human task or epic.

## Pull requests

Before opening one, run `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm bot:check --since main`, `pnpm build` and `pnpm test:e2e`. CI runs the same checks, and the pull request's `CI` check passes only if they all do. When a Playwright test fails, download its trace and screenshots from the run's summary page. The [Bot's report](packages/levels/README.md#the-bot-report) is on the same page.

A pull request that adds or changes a model must also show what the [model style guide](docs/model-style-guide/README.md#what-a-model-pull-request-must-show) lists.

Write "Closes #12" in the description only for issues that the merge finishes. Link the others without a closing word.

## Commit messages

CI works out each version and writes the changelog from the commits on `main`, so they follow [Conventional Commits](https://www.conventionalcommits.org): a type, perhaps an area in brackets, and what changed.

| Commit | Version | In the changelog |
|---|---|---|
| `feat(map): show pictures of the Worlds` | 0.1.0 → 0.2.0 | Yes |
| `fix: keep the footer in place` | 0.1.0 → 0.1.1 | Yes |
| `perf: draw fewer shadows` | 0.1.0 → 0.1.1 | Yes |
| `feat!: launch`, or a `BREAKING CHANGE:` line at the end | 0.1.0 → 1.0.0 | Yes |
| `docs:`, `ci:`, `test:`, `refactor:`, `style:`, `chore:`, or no type | None | No |

Players read the changelog, so write `feat` and `fix` commits for them. If a pull request is squashed, its title is the commit message.

## Definition of Done

An issue is done when:

1. All its acceptance criteria are met.
2. CI is green.
3. The change is deployed to https://noshwick.adrianeyre.co.uk.
4. Code, interface text, tests and documents use the terms in the [glossary](GLOSSARY.md), and any new term has been added to it.
5. Any decision that is hard to reverse, surprising and the result of a real trade-off is recorded in an [ADR](docs/architectural-decision-record/).

Points 2 and 3 apply only when the issue changes the repository.
