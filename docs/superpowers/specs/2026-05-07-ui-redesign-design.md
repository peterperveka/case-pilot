# CODEXIS Case Pilot — UI Redesign Spec

**Date:** 2026-05-07  
**Status:** Approved  
**Scope:** CSS + HTML visual overhaul only. No JS logic changes. All functionality stays identical.

---

## Goal

Elevate the existing 5-screen app from functional-but-generic dark UI to a polished, brand-aligned product ready for CTO demo. Hero screen is the Overview Dashboard (Screen 4).

---

## Design Direction

**Dark header shell + clean white content body.**

The sticky header stays dark (`#0f1117`) on every screen — this gives authority and frames the content. Everything below the header flips to light. Brand accent `#A3C636` (lime) replaces the current `#4f8ef7` blue as the primary accent throughout.

---

## Color System

Replace all current CSS variables with:

```css
:root {
  /* Backgrounds */
  --color-bg:            #f5f7f2;   /* warm off-white page bg */
  --color-surface:       #ffffff;   /* card surfaces */
  --color-surface2:      #f0f2ed;   /* input fields, secondary surfaces */

  /* Borders */
  --color-border:        rgba(0,0,0,0.08);
  --color-border-strong: rgba(0,0,0,0.14);

  /* Brand */
  --color-primary:       #A3C636;   /* lime brand accent */
  --color-primary-dark:  #8aaa1f;   /* hover/pressed state */
  --color-primary-text:  #2d3a00;   /* dark text ON lime buttons */
  --color-primary-bg:    rgba(163,198,54,0.10); /* tinted backgrounds */

  /* Semantic */
  --color-success:       #16a34a;
  --color-success-bg:    rgba(22,163,74,0.10);
  --color-warning:       #d97706;
  --color-warning-bg:    rgba(217,119,6,0.10);
  --color-danger:        #dc2626;
  --color-danger-bg:     rgba(220,38,38,0.10);

  /* Text */
  --color-text:          #111827;
  --color-muted:         #6b7280;
  --color-muted-light:   #9ca3af;

  /* Header (dark shell) */
  --color-header:        #0f1117;
  --color-header-border: rgba(255,255,255,0.08);
  --color-header-text:   #f1f5f9;
  --color-header-muted:  #94a3b8;

  /* Typography */
  --font-display: 'Bricolage Grotesque', sans-serif;
  --font-body:    'DM Sans', sans-serif;

  /* Shape */
  --radius:    10px;
  --radius-sm: 6px;
  --radius-lg: 14px;

  /* Shadows */
  --shadow-sm: 0 1px 3px rgba(0,0,0,0.07), 0 1px 2px rgba(0,0,0,0.04);
  --shadow-md: 0 4px 12px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04);
  --shadow-lg: 0 8px 24px rgba(0,0,0,0.10), 0 4px 8px rgba(0,0,0,0.06);
  --shadow-hover: 0 8px 20px rgba(0,0,0,0.12), 0 3px 6px rgba(0,0,0,0.06);
}
```

---

## Typography

Add to `<head>` in `index.html`, replacing current Inter import:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,700;12..96,800&family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600&display=swap" rel="stylesheet">
```

Usage:
- `--font-display` (Bricolage Grotesque): page titles, section headings, card titles, stat numbers, logo
- `--font-body` (DM Sans): body text, labels, buttons, inputs, muted text

---

## Header (all screens)

Background `#0f1117`, height 60px, border-bottom `rgba(255,255,255,0.08)`.

- **Logo:** white "CODEXIS" in Bricolage Grotesque 700, 17px. Dot becomes `#A3C636`, 10px circle.  
- **API key input:** dark surface (`#1e2230`), white text, `#A3C636` focus border (2px).  
- **Ghost buttons in header:** white text, `rgba(255,255,255,0.12)` border. Hover: `rgba(255,255,255,0.08)` background.  
- **Case title (Screens 4–5):** white text, Bricolage Grotesque 600.  
- **Badges in header:** muted dark-themed badges (white text on `rgba(255,255,255,0.12)` bg).

