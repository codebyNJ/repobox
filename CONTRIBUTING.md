# Contributing to Repobox

Thanks for helping. This page is the whole rulebook: how to set up, what CI checks, and how changes get merged.

## The repo

| Folder | What | Stack |
| --- | --- | --- |
| `apps/desktop` | The Mac app | Rust, GPUI (`gpui-kit`) |
| `apps/web` | The website | Next.js |
| `docs` | How things work inside | Markdown |

## Set up

Turn on the git hooks once per clone:

```sh
git config core.hooksPath .githooks
```

- `pre-commit` checks formatting of the files you're committing, nothing else, so it's fast.
- `commit-msg` removes AI agents' attribution from your commit messages: `Co-authored-by: Claude` or `Codex` trailers and "Generated with" lines.

### Mac app

You need macOS 13 or later and [rustup](https://rustup.rs). The Rust version is pinned in `apps/desktop/rust-toolchain.toml`, and rustup installs it on first use.

```sh
cd apps/desktop
cargo run -p repobox                # run the app
cargo test --workspace              # tests
cargo fmt --all                     # format
cargo clippy --workspace --all-targets -- -D warnings
./packaging/bundle.sh               # build target/release/Repobox.app
```

To try it with made-up projects instead of your own, build a demo home and point the app at it:

```sh
python3 packaging/demo-home.py /tmp/repobox-demo
HOME=/tmp/repobox-demo target/release/Repobox
```

### Website

Next.js (App Router), [pnpm](https://pnpm.io) and Node 22 or later.

```sh
cd apps/web
pnpm install
pnpm dev                            # http://localhost:3000
pnpm exec biome check --write .     # format and lint
pnpm build                          # production build (also type-checks)
```

The page's words live in `lib/content.ts` (the FAQ and the search-engine data both read from it), links and the site address in `lib/site.ts`, and the app demo's made-up projects in `lib/demo.ts`. Styles are CSS Modules next to each component; see [docs/web.md](docs/web.md).

## Rules

**Branches.** Work on a branch and open a pull request into `main`. Nobody pushes to `main` directly, the maintainer included.

**PR titles** follow [Conventional Commits](https://www.conventionalcommits.org) with a scope, because the title becomes the commit message on `main`:

```
type(scope): summary
```

- Types: `feat` `fix` `docs` `style` `refactor` `perf` `test` `build` `ci` `chore` `revert`
- Scopes: `desktop` `web` `repo` `docs` `ci` `deps`
- Examples: `feat(desktop): show the branch in the palette`, `fix(web): stop the hero overflowing on phones`, `docs: explain the Codex reader`

**Merging.** PRs are squash-merged once the `ci` check is green. One PR, one commit on `main`.

**AI agents.** Use whichever you like, but the history credits people only. CI fails a PR if any of its commits carries an agent's attribution; with the `commit-msg` hook on, yours never will. To clean commits you've already made, turn the hook on and run `git rebase -x 'git commit --amend --no-edit' origin/main`, then `git push --force-with-lease`. The repo's `.claude/settings.json` already stops Claude Code from adding the line.

**What CI runs.** Only the jobs for the app you changed:

| App | Checks |
| --- | --- |
| desktop | `cargo fmt --check`, `clippy -D warnings`, `cargo test -p repobox_core` (on macOS 15) |
| web | `biome ci`, `next build` (on Ubuntu) |
| every PR | the PR title format, and no AI agent's attribution in its commits |

The single required check, `ci`, passes when every job that ran passed.

**Formatting.** Don't argue with the formatter. Rust uses `rustfmt` and the website uses Biome, both at a line width of 100. `.editorconfig` sets spacing for everything else: 4 spaces in Rust, 2 elsewhere, LF line endings.

**Code style (desktop).**
- No `unwrap()` and no `dbg!` (clippy denies both). Return errors with `anyhow` or handle them.
- One crate root per crate named after it (`src/repobox_core.rs`), no `mod.rs`, tests inline next to the code.
- `repobox_core` stays free of UI code.

**Changelog.** If your PR changes what the Mac app does, add a line under `## [Unreleased]` in [`apps/desktop/CHANGELOG.md`](apps/desktop/CHANGELOG.md), under Added, Changed, Fixed or Removed. Refactors and docs don't need one.

**No fake data in the app.** Repobox only shows what is really on the user's Mac. Made-up projects belong in `packaging/demo-home.py` and the website's demo, nowhere else.

**Privacy.** Repobox reads local files. Any new network call needs a clear reason in the PR, and the privacy list on the website must be updated to match. Today the only one is DiceBear, for project avatars.

## Releases (maintainer)

Desktop releases are tagged `desktop-vX.Y.Z` ([SemVer](https://semver.org): a feature bumps the minor number, a fix the patch number). [`apps/desktop/CHANGELOG.md`](apps/desktop/CHANGELOG.md) records every release, and the app shows its version in Settings → About.

1. Open a PR titled `chore(desktop): release X.Y.Z` that:
   - bumps `version` in `apps/desktop/crates/repobox/Cargo.toml`, then runs `cargo check` so `Cargo.lock` follows;
   - renames `## [Unreleased]` in the changelog to `## [X.Y.Z] - YYYY-MM-DD`, adds an empty `## [Unreleased]` above it, and updates the two links at the bottom.

   CI fails if the version has no changelog section. Merge it.
2. Tag `main` and push the tag:
   ```sh
   git checkout main && git pull
   git tag desktop-vX.Y.Z && git push origin desktop-vX.Y.Z
   ```
3. The Release workflow checks that the tag matches the version and that the changelog has a section for it. It builds `Repobox.app`, checks the bundle's version and signature, and attaches a zip to a **draft** release. The draft's notes are the install steps (`apps/desktop/packaging/release-notes.md`) followed by that changelog section. Read it, then publish.

The website has no versions. Every merge to `main` deploys it.

## Reporting problems

- Bugs and ideas: open an issue.
- Security problems: report privately, see [SECURITY.md](SECURITY.md).

By contributing you agree that your work is released under the [MIT License](LICENSE) and that you'll follow the [Code of Conduct](CODE_OF_CONDUCT.md).
