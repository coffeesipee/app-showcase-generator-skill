# App Showcase Generator Skill

An AI agent skill for generating high-resolution, Dribbble-style visual showcase images (mockups, promo shots, and portfolio previews) for **Mobile Apps** and **Web Desktop** products—from either a live URL or raw screenshots.

It is **Browser-First (zero-install)** by default—using your AI agent's built-in browser tool for URL capture and HTML-to-PNG rendering—with optional Playwright scripts for deterministic `2x`/`3x` DPR CLI exports, plus a two-pass Image Vision workflow (brand analysis + automated Visual QA).

---

## Features

- **5-Stage Agent Workflow:** Ingest (URL or screenshots) → Vision Pass 1 (brand palette & hero selection) → Blueprint adaptation → High-res `2x` DPR rendering → Vision Pass 2 (4-point Visual QA loop, max 2 auto-repair iterations).
- **3 Self-Contained HTML Blueprints:** Pure HTML/CSS with zero external dependencies and CSS custom properties for quick theming:
  - `mobile-angled-grid` — Diagonal flat-lay smartphone grid with metallic bezels and toggleable Dynamic Island.
  - `web-floating-grid` — Frameless staggered floating web section cards with soft layered shadows.
  - `web-editorial-split` — Two-column editorial layout for brand-led, photography, or portfolio sites.
- **Browser-First (Zero-Install Default):** Works out of the box using your AI agent's built-in browser tool (no Playwright or Chromium installation required).
- **Optional Deterministic CLI Scripts:**
  - `scripts/capture.mjs` — Captures clean `2x` DPR viewport sections from a live URL while hiding scrollbars, common overlays, and repeating sticky headers.
  - `scripts/render.mjs` — Renders adapted HTML blueprints into crisp `2x`/`3x` PNGs with font/image decode waiting and broken-image detection.
- **Multi-Ratio Presets:** Built-in `4:3`, `16:9`, `1:1`, and `9:16` canvas presets via `data-ratio`.

---

## Repository Structure

```text
.
├── package.json
├── README.md
└── skills/
    └── app-showcase-generator/
        ├── SKILL.md                          # Agent instructions & 5-stage workflow
        ├── references/
        │   ├── design-grammar.md             # Aspect ratios, backdrop archetypes, shadows & edge cases
        │   └── visual-qa-rubric.md           # 4-point Vision QA checklist & defect fixes
        ├── scripts/
        │   ├── capture.mjs                   # Optional Playwright URL screenshot capturer
        │   └── render.mjs                    # Deterministic HTML-to-PNG renderer
        └── templates/
            ├── mobile-angled-grid.html       # Mobile angled flat-lay blueprint
            ├── web-floating-grid.html        # Desktop floating section grid blueprint
            └── web-editorial-split.html      # Desktop editorial split blueprint
```

---

## Setup & Installation

### 1. Install the Skill into Your AI Agent (Zero-Install Ready)

No dependencies are required if your AI agent has a built-in browser tool (such as Antigravity's browser subagent or a browser MCP).

#### Antigravity (Global — available across all workspaces)

Symlink the skill folder so updates in this repository stay in sync automatically:

```bash
mkdir -p ~/.gemini/config/skills
ln -sfn "$(pwd)/skills/app-showcase-generator" ~/.gemini/config/skills/app-showcase-generator
```

#### Project-Level (Antigravity / Codex / Claude Code)

Copy or symlink `skills/app-showcase-generator` into your project's `.agents/skills/` directory:

```bash
mkdir -p /path/to/your-project/.agents/skills
cp -r skills/app-showcase-generator /path/to/your-project/.agents/skills/
```

### 2. Optional: Install Playwright & Chromium (for `2x`/`3x` CLI Exports)

Only needed if you want deterministic headless `2x`/`3x` Retina exports via `scripts/capture.mjs` and `scripts/render.mjs`:

```bash
npm install
npx playwright install chromium
```

---

## Usage

### With an AI Agent

Once installed, invoke the skill with a live URL or by attaching raw app screenshots:

- **Desktop web from live URL:**
  ```text
  /app-showcase-generator https://example.com, platform desktop web
  ```
- **Mobile app from uploaded screenshots:**
  ```text
  /app-showcase-generator platform mobile (attach 3–6 screenshots)
  ```
- **Custom aspect ratio & backdrop:**
  ```text
  /app-showcase-generator https://example.com --ratio 16:9, use dark studio backdrop
  ```

### Running the Scripts Directly

#### Capture screenshots from a URL

```bash
node skills/app-showcase-generator/scripts/capture.mjs \
  --url "https://example.com" \
  --platform desktop \
  --count 5 \
  --out ./showcase-work/raw
```

| Flag | Default | Description |
| :--- | :--- | :--- |
| `--url`, `-u` | *(required)* | Target URL to capture |
| `--platform`, `-p` | `desktop` | `desktop` (`1440×900`) or `mobile` (`390×844`) |
| `--count`, `-c` | `4` | Number of scrolled viewport shots |
| `--scale`, `-s` | `2` | Device scale factor (`2` = Retina) |
| `--out`, `-o` | `./showcase-work/raw` | Output directory |
| `--full-page` | `false` | Also capture a full-page screenshot (`00-full-page.png`) |
| `--keep-fixed` | `false` | Keep `fixed`/`sticky` elements visible after the hero shot |

#### Render an adapted HTML showcase to PNG

```bash
node skills/app-showcase-generator/scripts/render.mjs \
  --input ./showcase-work/showcase.html \
  --output ./showcase-final.png \
  --ratio 4:3 \
  --scale 2
```

| Flag | Default | Description |
| :--- | :--- | :--- |
| `--input`, `-i` | *(required)* | Path to the adapted HTML file |
| `--output`, `-o` | `./showcase.png` | Output PNG file path |
| `--ratio`, `-r` | `4:3` | Aspect ratio preset (`4:3`, `16:9`, `1:1`, `9:16`) |
| `--scale`, `-s` | `2` | Output DPR scale (`2` for Retina, `3` for Ultra/Print) |
| `--width`, `-w` | *(preset)* | Custom logical width in pixels |
| `--height`, `-h` | *(preset)* | Custom logical height in pixels |

---

## Aspect Ratio Presets

| Preset | Logical Size | Export Pixels (`2x`) | Best For |
| :--- | :--- | :--- | :--- |
| `4:3` | `1600 × 1200` | `3200 × 2400` | Dribbble, Behance, portfolio thumbnails (default) |
| `16:9` | `1920 × 1080` | `3840 × 2160` | Pitch decks, Product Hunt gallery, OG hero |
| `1:1` | `1440 × 1440` | `2880 × 2880` | Instagram & LinkedIn square carousels |
| `9:16` | `1080 × 1920` | `2160 × 3840` | Reels, TikTok, Stories, mobile promo posters |

---

## Customization Notes

- **Read-only skill directory:** Always copy a template to a working directory (e.g., `./showcase-work/showcase.html`) before editing.
- **Dynamic Island toggle (`mobile-angled-grid`):** Set `data-notch="none"` on `#showcase-canvas` if your raw screenshots already include an iOS status bar/notch, or add top safe-area padding inside `.screen`.
- **Single full-page desktop screenshot:** Reuse the same image across multiple card slots and shift `--pos` (`object-position`) to frame each section cleanly.
