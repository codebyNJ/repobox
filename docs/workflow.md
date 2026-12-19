# Workflow

The rules contributors follow are in [CONTRIBUTING.md](../CONTRIBUTING.md). This page covers how they're enforced, and the maintainer-only parts.

## Branch rules (GitHub ruleset "main")

| Rule | Setting |
| --- | --- |
| Pull request required | Yes, for everyone; there is no bypass list. 0 approvals are required, so the owner can merge their own PRs |
| Merge methods | Squash only. The commit title is the PR title; the body is the branch's commit messages |
| Required check | `ci` |
| History | Linear; no force pushes; `main` can't be deleted |
| After merge | The head branch is deleted automatically |

Outside contributors can't merge anyway (no write access); the owner reviews and squash-merges. GitHub's default approval gate for first-time contributors' workflow runs stays on.

Private vulnerability reporting is on (repo Security tab).

## CI (`.github/workflows/ci.yml`)

```
changes  ──┬── desktop (macOS 15)   if apps/desktop/ or ci.yml changed
           ├── web (Ubuntu)         if apps/web/ or ci.yml changed
pr-title ──┤                        PRs only
commits  ──┤                        PRs only
           └── ci                   always; fails if anything that ran failed or was cancelled
```

- **changes:** a plain `git diff` against the PR base, or the previous push. No third-party action. A new branch checks everything.
- **desktop:**
  - Checks: `cargo fmt --check`, `clippy --workspace --all-targets -D warnings`, `cargo test -p repobox_core` (the one crate with tests; no second GPUI build).
  - Settings: `CARGO_INCREMENTAL=0`, no debug info.
  - The Rust cache is written only on `main`; PRs restore it. That's about 45 s warm and 5–6 min cold.
- **web:** `pnpm install --frozen-lockfile`, `biome ci`, `next build` (which type-checks). About 40 s.
- **commits:** runs `.githooks/commit-msg` over every commit in the PR and fails if it would remove a line, so no agent's attribution reaches `main` even from a clone without the hook. Commits on `main` from before this check still carry Claude's trailer; history isn't rewritten.
- **Every job:** a timeout; checkout without persisted credentials; `contents: read`.
- **Superseded runs** on the same branch are cancelled.
- **No Dependabot.** Dependencies are updated by hand.

The Rust version is pinned in `apps/desktop/rust-toolchain.toml` (1.98); rustup picks it up in CI too. Bump it by hand, in a PR.

## Git hooks (`.githooks/`)

Enable once per clone: `git config core.hooksPath .githooks`.

- **pre-commit:** staged files only. `cargo fmt --check` if Rust changed, and `biome check` on the staged web files if `node_modules` exists. Clippy, tests and builds stay in CI, so commits stay fast.
- **commit-msg:** drops AI agents' attribution: `Co-authored-by:` trailers naming an agent (Claude, Codex, Copilot, Cursor, Gemini, OpenCode, Aider, Devin), agent trailers like `Claude-Session:`, and "Generated with …" lines. The subject line is never touched. A new agent goes in the `agents` list at the top of the file; CI picks it up from there.
- **Claude Code** also reads `.claude/settings.json`, where `attribution.commit` is empty, so it doesn't write the trailer in the first place.

## Releases (desktop only)

One version number, in `apps/desktop/crates/repobox/Cargo.toml`. The tag (`desktop-vX.Y.Z`), the bundle's `Info.plist`, the zip's name, Settings → About and the changelog heading all follow it. The other two crates' versions don't matter; they aren't published.

1. In a PR titled `chore(desktop): release X.Y.Z`: bump the version (and `Cargo.lock`, via `cargo check`), and turn `## [Unreleased]` in `apps/desktop/CHANGELOG.md` into `## [X.Y.Z] - date`. The desktop CI job fails while the version has no changelog section. Merge it.
2. Tag the release and push the tag: `git tag desktop-vX.Y.Z && git push origin desktop-vX.Y.Z`.
3. `release.yml`:
   - Fails unless the tag matches the version and the changelog section for it exists and isn't empty.
   - Runs `packaging/bundle.sh`. The build is Apple silicon only; Intel Macs build from source.
   - Checks that `Info.plist` carries the version and that `codesign --verify --strict` passes.
   - Zips `Repobox.app` with `ditto` and creates a **draft** release. Its notes are the install steps from `packaging/release-notes.md` (keep them in step with the README), then the changelog section.
4. Read the draft and publish it. The website's Download button points at `releases/latest`.

No release exists yet, so the site's Download button currently 404s.

`bundle.sh`:
- Builds release with thin LTO.
- Rebuilds `AppIcon.icns` from the mascot only when the mascot or `icon.swift` changed.
- Writes the version into `Info.plist` (bundle id `app.repobox.Repobox`, minimum macOS 13).
- Ad-hoc signs the bundle.

## Website deploys

- Vercel builds `apps/web` on every push to a PR branch (preview) and to `main` (production). It skips when `apps/web` didn't change.
- The production URL is temporary: https://repobox-nine.vercel.app. The custom domain comes later; then update `url` in `apps/web/lib/site.ts`.
- A manual deploy is rarely needed: `cd apps/web && npx vercel deploy --prod`. The Vercel link lives in `apps/web/.vercel` (git-ignored).

## Still open

- **Signing:**
  - Developer ID signing and notarization ($99/year Apple Developer Program). Unsigned builds show the "unidentified developer" warning.
  - Then add signing to `release.yml` and a `.dmg`.
- **Pricing:** undecided; the page says nothing about price, and `license.rs` was removed until there's a plan.
- **Domain:** then canonical and social URLs.
- **The first release**, so the Download button works.
- **Code of Conduct contact:** the report address in `CODE_OF_CONDUCT.md` is still a placeholder.
- **App:**
  - Onboarding.
  - Tests for the Codex and OpenCode readers.
  - Codex titles are the first prompt, not a real title.