---

## Progress Bar (Screens 1–3)

Sits between header and main content. Background: `--color-bg` (light), padding 20px 24px 12px.

- **Inactive step dot:** white circle, `--color-border-strong` border, muted number  
- **Active step dot:** `#A3C636` background, `--color-primary-text` number, DM Sans 600  
- **Done step dot:** `#A3C636` background, white checkmark (✓)  
- **Connector:** 48px line, `--color-border-strong` inactive, `#A3C636` when done  
- **Step label:** 11px DM Sans, muted inactive, `--color-text` active, `#A3C636` done

---

## Input Card (Screens 1–3)

Centered on `--color-bg` page. Card: white, `--shadow-md`, `--radius-lg` (14px), padding 40px.

- **Title:** Bricolage Grotesque 800, 26px, `--color-text`
- **Subtitle/desc:** DM Sans 14px, `--color-muted`
- **Field labels:** DM Sans 11px, uppercase, letter-spacing 0.6px, `--color-muted`
- **Text inputs/select:** `--color-surface2` background, `--color-border-strong` border, `--radius` border-radius, 14px DM Sans. Focus: 2px solid `#A3C636` outline, border-color `#A3C636`
- **Textarea:** same as inputs, min-height 200px
- **Primary button:** `#A3C636` background, `--color-primary-text` text, Bricolage Grotesque 600, 15px, padding 13px 24px, `--radius` border-radius. Hover: `#8aaa1f`. Active: scale(0.98). Disabled: opacity 0.45.
- **Ghost button:** white bg, `--color-border-strong` border, `--color-text` text. Hover: `--color-surface2` bg, `#A3C636` border.
- **Example buttons row:** same ghost style, smaller (padding 5px 12px, 13px)
- **Error message:** `--color-danger-bg` bg, `--color-danger` border and text
- **Upload zone:** dashed `--color-border-strong` border, `--color-surface2` bg. Hover/drag-over: `#A3C636` border, `--color-primary-bg` bg.

---

## Overview Dashboard (Screen 4) — Hero

Page background `--color-bg`. Content max-width 960px, centered.

### Summary Row (3 cards)

White cards, `--shadow-sm`, `--radius` border-radius, padding 20px. Grid 3 columns.

Each card has a **4px top border** (full width, color varies by card):
1. Document type card → `#A3C636` top border
2. Parties card → `#64748b` top border  
3. Top risk card → `--color-danger` (critical) / `--color-warning` (medium) / `--color-success` (low) top border

Inside each card:
- Label: 11px uppercase DM Sans, `--color-muted`, letter-spacing 0.6px
- Value: 18px Bricolage Grotesque 700, `--color-text`
- Sub-value: 13px `--color-muted`

### Section Headings

Bricolage Grotesque 700, 20px, `--color-text`. "Plán prípadu", "Riziká" etc. Flex row with ghost regen button right.

### Phase Cards Grid (2 columns)

White cards, `--shadow-sm`, `--radius`, padding 20px, display flex column gap 12px. Transition: shadow + transform on hover.

Hover state: `--shadow-hover`, `translateY(-2px)`, 2px solid `#A3C636` left border (via `border-left`).

Done state: same hover treatment but persistent + a small done badge.

Inside each phase card:
- **Icon row:** 32px emoji in a `#A3C636` / 10% opacity circle (32px circle, centered emoji), + phase number badge (muted, top-right)
- **Title:** Bricolage Grotesque 700, 16px, `--color-text`
- **Description:** DM Sans 13px, `--color-muted`, flex:1
- **Done badge:** `--color-success-bg` bg, `--color-success` text, 11px, "✓ Hotovo" — shown only when phaseResults has keys
- **"Otvoriť fázu →" button:** ghost style, full-width, on hover: `#A3C636` border + `--color-primary-bg` background

### Case Plan Block

White card, `--shadow-sm`, padding 24px, `--radius`. Margin-top 8px.

