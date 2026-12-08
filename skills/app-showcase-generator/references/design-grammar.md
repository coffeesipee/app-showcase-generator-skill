# Showcase Design Grammar

Use this reference during **Stage 2 (Vision Pass 1)** and **Stage 3 (Blueprint Adaptation)** to keep every generated showcase crisp, balanced, and studio-grade.

---

## 1. Canvas Aspect Ratio Presets

All blueprints support `data-ratio` on `#showcase-canvas`. Render at `2x` DPR by default (`--scale 2`).

| Preset | Logical Viewport | Export Pixels (`2x`) | Primary Use Case |
| :--- | :--- | :--- | :--- |
| `4:3` | `1600 × 1200` | `3200 × 2400` | Dribbble, Behance, portfolio thumbnails (default) |
| `16:9` | `1920 × 1080` | `3840 × 2160` | Pitch decks, Product Hunt gallery, YouTube/OG hero |
| `1:1` | `1440 × 1440` | `2880 × 2880` | Instagram/LinkedIn square carousel |
| `9:16` | `1080 × 1920` | `2160 × 3840` | Reels, TikTok, Stories, mobile promo posters |

---

## 2. CSS Backdrop & Color Harmony Rules

Never leave a harsh `#FFFFFF` canvas behind a white UI or an overly saturated neon background that fights the product. Choose one of the four backdrop archetypes based on Vision Pass 1:

### A. Studio Neutral (Default for `mobile-angled-grid`)
- **When to use:** Colorful or light-mode mobile apps where the dark phone bezels and screen gradients carry the visual weight.
- **Tokens:**
  - `--canvas-bg: #EAECEF;`
  - `--canvas-bg-center: #F5F6F8;`
  - Subtle radial vignette keeps attention pulled toward the center hero devices.

### B. Clean Light Surface (Default for `web-floating-grid`)
- **When to use:** Clean SaaS, fintech, and B2B websites with predominantly white card sections.
- **Tokens:**
  - `--canvas-bg: #EEF2F7;` (cool neutral) or `#F4F3EF;` (warm neutral).
  - Add a very low-contrast ambient tint matching the brand's primary accent (3%–6% opacity) plus delicate geometric lines so white cards separate cleanly without thick borders.

### C. Brand-Matched Editorial (Default for `web-editorial-split`)
- **When to use:** Photography-led brands, e-commerce, editorial, hospitality, or luxury sites.
- **How to pick the color from Vision Pass 1:**
  1. Sample a secondary/atmospheric hue from the hero photography (e.g., warm olive `#5C5B49`, muted slate `#4A5568`, dusty terracotta `#7A564B`, deep forest `#2E3D34`).
  2. Desaturate to **15%–30% saturation** and keep luminance in the **mid-dark (`30%–45%`)** or **soft-pastel (`82%–90%`)** range so both white page panels and dark hero photography pop clearly.
  3. Apply a soft radial highlight (`rgba(255,255,255,0.08)`) near the top-left to give subtle studio depth.

### D. Dark Studio / Mesh (For Dark-Mode Apps or Explicit User Requests)
- **When to use:** Dark-mode dashboards, developer tools, AI apps, or crypto/gaming products.
- **Tokens:**
  - Base: `#0B0E14` to `#131722`.
  - Add 2 subtle radial gradient glows (12%–18% opacity) tinted with the app's primary accent color positioned diagonally behind the hero screen.
  - Pair with a thin `1px solid rgba(255, 255, 255, 0.08)` card border so dark UI edges remain legible against the dark backdrop.

---

## 3. Elevation, Shadows & Framing

- **Layered Soft Shadows:** Always use 2–3 stacked `box-shadow` layers (a wide ambient shadow + a tighter directional contact shadow) tinted slightly with cool slate (`rgba(15, 23, 42, ...)`) or warm charcoal (`rgba(20, 16, 12, ...)`), never harsh pure black.
- **Intentional Edge Bleed:**
  - In `mobile-angled-grid` and `web-floating-grid`, outer screens/cards should bleed cleanly off the canvas border by **20%–55%** so the composition feels expansive and dynamic rather than cramped.
  - **Never** let a hero screen's headline, main illustration, or primary CTA get clipped by the canvas edge.
- **No Fake Browser Chrome (by default):** Web showcases look more modern and timeless as frameless rounded cards (`border-radius: 16px–20px`) unless the user explicitly asks for a macOS window bar.
- **Phone Bezels (`mobile-angled-grid`):**
  - Keep outer frame slim (`~9px–11px` visual thickness at `320px` device width), outer radius `46px`, inner screen radius `36px`.
  - Toggle `data-notch="none"` if the user's raw mobile screenshots already contain a Dynamic Island/status bar cutout that conflicts with the CSS pill.

---

## 4. Handling Edge Cases

| Edge Case | Adaptation Strategy |
| :--- | :--- |
| **Only 1–2 mobile screenshots** | Either use a 2-device hero composition (increase device width to `~420px`, center them with opposing gentle stagger) OR fill outer cropped bleed slots with offset duplicates while keeping the center clean. |
| **Only 1 long full-page web screenshot** | Assign the same `src` to multiple cards in `web-floating-grid` or `web-editorial-split`, and slice regions via `--pos` (`center 0%`, `center 35%`, `center 72%`). |
| **Mixed aspect ratios in raw images** | Keep `object-fit: cover; object-position: var(--pos, center top);` on every slot so images **never stretch or distort**. |
| **Ultra-wide or tall custom ratio** | Adjust `--tilt-scale` (mobile) or `--grid-gap` / `--card-width` (desktop) so whitespace stays between **15% and 28%** of total canvas area. |