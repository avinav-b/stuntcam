# CLAUDE.md

Notes for coding agents (and people) working on stuntcam. CONTRIBUTING.md has the checks to run before a push.

## A user-facing change updates every place that describes it

A new feature, command, flag, picture source or behaviour change, or a change to what's supported, isn't done until each
of these says so. Check the whole list, and say in the PR which ones changed and why the rest didn't need to.

| Where | Read by | What it covers |
|---|---|---|
| `README.md` | GitHub visitors | Feature list, usage table, limits |
| `action.yml` input and output descriptions | GitHub Action users | Must match the inputs table in `docs/CI.md` |
| `packaging/xcuitest/Stuntcam.swift` header comment | UI-test authors | What it accepts and how to use it |
| `cli/README.md` | Users, agents | Every command and flag, in plain words (the CLI reference). Internals go in `cli/DEVELOPMENT.md` |
| `docs/*.md` | Users | `CI.md` (CI and UI tests), `TROUBLESHOOTING.md`, `SUPPORT.md` (what's verified), `UPGRADING.md` (anything that changes for existing users). These four mirror the site's docs pages in `site/src/content/docs/`: change both. Exact measurements go in `VERIFICATION.md`, internals in `ARCHITECTURE.md` |
| `packaging/agent-skill/skills/stuntcam/SKILL.md` | Coding agents (the plugin, `npx skills add`) | How an agent uses stuntcam: arming, pictures, tests, CI. Its frontmatter `description` decides when the skill is used |
| `.claude-plugin/marketplace.json`, `packaging/agent-skill/.claude-plugin/plugin.json` | Claude Code plugin users | Plugin descriptions; `version` equals `VERSION` |
| `context7.json` `rules` | Agents through Context7 | Short rules, each at most 255 characters |
| `site/public/llms.txt` | LLMs, from stuntcam.dev | Plain-text summary: quick start, features, links |
| `site/src/content/docs/*.md` | stuntcam.dev/docs | One page each: quick start, picture sources, tests and CI, AI agents, commands, troubleshooting, what's tested, how it works, upgrading |
| `site/src/pages/index.astro`, `site/src/components/Header.astro` | stuntcam.dev, search engines | Landing page: the feature cards, the quick-start terminal tabs, the comparison table, the FAQ, the nav menus, and the description and JSON-LD (`featureList`) in its head. Keep it to few words |
| `packaging/npm/README.md`, the `description` and `keywords` in `scripts/package.sh` | npmjs.com | The package page: keep it short |
| `fixtures/*/README.md` | Contributors | What each test app checks |
| `.github/ISSUE_TEMPLATE/bug_report.md` | Bug reporters | Its lists of how a simulator was armed and how the app was launched |
| `cli` `-h` usage strings | CLI users | A new flag's help text |

The skill, the README, `docs/`, Context7 and stuntcam.dev are read from `main` as soon as a PR merges. So text that needs an
unreleased version, such as `uses: avinav-b/stuntcam@v<next>`, goes live before that version works: hold such a PR
until the release is approved on npm (the action installs the npm package, and a staged one can't be installed), or say
"from <version>" in the text. stuntcam.dev deploys itself: `.github/workflows/site.yml` builds `site/` and deploys it to
Cloudflare on every push to `main` that changes `site/` or `VERSION`.

## Releases

1. A PR bumps `VERSION` and `packaging/agent-skill/.claude-plugin/plugin.json`'s `version` together (`checks.yml` fails
   if they differ; plugin users get an update only when that version changes, so a skill change held for the release
   takes the plugin bump with it), and the notes that name a release (`docs/SUPPORT.md` records which package each run
   used; `docs/TROUBLESHOOTING.md` names the release that fixed things). Not the `uses: avinav-b/stuntcam@v…` pins: see
   step 5.
2. `gh workflow run release.yml --ref main`: a dry run that builds and checks the package and stages nothing.
3. An annotated tag `v<VERSION>` on that commit, pushed to the public repo. `release.yml` signs the camera helper (the
   `helper-signing` environment and the `HELPER_TEAM_ID` variable), builds the package and stages it on npm (the
   `npm-release` environment). The tag also makes `uses: avinav-b/stuntcam@v<VERSION>` resolve; nothing creates a GitHub
   Release or a Marketplace listing.
4. The maintainer approves the staged package on npmjs.com, which needs their 2FA. Agents never approve.
5. Then: `gh workflow run e2e.yml --ref main` to run the action against the new package; move every
   `uses: avinav-b/stuntcam@v…` pin to the new version (`git grep -n 'stuntcam@v'`: the site, `llms.txt`,
   `context7.json`, the skill, `docs/CI.md`); and merge any docs PRs held for this release (merging
   them deploys the site).

## Testing

- `cd cli && go test ./...` needs no simulator.
- Simulator runs are slow, and the self-test takes photos with the shutter sound on. Run what the change can affect, not
  every suite.
- `.github/workflows/e2e.yml` runs on GitHub's macOS runner (PRs that touch its `paths:`, or by hand). It installs the
  released npm package, so it checks `action.yml`, `Stuntcam.swift` and `fixtures/e2e` only, never a CLI or engine
  change in the checkout: those need the Go tests and the scripts in `scripts/` on a Mac.
- `sh tools/privacy-check.sh` runs before every push (`tools/hooks`). Never commit private names or paths.
