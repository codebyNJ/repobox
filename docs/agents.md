# Agents: what Repobox reads

None of these formats is documented by the tools themselves, so every reader is defensive:
- A line or row it can't parse is skipped and counted, never fatal.
- A missing store is logged and ignored.

All reads are read-only.

Every reader produces the same `Session`:

| Field | Meaning |
| --- | --- |
| `agent` | Claude, OpenCode or Codex |
| `id` | What the agent's own resume command takes |
| `cwd` | The folder the chat ran in; this decides its project |
| `title` | Shown on cards and in the palette |
| `updated_ms` | Last activity; within 2 minutes counts as live |
| `prompts` | How many things the user typed (not tool results) |
| `last_prompt` | The last thing typed, one line |

Titles that fall back to a prompt use its first non-empty line, cut to 80 characters with `…` (`sources::short_title`).

## Claude Code

`sources/claude.rs`

- **Where:** `~/.claude/projects/<encoded cwd>/<session id>.jsonl`. The file name is the session id.
- **cwd:** the first line that has a `cwd` field.
- **Title:** the `aiTitle` from a line with `"type":"ai-title"`; otherwise the first prompt.
- **Prompts:** `"type":"user"` lines that aren't `isMeta`. Text starting with `<`, `[Request interrupted`, or "This session is being continued" is skipped. These are tool output and system notes, not typing.
- **updated:** the last `timestamp` on a user or assistant line.
- **Speed:** results are cached in memory, keyed by file modified time, so rescans only reparse changed files.
- **Resume:** `claude --resume <id>`
- **Tests:** timestamps and skipped prompts.

## Codex

`sources/codex.rs`. The code says it is **not verified against a real install**.

- **Where:** `~/.codex/sessions/**/*.jsonl`, searched recursively (dated folders).
- **cwd and id:** from the first line, or from its `payload`.
- **Prompts:** lines with `"type":"message"` and `"role":"user"`, text from `content[0].text`.
- **Title:** the first prompt, so Codex titles are the start of what you first typed. This is a known weak spot; Codex has no saved title we read yet.
- **updated:** the file's modified time.
- **Resume:** `codex resume <id>`
- **Tests:** none yet.

## OpenCode

`sources/opencode.rs`

- **Where:** `~/.local/share/opencode/opencode.db`, a SQLite file opened read-only.
- **Sessions:** the `session` table (`id, directory, title, time_updated`), where `parent_id IS NULL` (no sub-agents) and `time_archived IS NULL`.
- **Prompts:** messages with `json_extract(data,'$.role') = 'user'` are counted. The last user text `part` is the last prompt.
- **Resume:** `opencode --session <id>`
- **Tests:** none yet.

## When an agent changes its format

The readers skip what they can't parse. A format change shows up as chats missing from Repobox, not as a crash. To check one:
1. Run `RUST_LOG=info cargo run -p repobox` and watch for the reader's log lines and skipped counts.
2. Open a real session file next to the reader and compare field names.
3. Fix the reader and add an inline test with a minimal line copied from the new format. Strip anything personal.

## Adding a fourth agent

1. **`repobox_core/src/model.rs`**: add a variant to `Agent` and its `label()`.
2. **`repobox_core/src/sources/<agent>.rs`**: add `pub fn read(home: &Path) -> anyhow::Result<Read>` that returns `Session`s. Be defensive and count what you skip.
3. **`repobox_core/src/sources.rs`**: add the `mod` and the match arm in `read_all`.
4. **`repobox_core/src/settings.rs`**: add its store to `watch_paths()`, and to the default `agents` if it should be on by default.
5. **`repobox_core/src/launch.rs`**: add its resume command to `resume_command`.
6. **`repobox/src/screens.rs`**: add it to `AGENTS` and `agent_icon`. Put its mark in `assets/icons/agent/` and credit it in `assets/CREDITS.md`.
7. **`repobox/src/screens/settings.rs`**: add its folder to the Agents section.
8. **Website:** add it to `apps/web/lib/agents.ts` and to the privacy ledger in `apps/web/lib/content.ts`, so the privacy list stays true.
