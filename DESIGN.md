# DESIGN.md: Local CLI Sessions

## Identity & Purpose
- **Product:** Local CLI Sessions, a local web workspace for inspecting, searching, renaming, and pruning transcripts from 9 AI coding CLI agents (Claude, Codex, Gemini, Opencode, Cursor, Grok, Muse, Antigravity, OpenBot).
- **Direction:** Warm Amber Developer Studio. Retains the original low-blue-light warm obsidian + amber identity for long reading sessions, paired with a warm parchment light companion mode.
- **Dial:** `ENERGY 2 / RHYTHM 2 / MOTION 2`
  - **ENERGY 2 (Balanced):** Crisp typography, warm obsidian/parchment surfaces, one deliberate amber accent reserved for active navigation, primary actions, and focus rings.
  - **RHYTHM 2 (Consistent with breaks):** Structured left tool rail + slim 56px top bar across every screen; distinct content compositions per task (sortable table/tree for Projects, grouped cards for Sessions, reading canvas for Transcripts, disk/token share breakdown for Stats).
  - **MOTION 2 (Purposeful transitions):** Fast 160ms cubic-bezier state transitions on hover, sidebar collapse, mobile drawer, and dialog open/close. Zero endless loops; all motion disabled under `prefers-reduced-motion: reduce`.

## Color Palette (WCAG AA Verified)
Neutral warm ramp + 1 primary amber accent + restrained semantic tokens (agent, tool, danger). Every text pairing meets >= 4.5:1; interactive control borders and focus rings meet >= 3.0:1.

| Token | Dark (`#14110D`) | Light (`#F7F3EB`) | Role |
| --- | --- | --- | --- |
| `--bg` | `#14110D` | `#F7F3EB` | Canvas background |
| `--bg-rail` | `#18140F` | `#EFE9DC` | Left tool sidebar |
| `--bg-surface` | `#1B1712` | `#FBF8F2` | Cards, sticky bars, tables |
| `--bg-subtle` | `#241E17` | `#E7DFCE` | Hover states, segmented controls |
| `--bg-code` | `#0F0C09` | `#F0EADF` | Code blocks and raw JSON |
| `--fg` | `#D5C7A8` | `#231C12` | Primary text |
| `--fg-muted` | `#B3A482` | `#5A4D3B` | Secondary text |
| `--fg-dim` | `#9A8B70` | `#635542` | Metadata, timestamps, placeholders (>= 5.3:1) |
| `--border` | `#332A1C` | `#DDD2BE` | Structural dividers |
| `--border-strong` | `#7A6B52` | `#87765C` | Interactive inputs, buttons, control edges (>= 3.4:1) |
| `--accent` | `#E0A23C` | `#8C5104` | Active links, focus outline, primary highlight |
| `--accent-solid` | `#E0A23C` | `#8C5104` | Primary button fill |
| `--accent-solid-hover` | `#F0B84A` | `#704003` | Primary button hover |
| `--accent-on-solid` | `#14110D` | `#FFFDF8` | Text on solid accent |
| `--agent` | `#A3C98A` | `#36612D` | Assistant role indicator |
| `--tool` | `#F0B84A` | `#824904` | Tool call indicator |
| `--danger` | `#F29B8E` | `#9F2E21` | Destructive actions and errors |

## Typography
- **UI & Prose (`--font-sans`):** `Plus Jakarta Sans` (weights 400, 500, 600, 700). Legible for long assistant replies, titles, and controls.
- **Technical Data (`--font-mono`):** `IBM Plex Mono` (weights 400, 500, 600). Reserved strictly for file paths, session UUIDs, git branches, model IDs, code blocks, and `tabular-nums` metrics.
- **Headings:** Sentence case, tight tracking (`-0.015em`), no forced uppercase, no decorative text glow.

## Geometry & Icons
- **Radii:** `--radius-sm: 6px` (buttons, badges, inputs), `--radius-md: 8px` (cards, filter bars, panels), `--radius-lg: 12px` (modals, drawers).
- **Icons:** Unified 1.75px stroke inline SVG icons in `src/components/Icons.tsx`. Zero raw emojis or inconsistent Unicode arrows as UI chrome.
- **Accessibility:** Keyboard-first navigation, visible 2px `--accent` `:focus-visible` outline in both themes, Escape-closable dialogs and drawers, >= 44px touch targets on mobile.
