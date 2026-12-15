# Repobox

[![App](https://github.com/codebyNJ/repobox/actions/workflows/app.yml/badge.svg)](https://github.com/codebyNJ/repobox/actions/workflows/app.yml)

A Mac app that finds every Claude Code, Codex and OpenCode chat on your computer, sorts them by project, and reopens any of them in one keystroke.

| Folder | What's in it |
| --- | --- |
| `app/` | The macOS app, in Rust on GPUI (via `gpui-kit`) |
| `site/` | The landing page: one static `index.html` and its assets |
| `design/` | HTML prototypes and the brand book (`29-prototype-v22.html` is the app reference) |
| `docs/` | Architecture notes (`gpui-architecture.md`) |

## App

```sh
cd app
cargo run -p repobox          # the app
cargo test -p repobox_core    # logic tests
./packaging/bundle.sh         # target/release/Repobox.app, with the mascot app icon
```

- `crates/repobox`: the app (window, menus, actions, screens)
- `crates/repobox_ui`: the design system (theme, springs, gel buttons, squish knob, cards)
- `crates/repobox_core`: plain Rust, no UI (scan, agent session readers, matching, cache, watcher, launch)
- `assets/`: fonts, icons and paintings embedded in the binary
- `packaging/`: Info.plist, the app icon and its generator, and `demo-home.py` for marketing captures with made-up projects

## Site

```sh
python3 -m http.server 8000 -d site   # http://localhost:8000
```

Deployed to Vercel from `site/`. No build step.

## Checks and releases

- Every push and pull request that touches `app/` runs `cargo fmt`, `clippy` and the tests on macOS.
- Push a tag like `v0.1.0` to build `Repobox.app` and attach it to a draft GitHub release. Builds are ad-hoc signed until Developer ID signing is set up.
- The landing page explorations (Concepts I–IV) are kept at the `landing-concepts` tag.
