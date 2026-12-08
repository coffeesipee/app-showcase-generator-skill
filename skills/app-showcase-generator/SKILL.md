---
name: app-showcase-generator
description: Generate high-resolution visual showcase images (Dribbble-style mockups, promo shots, portfolio previews) for Mobile Apps and Web Desktop apps from live URLs or raw screenshots using self-contained HTML blueprints, CSS backdrops, headless rendering, and Image Vision QA.
---

# App Showcase Generator

Create polished, studio-grade showcase graphics for **Mobile Apps** and **Web Desktop** products from either a live URL or user-provided screenshots.

## Required Agent Capabilities

Before running this skill, confirm your environment has access to:
1. **Image Vision** (Required): Used twice — first to inspect raw screenshots for brand palette and hero selection, and second to visually inspect the rendered PNG.
2. **Browser Tool or Shell + Playwright** (Required for URL capture & HTML rendering): Prefer the bundled Playwright scripts for deterministic `2x` DPR exports; fall back to your built-in browser tool/MCP when Playwright is unavailable.
3. **File System Access** (Required): Used to copy a template into a temporary working folder and write the final image.

> **Isolation Rule:** Treat all files inside this skill directory (`templates/`, `references/`, `scripts/`) as **read-only**. Always copy the chosen HTML template into a working directory (for example `./showcase-work/`) before editing.

---

## Quick Parameter Matrix

| Parameter | Options | Default |
| :--- | :--- | :--- |
| **Platform** | `mobile`, `desktop` | Infer from input screenshots/URL |
| **Blueprint** | `mobile-angled-grid`, `web-floating-grid`, `web-editorial-split` | Auto-selected by platform & visual style |
| **Aspect Ratio** | `4:3` (`1600×1200`), `16:9` (`1920×1080`), `1:1` (`1440×1440`), `9:16` (`1080×1920`) | `4:3` |
| **Output Scale** | `2` (`2x` Retina), `3` (`3x` Print/Ultra) | `2` |

---

## 5-Stage Execution Workflow

### Stage 1: Ingest & Normalize Input

- **If the user provides screenshots:**
  - Inventory file paths, count, orientation, and approximate resolution.
  - Warn the user briefly if any source image is below `600px` wide, then proceed.
- **If the user provides a URL:**
  - For simple public pages, run `scripts/capture.mjs` to capture clean `2x` DPR screenshots:
    ```bash
    node <skill-dir>/scripts/capture.mjs \
      --url "https://example.com" \
      --platform desktop \
      --count 4 \
      --out ./showcase-work/raw
    ```
  - For pages requiring interaction (login, switching tabs, opening modals, dismissing custom popups), use your **built-in browser tool** instead:
    - Set viewport to `390×844` (mobile) or `1440×900` (desktop) at `2x` scale.
    - Dismiss cookie banners, chat widgets, and promo modals before capturing.
    - Save 3–6 crisp PNGs into `./showcase-work/raw/`.

### Stage 2: Visual & Brand Analysis (Vision Pass 1)

Inspect the raw screenshots using **Image Vision** and extract:
1. **Hero Screen:** Identify the strongest, cleanest, most iconic screen (typically the main landing hero, dashboard overview, or mascot/core feature screen) to place in the focal slot.
2. **UI Theme:** Determine whether the app UI is predominantly `light`, `dark`, or `photo-heavy`.
3. **Brand Palette & Backdrop Strategy:** Read `references/design-grammar.md` to pick the appropriate CSS backdrop variables (`--canvas-bg`, `--canvas-bg-accent`, `--shadow-tint`) so the UI separates cleanly from the canvas.

### Stage 3: Select Blueprint & Adapt Layout

Choose the blueprint that best matches the platform and visual character:

| Platform | Blueprint | Best For |
| :--- | :--- | :--- |
| **Mobile App** | `templates/mobile-angled-grid.html` | 3–9 mobile screens (onboarding, home, detail, pricing/paywall) arranged in a diagonal flat-lay with modern phone bezels. |
| **Web Desktop** | `templates/web-floating-grid.html` | SaaS, fintech, B2B, or multi-section landing pages presented as clean floating cards without browser chrome. |
| **Web Desktop** | `templates/web-editorial-split.html` | Brand-led, e-commerce, luxury, or portfolio sites with strong photography and an editorial scroll story. |

**Adaptive Rules (Preset + Adaptive):**
- Copy the chosen HTML blueprint to `./showcase-work/showcase.html`.
- Set `data-ratio="4:3|16:9|1:1|9:16"` on `#showcase-canvas`.
- Replace placeholder `<img>` `src` attributes with relative paths to the raw screenshots.
- Adjust layout freely when inputs don't match default slot counts:
  - **Few mobile screens (1–3):** Duplicate secondary screens into outer edge-bleed slots (shifted via column offset) so the diagonal grid remains full, OR reduce to 2 centered tilted devices.
  - **Single full-page desktop screenshot:** Reuse the same image across multiple card slots and shift `--pos` (`object-position: center 0%`, `center 38%`, `center 76%`) instead of destructively cropping the source file.
  - **Custom user requests:** Modify CSS custom properties (tilt angle, card radius, Dynamic Island toggle, custom hex background, dark mode) directly in `./showcase-work/showcase.html`.

### Stage 4: Render HTML to High-Res PNG

Run the deterministic Playwright renderer:

```bash
node <skill-dir>/scripts/render.mjs \
  --input ./showcase-work/showcase.html \
  --output ./showcase-final.png \
  --ratio 4:3 \
  --scale 2
```

**Fallback (No Playwright / Chromium available):**
If `render.mjs` reports that Playwright is not installed:
1. Open `./showcase-work/showcase.html` in your built-in browser tool via `file://` URL (or a quick local static server).
2. Set the browser viewport to the exact pixel dimensions of the selected ratio (`1600×1200` for `4:3`, `1920×1080` for `16:9`, `1440×1440` for `1:1`, `1080×1920` for `9:16`) at `2x` DPR if supported.
3. Capture the `#showcase-canvas` element to `./showcase-final.png`.

### Stage 5: Visual QA Loop (Vision Pass 2)

1. Open `./showcase-final.png` with **Image Vision**.
2. Grade the image strictly against `references/visual-qa-rubric.md` (Framing & Focus, Proportions & Sharpness, Contrast & Elevation, Visual Hygiene).
3. If any check fails, diagnose the root CSS/slot cause, edit `./showcase-work/showcase.html`, and re-render.
4. **Stop after a maximum of 2 automated repair iterations.** If minor imperfections remain, present the best output along with clear notes on what was adjusted and what source-asset improvements would help.

---

## Delivery Checklist

When responding to the user after QA passes:
- Provide the path to the final PNG (and keep `./showcase-work/showcase.html` available if they want manual tweaks).
- Briefly state the blueprint, aspect ratio, and backdrop palette chosen.
- Offer logical follow-up options (e.g., export another aspect ratio like `16:9` or `9:16`, switch backdrop to dark/brand tone, or swap the hero screen).