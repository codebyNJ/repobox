# Repobox

[![CI](https://github.com/codebyNJ/repobox/actions/workflows/ci.yml/badge.svg)](https://github.com/codebyNJ/repobox/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-black.svg)](LICENSE)

A Mac app that finds every Claude Code, Codex and OpenCode chat on your computer, sorts them by project, and reopens any of them in one keystroke.

| Folder | What's in it |
| --- | --- |
| [`apps/desktop`](apps/desktop) | The Mac app, in Rust on GPUI |
| [`apps/web`](apps/web) | The website |
| [`docs`](docs) | How it works inside |

## Run it

```sh
cd apps/desktop
cargo run -p repobox
```

macOS 13 or later. Setup, rules and releases are in [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE). Fonts, icons, paintings and some adapted code keep their own licenses, listed in [`apps/desktop/assets/CREDITS.md`](apps/desktop/assets/CREDITS.md).
