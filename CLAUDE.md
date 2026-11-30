# CLAUDE.md

Notes for coding agents (and people) working on stuntcam. CONTRIBUTING.md has the checks to run before a push.

## A user-facing change updates every place that describes it

A new feature, command, flag, picture source or behaviour change, or a change to what's supported, isn't done until each
of these says so. Check the whole list, and say in the PR which ones changed and why the rest didn't need to.

| Where | Read by | What it covers |
|---|---|---|
| `README.md` | GitHub visitors | Feature list, usage table, limits |
| `cli/README.md` | Users, agents | Every command and flag (the CLI reference) |
| `docs/*.md` | Users | `CI.md` (CI and UI tests), `TROUBLESHOOTING.md`, `SUPPORT.md` (what's verified, on what), `ARCHITECTURE.md`, `UPGRADING.md` (anything that changes for existing users) |
| `packaging/agent-skill/skills/stuntcam/SKILL.md` | Coding agents (the plugin, `npx skills add`) | How an agent uses stuntcam: arming, pictures, tests, CI |
| `context7.json` `rules` | Agents through Context7 | Short rules, each at most 255 characters |
| `site/llms.txt` | LLMs, from stuntcam.dev | Plain-text summary: quick start, features, links |
| `site/docs/index.html` | stuntcam.dev/docs | Quick-start tabs, picture sources, commands, troubleshooting, limits |
| `site/index.html` | stuntcam.dev | Landing page: the "Get started" terminal tabs, the before/after table. Keep it to few words |
| `packaging/npm/README.md` | npmjs.com | The package page: keep it short |
| `.github/ISSUE_TEMPLATE/bug_report.md` | Bug reporters | Its lists of how a simulator was armed and how the app was launched |
| `cli` `-h` usage strings | CLI users | A new flag's help text |

The site deploys from `main` as soon as a PR merges, and the skill and README are read from `main` too. So text that
needs an unreleased version, such as `uses: avinav-b/stuntcam@v<next>`, goes live before that version exists: merge
such a PR just before the release tag, or say "from <version>" in the text.

## Releases

1. A PR bumps `VERSION` and `packaging/agent-skill/.claude-plugin/plugin.json`'s `version` together (`checks.yml`
   fails if they differ), and updates any docs that name the new version.
2. `gh workflow run release.yml --ref main`: a dry run that builds and checks the package and stages nothing.
3. An annotated tag `v<VERSION>` on that commit, pushed to the public repo. `release.yml` signs the camera helper, builds
   the package and stages it on npm. The tag also publishes the GitHub Action (`action.yml`) at that version.
4. The maintainer approves the staged package on npmjs.com, which needs their 2FA. Agents never approve.

## Testing

- `cd cli && go test ./...` needs no simulator.
- Simulator runs are slow, and the self-test takes photos with the shutter sound on. Prefer the change's own checks and
  `.github/workflows/e2e.yml` (GitHub's macOS runner, triggered by PRs touching `action.yml`, `packaging/xcuitest/` or
  `fixtures/e2e/`) over long local suites.
- `sh tools/privacy-check.sh` runs before every push (`tools/hooks`). Never commit private names or paths.
