# Decisions

Newest first. Each entry says what was chosen, why, and what it rules out.

**2026-12-19: Release notes come from a changelog.** `apps/desktop/CHANGELOG.md` (Keep a Changelog, SemVer) is the record of each release. CI and the Release workflow refuse a version without a section, and the section becomes the draft's notes. This replaces GitHub's generated notes, which listed every PR, website ones included.

**2026-12-19: No AI agent's attribution in commits.** A `commit-msg` hook strips it, and a CI job fails PRs whose commits still carry it. Earlier commits on `main` keep theirs; history isn't rewritten.

**2026-12-19: Downloads are Apple silicon only for now.** The release runner is arm64 and a universal binary doubles the release build. The site says so, and Intel Macs build from source (the code compiles for `x86_64-apple-darwin`). Switch to a `lipo` universal build if Intel users ask.

**2026-12-18: The website shows no price.** Pricing is undecided, so the pricing section, the FAQ answer and the JSON-LD offer are gone. The hero says "Open source · macOS 13+" instead.

**2026-12-18: Website code in CSS Modules and typed content.** Each component owns its styles; tokens live in `globals.css`; every word lives in `lib/content.ts` and every agent fact in `lib/agents.ts`. No Tailwind: the page is mostly bespoke art direction, where utility classes would only move the CSS into the markup.

**2026-12-16: Launch free for now.** Charging needs a signed app, a payment provider, licence keys and a trial. Agent formats can also change under us, and paying users expect same-day fixes. `license.rs` was removed rather than kept unused.

**2026-12-16: Fonts split between the site and the app.** Boska is Fontshare's (ITF) font, and its files can't sit in an open repo. So the site loads it from Fontshare's CDN, and the app's wordmark is an outline SVG of it. The app's live italic text uses Instrument Serif (OFL).

**2026-12-16: CI is lean.**
- Path-filtered jobs behind one required `ci` check.
- Plain `git diff` instead of a paths action.
- Only `repobox_core` runs tests, avoiding a second GPUI build.
- No Dependabot; it opened PRs that each ran the full Mac build.

**2026-12-16: Every change goes through a PR.** That includes the owner's. Squash merges only, so `main` reads as one line of PR titles.

**2026-12-16: MIT license.** It's the simplest, and the most familiar for developer tools. GPUI-derived code (`text_input.rs`) keeps its Apache-2.0 notice.

**2026-12-16: The website moved to Next.js.** It was one hand-written HTML file with copy duplicated between the FAQ and the JSON-LD, plus innerHTML string templates. It's now components with one content source. Same look, and phones work.

**2026-12-16: Repo layout `apps/desktop` + `apps/web`.** The design prototypes (`design/`) stay private: untracked, and still in git history before 78d3e48.

**2026-12-15: Native scroll, no smooth-scroll library.** Lenis and a pinned hero felt sticky. Native momentum plus a scrubbed parallax feels like the Mac.

**2026-12-01: The website uses living public-domain paintings.** WebGL makes the grass breathe. Earlier pixel-meadow and spec-sheet concepts were rejected; they're kept at the `landing-concepts` tag.

**2026-11-28: Renamed Codedeck → Repobox.** The app migrates the old `Codedeck` support folder on first run.

**2026-11-21: GPUI over Tauri.**
- Native performance and a single Rust codebase.
- Springs drawn by hand, because GPUI has no scale transform on `div`.
- `gpui-kit =0.10.0` pins the GPUI version.

**2026-11-21: No fake data in the app.** Made-up projects live only in `packaging/demo-home.py` and the website's demo.

**2026-11: Read, never write.** Repobox only reads agent histories and git state. The only network call is DiceBear avatars (project names leave the Mac), and the website says so.
