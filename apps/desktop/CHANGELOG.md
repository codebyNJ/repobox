# Changelog

Every release of the Mac app, newest first. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org): a new feature bumps the minor number, a fix bumps the patch number. Until 1.0, anything may change between minor versions.

Add a line under **Unreleased** in the same PR as the change. The release PR turns Unreleased into the new version; the Release workflow refuses a tag whose version has no section here, and its text becomes the release notes.

## [Unreleased]

## [0.1.0] - 2026-12-19

The first release.

### Added

- Finds the projects in your code folders (any folder with `.git` or a known project file) and shows each one's stack, branch and uncommitted changes.
- Reads your Claude Code, Codex and OpenCode chats and files each one under the project it ran in. A chat that changed in the last two minutes shows as live.
- Resumes any chat in Terminal, iTerm, Ghostty or Warp, in the folder it started in.
- Opens a project in Cursor, VS Code or Zed.
- ⌘K jumps to any project or chat, ⌘F searches projects, and ⌘R rescans.
- Home, project, chats and settings screens, in light or dark, over a Monet, Seurat or Inness painting.
- Rescans by itself when your code folders or chat histories change.
- Project avatars from DiceBear. This is the only network request; it sends project names, nothing else.

[Unreleased]: https://github.com/codebyNJ/repobox/compare/desktop-v0.1.0...HEAD
[0.1.0]: https://github.com/codebyNJ/repobox/releases/tag/desktop-v0.1.0
