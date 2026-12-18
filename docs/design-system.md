# Design system (`repobox_ui`)

The rules: a white app first, dark mode second. Flat with hairlines and no drop shadows. Springs, not easing curves. One accent of brand red.

The original HTML prototypes are private (`design/`, not in the repo). This page is the reference now.

## Colour tokens

`theme.rs` holds a `Theme` struct stored as a GPUI global. Read it with `cx.theme()`.

| Token | Light | Dark | Used for |
| --- | --- | --- | --- |
| `bg`, `card`, `side` | `#ffffff` | `#000000` | Window, cards, sidebar |
| `soft` | `#f5f5f3` | `#202024` | Pills, hovers |
| `soft_2` | `#ededea` | `#2a2a2f` | Pressed states |
| `hi` | `#ececea` | `#232327` | Selected row |
| `segbg` | `#0e0e0f` at 5.5% | `#ffffff` at 6% | Segmented control track |
| `ink` | `#111112` | `#f2f2f3` | Text |
| `ink_2` | `#4f4f55` | `#b5b5bb` | Secondary text |
| `ink_3` | `#8a8a90` | `#7f7f87` | Labels, timestamps |
| `ink_4` | `#c4c4c7` | `#4b4b52` | Hover outlines |
| `line` | `#ebebe8` | `#24242a` | Hairlines |
| `line_2` | `#dfdfdb` | `#313138` | Card and control borders |
| `live` | `#2ea56a` | `#2ea56a` | Running dot, default-editor dot |
| `live_bg` / `live_fg` | `#e7f5ed` / `#1f744a` | `#15301f` / `#6ad59a` | Running badge |
| `amber` / `warn_bg` | `#9a5c17` / `#fbf0e1` | `#e3a55c` / `#33261a` | "N uncommitted" pill |
| `red` | `#e45e4d` | `#e45e4d` | The mascot's red, the brand accent |

The website's app twin uses the same values (`apps/web/components/twin/AppTwin.module.css`).

## Motion

`motion.rs`. Everything springs; nothing eases linearly.

| Spring | Stiffness / damping | Feel | Used for |
| --- | --- | --- | --- |
| `jelly()` | 420 / 9 | Overshoots and wobbles | Gel button press and release |
| `lead()` | 520 / 30 | Fast, barely overshoots | Squish knob's leading edge |
| `trail()` | 190 / 19 | Slower | Squish knob's trailing edge, so it stretches mid-flight |
| `soft()` | 300 / 16 | Gentle | Toggles, hovers, small lifts |

GPUI has no scale transform on `div`. The gel "jelly" is an inset fill layer whose insets spring, and the squish knob is two edges on different springs.

## Type

`typography.rs` loads every font in `assets/fonts/` at startup.

| Constant | Font | Use |
| --- | --- | --- |
| `SANS` | Instrument Sans 400/500/600 | Everything |
| `SERIF` | Instrument Serif, italic | Accent words only: the greeting, empty states, card notes |
| `MONO` | Geist Mono 400/500 | Paths, ids, counts, shortcut keys |

The wordmark in the sidebar is `assets/brand/wordmark.svg`: "repobox" set in Boska Medium Italic and converted to outlines. Boska itself isn't shipped, because it's Fontshare's (ITF) font and not open source. The website loads Boska from Fontshare's CDN for its headlines.

## Components

| Component | What it is |
| --- | --- |
| `GelButton` | Swells on hover, squashes on press, jellies on release |
| `Segmented` | Segmented control with the squish knob |
| `Toggle` | On/off switch on the `soft` spring |
| `Pill`, `Badge` | Small labels; pills cut the card outline with a page-coloured ring |
| `Card` | White card with a `line_2` border |
| `EditorButton` | Round "Open with" button with the green default dot |
| `Avatar` | DiceBear image, or a fallback bot drawn in code with a colour from a hash; `Avatar::mascot()` is the red bot |
| `StackIcon` | Simple Icons mark in its brand colour (black marks follow the ink) |
| `TextInput` | Single-line input adapted from GPUI's example (Apache-2.0): IME, selection, clipboard |

## Assets

`assets/` is embedded in the binary with `rust-embed`:
- `fonts/`
- `brand/`
- `icons/{agent,ide,stack,ui}/`
- `art/`: public-domain paintings for the Home banner, picked by time of day or the Settings choice

Licenses are listed in `assets/CREDITS.md`.
