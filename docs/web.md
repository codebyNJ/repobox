# Website (`apps/web`)

- **Stack:** Next.js 16 (App Router, TypeScript), pnpm, Biome.
- **Output:** a single static page, prerendered at build.

> **Note:** Next 16 differs from older versions. Its own docs ship in `node_modules/next/dist/docs/`; read those, not memory (`AGENTS.md` says the same).

## Layout

```
app/
  layout.tsx              fonts, metadata (from lib/site.ts), the Fontshare link
  page.tsx                JSON-LD, then the sections in order; nothing else
  globals.css             design tokens and base styles only
  icon.svg                favicon (the mascot)
  opengraph-image.jpg     1200×630 social card (static; see below)
components/
  ui/                     reusable pieces, each with its own .module.css
    Button.tsx            pill links (primary, secondary); DownloadButton, GitHubButton
    Icon.tsx              Icon (masks from public/app) and AgentMark
    AgentList.tsx         "Works with" chips, AgentName, withAgentMarks()
    Section.tsx           Container, SectionHeading (kicker + two-line headline)
    Painting.tsx          the living WebGL painting and its museum Credit
    Reveal.tsx            sets data-visible when it scrolls into view (CSS plays the rest)
    Kbd.tsx               Kbd and withKeys() for shortcuts in copy
  sections/               one component per page section, each with its own .module.css
    Nav (sticky), Hero, HowItWorks (+ StepFigures: the app pieces over each painting), Privacy,
    OpenSource, Faq, Footer
  twin/                   the working app twin (client components)
    TwinStage.tsx         scales the 1180×740 window to its parent's width; the hint bubble
    AppTwin.tsx           state, the intro timeline, keyboard shortcuts
    model.ts              view and settings types, defaults, the paintings and editors
    Sidebar / Palette / Terminal / Box3D   the window's pieces
    parts.tsx             shared bits: Segmented, Pill, GitPills, EditorButton, SessionList…
    screens/              Home, Sessions, Project, Settings
    search.ts             the palette's matching (same rules as the app's palette.rs)
lib/
  site.ts                 name, address, title, description, GitHub links
  content.ts              every word on the page, as typed data (FAQ also feeds the JSON-LD)
  agents.ts               the three agents: name, history folder, resume command, mark colour
  demo.ts                 the made-up projects and sessions (same as packaging/demo-home.py)
  time.ts                 "3h" / "Yesterday" / plurals
  motion.ts               shared motion state read by the shaders every frame
public/                   app/ (UI icons), av/ (project avatars), img/ (paintings, agent marks, mascot)
```

## Conventions

- **Styles:** CSS Modules next to each component. Tokens (`--ink`, `--paper`, `--display`, `--gutter`, …) live in `globals.css`; the twin's light and dark tokens live on its window (`AppTwin.module.css`), so dark mode swaps variables only. A parent never overrides a child's own properties through `className`; pass a prop (`size`, `align`) instead, so the CSS order doesn't matter.
- **Copy:** components hold no sentences. Change words in `lib/content.ts`; change facts (links, address) in `lib/site.ts`.
- **Agents:** add or change one in `lib/agents.ts`; the chips, marks, ledger, twin and resume commands follow.
- **Names:** plain words (`session.title`, `AgentMark`), no abbreviations.

## Where to change things

- **Copy, FAQ, privacy ledger:** `lib/content.ts`. The visible FAQ and the JSON-LD both read from it.
- **Site address and links:** `lib/site.ts`. The address is the temporary Vercel URL until there's a domain, and it feeds the canonical link and the absolute social-image URL.
- **The demo's projects and chats:** `lib/demo.ts`. Times are "minutes ago", so nothing reads the clock while prerendering. The twin reads the clock once after mount, for the greeting and day groups.
- **Pricing:** there is none on the page until it's decided.

## How the moving parts work

**Living paintings.**
- One small WebGL program per canvas.
- Below the `grass` line the image sways, parts around the cursor, and takes the "gust".
- Above the `sky` line it drifts.
- The gust is `max(intro wind, scroll speed)` from `lib/motion.ts`.
- It renders at 0.8× CSS pixels, pauses off screen, and frees its WebGL context on unmount.
- Without WebGL it falls back to a still image.

**The intro.** The headline rises in with CSS. Then a ~12 second GSAP timeline in `AppTwin.tsx`:
1. The palette types "redirect" while the box opens.
2. The window paints in around the palette.
3. The first hit resumes, and the terminal types the real resume command.

Clicking the window or pressing ⌘K ends it. People who set "reduce motion" get the still app.

**Scroll.** Native scroll. Smooth-scroll libraries were tried and felt sticky. GSAP ScrollTrigger handles three things:
- It scrubs the hero painting's drift inside its rounded frame.
- It feeds scroll speed to the grass.
- It drives the cursor lean, through `quickTo`.

## Fonts

| Font | Use | Source |
| --- | --- | --- |
| Boska | Headlines | Fontshare's CDN (`layout.tsx`); never stored in git (Fontshare license) |
| Instrument Sans | Body text | `next/font/google`, self-hosted at build |
| Geist Mono | Paths, ids, counts | `next/font/google`, self-hosted at build |
| Instrument Serif | The twin's own italic accents, matching the app | `next/font/google`, self-hosted at build |

## Social card

`app/opengraph-image.jpg` is a static image made from the hero painting, the headline in Boska and the three agent pills. It's static because fetching Boska at build time would make Next treat the image as live data. To remake it, render a 1200×630 HTML card with the same fonts, screenshot it, and save it as a JPEG (quality ~86). Its alt text is `opengraph-image.alt.txt`.

## Checks and deploy

- **Locally:** `pnpm dev`, `pnpm exec biome check --write .` and `pnpm build`. The build also type-checks; `LayoutProps` is generated by Next.
- **CI** (`web` job): `biome ci` and `next build`, only when `apps/web` changes.
- **Vercel:**
  - Project `repobox`, connected to the GitHub repo.
  - Root directory `apps/web`, Node 22, Next.js preset.
  - `main` deploys production; every PR gets a preview, linked from the PR's checks.
  - The Ignore Build Step is `git diff --quiet HEAD^ HEAD -- .`, which skips builds when `apps/web` didn't change.
