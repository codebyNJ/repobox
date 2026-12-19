# Repobox

[![CI](https://github.com/codebyNJ/repobox/actions/workflows/ci.yml/badge.svg)](https://github.com/codebyNJ/repobox/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-black.svg)](LICENSE)

A Mac app that finds every Claude Code, Codex and OpenCode chat on your computer, sorts them by project, and reopens any of them in one keystroke.

| Folder | What's in it |
| --- | --- |
| [`apps/desktop`](apps/desktop) | The Mac app, in Rust on GPUI |
| [`apps/web`](apps/web) | The website |
| [`docs`](docs) | How it works inside |

## Install

1. Download the zip from [Releases](https://github.com/codebyNJ/repobox/releases/latest), unzip it, and drag Repobox into Applications. It needs a Mac with Apple silicon and macOS 13 or later.
2. Repobox isn't signed with an Apple Developer ID yet, so macOS stops it the first time:
   - **macOS 15 or later:** open Repobox and click **Done**. Then go to **System Settings → Privacy & Security** and click **Open Anyway** next to "Repobox was blocked".
   - **macOS 13 or 14:** Control-click Repobox in Applications, choose **Open**, then **Open** again.

   Or run `xattr -dr com.apple.quarantine /Applications/Repobox.app` in Terminal.

## Run it

```sh
cd apps/desktop
cargo run -p repobox
```

Builds on any Mac with macOS 13 or later. Setup, rules and releases are in [CONTRIBUTING.md](CONTRIBUTING.md); what changed in each version is in [CHANGELOG.md](apps/desktop/CHANGELOG.md).

## License

[MIT](LICENSE). Fonts, icons, paintings and some adapted code keep their own licenses, listed in [`apps/desktop/assets/CREDITS.md`](apps/desktop/assets/CREDITS.md).