Markdown rendered inside. Style overrides for markdown within this block:
- `h2`: Bricolage Grotesque 600, 16px, `#A3C636`
- `h3`: DM Sans 600, 14px, `--color-text`
- `p`, `li`: DM Sans 14px, `--color-muted`
- `table th`: `--color-surface2` bg, Bricolage Grotesque 600
- `table td`: `--color-surface2` bg (alternating), DM Sans 13px

### Risks Cards

White cards, `--shadow-sm`, padding 16px 20px, `--radius`. 4px colored left border:
- Kritická → `--color-danger`
- Stredná → `--color-warning`
- Nízka → `--color-success`

Severity badge inline next to title (small pill, matching bg/text from badge vars).

---

## Phase Screen (Screen 5)

Same white page background. Phase panel: white card, `--shadow-sm`, `--radius`, padding 28px.

- **Phase title:** Bricolage Grotesque 700, 20px
- **Phase description:** DM Sans 14px, `--color-muted`
- **Action buttons (btn-action):** white bg, `--color-border-strong` border, `--radius`. Hover: `#A3C636` border (2px), `--color-primary-bg` bg. Full-width. DM Sans 14px 500. Left-aligned text. Padding 12px 16px.
- **Danger action buttons:** `--color-danger-bg` bg tint, `--color-danger` border tint. Hover: solid danger border.
- **Saved result collapsibles:** white card, `#A3C636` 3px left border. Summary: DM Sans 13px 500, `--color-muted`. Open chevron rotates.
- **Regen link:** 12px, `--color-muted`, hover `#A3C636`
- **Actions section title:** 11px uppercase DM Sans, `--color-muted`, letter-spacing 0.6px

---

## Questions Screen (Screen 3)

Chat bubbles on white card:
- **AI bubble:** `--color-surface2` bg, `--color-border` border, `--color-text`, DM Sans 14px
- **User bubble:** `--color-primary-bg` bg, 1px `rgba(163,198,54,0.25)` border, `--color-text`

---

## Modal

White modal box, `--shadow-lg`, `--radius-lg`. Overlay: `rgba(0,0,0,0.45)`.

- **Header:** white, border-bottom `--color-border`. Title: Bricolage Grotesque 600 17px.
- **Body:** white, overflow-y scroll. Markdown same treatment as case plan block.
- **Footer:** white, border-top `--color-border`. Ghost buttons.
- **Loading spinner:** border-top-color `#A3C636`.

---

## Reasoning Panel

Summary bar: `--color-surface2` bg, left border 3px `#A3C636`, DM Sans 13px 500, `--color-muted`. Toggle arrow.

Content: `--color-bg`, `font-family: monospace`, 12px, `--color-muted`, max-height 280px scroll.

---

## Spinner

Border-top-color changes from `--color-primary` (was blue) to `#A3C636`.

---

## Badges

- `badge-danger`: `--color-danger-bg` bg, `--color-danger` text
- `badge-warning`: `--color-warning-bg` bg, `--color-warning` text
- `badge-accent`: `--color-success-bg` bg, `--color-success` text
- `badge-muted`: `rgba(107,114,128,0.12)` bg, `--color-muted` text

---

## Micro-interactions

- All cards with hover lift: `transition: transform 0.15s ease, box-shadow 0.15s ease`
- Primary button: `transition: background 0.15s, transform 0.1s`; active: `scale(0.98)`
- Ghost button borders: `transition: border-color 0.15s, background 0.15s`
- Input focus: `transition: border-color 0.15s, outline 0.15s`
- Phase card left border appears on hover via `border-left` transition: use `box-shadow: inset 3px 0 0 #A3C636` instead of border-left (avoids layout shift)

---

## Files Changed

- `index.html` — replace Google Fonts import (Bricolage Grotesque + DM Sans)
- `styles.css` — full rewrite of CSS variables + all component styles (no HTML or JS changes)

All HTML structure, IDs, class names, and JS logic remain identical.
