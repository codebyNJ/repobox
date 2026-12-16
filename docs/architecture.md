# Architecture (Mac app)

Repobox is a Rust app on GPUI, through `gpui-kit = "=0.10.0"` (Longbridge's packaging, no default features). It lives in `apps/desktop`, a Cargo workspace of three crates.

## Crates

```
repobox (binary "Repobox")   window, menus, shortcuts, screens
  ├── repobox_ui             design system: theme, fonts, springs, components; embeds assets/
  └── repobox_core           no UI: scan, agent readers, matching, cache, watcher, launch, settings
```

`repobox_ui` and `repobox_core` don't depend on each other. Only the binary sees both.

House style:
- Each crate's root is `src/<crate>.rs`. There are no `mod.rs` files.
- Tests sit inline next to the code they test.
- Clippy denies `unwrap()` and `dbg!`.
- Versions live only in the workspace `Cargo.toml`.

### repobox_core

| Module | Does |
| --- | --- |
| `repobox_core.rs` | `scan_all()`: scan, then read the agents, then match. Returns a `Snapshot` |
| `model.rs` | `Agent` (Claude, OpenCode, Codex), `Session`, `Project`, `Snapshot`. A session is **live** if it changed in the last 2 minutes (`LIVE_MS`) |
| `scan.rs` | Walks each code folder with `std::fs`, down to `depth` (default 4). It stops descending at the first project. A project is a folder with `.git` or a known marker file. It skips dot-folders, `node_modules`, `target`, `dist`, `build`, `vendor`, `Library` and `Applications` |
| `stack.rs` | Marker files map to Simple Icons slugs (`Cargo.toml` → rust and so on). JS projects are refined by their config files (tsconfig, next, vite, svelte, astro, tailwind); TypeScript replaces JavaScript. `*.xcodeproj` adds swift |
| `git.rs` | The branch comes from reading `.git/HEAD`. The uncommitted count is `git --no-optional-locks status --porcelain`. `history()` gives a 42-day commit grid from two `git log` calls |
| `sources/` | One reader per agent; see [agents.md](agents.md) |
| `matcher.rs` | Files each session under the scanned project whose path is the longest prefix of the session's working folder. A folder outside every root becomes its own project only if it looks like one (and isn't under `/Library/` or a dot-folder). Otherwise the session is **loose**. Projects sort by their newest activity: a session, `.git/logs/HEAD`, or the folder's mtime |
| `index.rs` | The cache: `cache.json`, written atomically through a `.json.tmp` file |
| `watch.rs` | FSEvents through `notify`. Watches the code folders and the three agent stores, ignoring `.git/`, `node_modules/` and `target/` |
| `launch.rs` | Opens editors and terminals, and resumes sessions (below) |
| `settings.rs` | `settings.json` with `#[serde(default)]`. Renames an old `Codedeck` support folder on first run |
| `avatar.rs` | Downloads DiceBear avatars, one per project |

### repobox (the binary)

- `main.rs` opens one window: 1180×760, minimum 880×560, transparent titlebar. Closing it quits the app.
- `shell.rs` holds the `Shell` view: the sidebar plus the current `Screen`, one of:
  - `Home(Option<root>)`
  - `Project`
  - `Sessions(Scope)`, where Scope is All, Running, Loose or one agent
  - `Settings`
- `screens/` holds `home`, `project`, `sessions`, `settings` and `palette` (⌘K, case-insensitive substring search, 4 projects and 8 sessions).
- `actions.rs` holds the shortcuts and menus:

| Shortcut | Does |
| --- | --- |
| ⌘K | Jump-to palette |
| ⌘F | Search projects |
| ⌘1 | Home |
| ⌘, | Settings |
| ⌘R | Rescan |
| ⇧⌘L | Light/dark |
| ⌘Q | Quit |

- `app_state.rs` loads the cached snapshot, starts the watcher, rescans, saves the cache and fetches avatars.

## Data flow

```
launch → load cache.json → show it straight away
       → start the watcher (code folders + agent stores)
watcher event → set a "dirty" flag
every 3 s     → if dirty and the last scan was ≥ 10 s ago: rescan on a background thread
rescan        → scan folders → read agents → match → save cache.json → fetch missing avatars → redraw
settings      → saved at once; rescans only if folders or agents changed
```

The UI thread never touches the disk for a scan. A missing or unreadable agent store is logged and skipped, never fatal.

## Resume

`launch.rs` writes `$TMPDIR/repobox-resume-<id>.command`, a `#!/bin/zsh -l` script that runs `cd '<cwd>' && exec <command>`. It makes the script executable, then runs `open -a <terminal>` on it.

| Agent | Command |
| --- | --- |
| Claude Code | `claude --resume <id>` |
| Codex | `codex resume <id>` |
| OpenCode | `opencode --session <id>` |

Terminals: Terminal, iTerm, Ghostty, Warp. Ghostty and Warp may not run `.command` files; there's a `ponytail:` note in the code.

Editors open with `open -a`: Cursor, Visual Studio Code, Zed. An editor counts as installed if `/Applications/<name>.app` exists.

## Files on disk

All of these live under `~/Library/Application Support/Repobox/`:

| File | What |
| --- | --- |
| `settings.json` | Folders, depth, agents, editor, terminal, theme, layout, painting, onboarded |
| `cache.json` | The last snapshot, so launch is instant |
| `avatars/<name>.svg` | DiceBear avatars, downloaded through a `.part` file |

Plus the temporary `$TMPDIR/repobox-resume-*.command` scripts. Logs go to stderr (`env_logger`).

Settings defaults:
- Code folders: whichever of `~/codes`, `~/code`, `~/Developer`, `~/Projects`, `~/src` and `~/dev` exist.
- Depth 4, all three agents.
- Editor Cursor, terminal Terminal, theme Light, layout Cards, painting Auto.

## Network

There's one network call: `curl -sf --max-time 8 https://api.dicebear.com/10.x/bottts-neutral/svg?seed=<project name>&radius=22`. **Project names leave the Mac.** The website and the in-app privacy note both say so; keep them true.

## Not built yet

- Onboarding.
- `Theme::System` (only Light/Dark are applied).
- The `onboarded` flag isn't read.
- Licensing.
- Developer ID signing and notarization.
- Tests for the Codex and OpenCode readers.
