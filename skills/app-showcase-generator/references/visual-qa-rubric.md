# Visual QA Rubric (Vision Pass 2)

After every render (via built-in browser tool or optional `render.mjs`), open the output PNG with **Image Vision** and evaluate all 4 criteria below before delivering to the user.

---

## Mandatory 4-Point Inspection Checklist

### 1. Framing & Focal Hierarchy
- [ ] **Hero Prominence:** The strongest/primary screen sits cleanly in the visual focal zone without any headline, mascot, or key CTA clipped by the canvas boundary.
- [ ] **Balanced Edge Bleed:** Cropped outer screens look intentional (sliced cleanly across margins) rather than awkwardly grazing a button or word by 2–3 pixels.
- [ ] **Visual Density:** No large awkward empty holes, and cards/devices do not collide or overlap unintentionally.

### 2. Proportions & Image Integrity
- [ ] **Zero Distortion:** No stretched, squished, or letterboxed screenshots (`object-fit: cover` intact everywhere).
- [ ] **Zero Broken Assets:** Every slot displays a real rendered screenshot — no empty boxes, broken-image icons, or leftover placeholder artwork.
- [ ] **Bezel & Notch Alignment (Mobile):** Dynamic Island does not cover critical app header text (if it does, set `data-notch="none"` or add top safe-area padding).

### 3. Contrast & Elevation
- [ ] **Surface Separation:** UI cards or phone frames clearly stand out from `--canvas-bg` (especially white web cards on light backgrounds, or dark UIs on dark backdrops).
- [ ] **Smooth Shadows:** Drop shadows fade softly with no visible rectangular clipping box around cards.
- [ ] **Color Harmony:** Backdrop hue complements the product brand without clashing or overpowering the UI.

### 4. Visual Hygiene
- [ ] **No Capture Artifacts:** Free of OS scrollbars, cookie consent banners, chat bubbles, "Subscribe now" popups, or half-loaded skeleton loaders.
- [ ] **Sharp Typography:** Crisp edges with no visible compression blur or unintended downscaling.

---

## Common Failure Modes & Exact Fixes

| Observed Defect | Root Cause | Quick Fix |
| :--- | :--- | :--- |
| White web card blends into light background | `--canvas-bg` too bright or shadow too weak | Darken `--canvas-bg` slightly (`#E9EEF5`) and bump card shadow opacity by `+0.03`. |
| Dynamic Island overlaps mobile app title | Raw screenshot was captured without iOS top safe area | Set `data-notch="none"` on `#showcase-canvas` or shift inner image `padding-top`. |
| Hero screen pushed too far off-edge | Wrong slot assignment or excessive `translateY` stagger | Swap hero image into the designated `.slot-hero` element and reduce column vertical offset. |
| Large empty corner in `mobile-angled-grid` | Grid width/height too small for rotation angle | Increase `--grid-scale` (e.g., `1.08` → `1.18`) or reduce `--tilt-angle` magnitude (`-16deg` → `-13deg`). |
| Top of desktop section looks cut off awkwardly | `object-position` offset misaligned on full-page slice | Fine-tune `--pos` percentage in `5%–8%` increments until the section starts cleanly at its header. |
| Cookie banner visible inside a card | Captured before dismissal | Re-capture that screen cleanly or slightly shift `--pos` / crop if non-destructive. |

---

## Iteration Cap

- Run at most **2 automatic repair iterations** (Edit HTML/CSS -> Re-render -> Re-inspect via Vision).
- If all 4 sections pass, deliver immediately.
- If minor source-image limitations remain after 2 iterations (e.g., low-resolution user input), deliver the best render and concisely note the limitation.