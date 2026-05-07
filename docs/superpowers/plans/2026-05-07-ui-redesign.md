# UI Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the generic dark Inter-based UI with a polished brand-aligned light theme using Bricolage Grotesque + DM Sans and the company's #A3C636 lime accent.

**Architecture:** Full rewrite of `styles.css` with a new design system. One HTML change (Google Fonts import). Zero JS changes. All existing CSS class names preserved — only visual properties change.

**Tech Stack:** Vanilla CSS, Google Fonts CDN (Bricolage Grotesque + DM Sans)

---

## Critical notes before starting

- **Do NOT change any class names, IDs, or HTML structure** (other than the font `<link>` tag in Task 1).
- **`#case-plan-block` has inline styles in HTML** (`background`, `border`, `border-radius`, `padding`). Override them with `!important` in CSS.
- **Tab active text color:** use `var(--color-text)` (#111827), not lime — lime on white fails contrast. Lime is for the underline only.
- **Box-shadow stacking:** `box-shadow: A, B` (comma-separated) combines outer shadow with inset left border: `box-shadow: var(--shadow-hover), inset 3px 0 0 var(--color-primary)`.
- **Summary row cards** are plain `.card` divs — style them via `.summary-row .card:nth-child(n)` to get different top-border colors without touching JS.
- **Ghost buttons inside `.app-header`** need dark-context overrides (white text, white borders) — scope with `.app-header .btn-ghost`.

---

## Task 1: Update font import

**Files:**
- Modify: `index.html` (line 8 — the Google Fonts `<link>` tag)

- [ ] **Step 1: Replace the font import**

Find this line in `index.html`:
```html
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
```

Replace with:
```html
  <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,700;12..96,800&family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600&display=swap" rel="stylesheet">
```

- [ ] **Step 2: Verify**

Open `index.html` in a browser. In DevTools → Network → filter by "fonts.gstatic.com". Reload. Confirm Bricolage Grotesque and DM Sans woff2 files load (not Inter).

- [ ] **Step 3: Commit**

```bash
git add index.html
git commit -m "style: swap Inter for Bricolage Grotesque + DM Sans"
```

---

## Task 2: CSS variables + reset + base + header

**Files:**
- Modify: `styles.css` — replace the entire file content starting from scratch

- [ ] **Step 1: Replace the entire `styles.css` with this foundation block**

```css
/* ── Reset & Base ─────────────────────────────────────────── */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
[hidden] { display: none !important; }

:root {
  /* Backgrounds */
  --color-bg:            #f5f7f2;
  --color-surface:       #ffffff;
  --color-surface2:      #f0f2ed;

  /* Borders */
  --color-border:        rgba(0,0,0,0.08);
  --color-border-strong: rgba(0,0,0,0.14);

  /* Brand */
  --color-primary:       #A3C636;
  --color-primary-dark:  #8aaa1f;
  --color-primary-text:  #2d3a00;
  --color-primary-bg:    rgba(163,198,54,0.10);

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
  --shadow-sm:    0 1px 3px rgba(0,0,0,0.07), 0 1px 2px rgba(0,0,0,0.04);
  --shadow-md:    0 4px 12px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04);
  --shadow-lg:    0 8px 24px rgba(0,0,0,0.10), 0 4px 8px rgba(0,0,0,0.06);
  --shadow-hover: 0 8px 20px rgba(0,0,0,0.12), 0 3px 6px rgba(0,0,0,0.06);
}

html, body {
  height: 100%;
  background: var(--color-bg);
  color: var(--color-text);
  font-family: var(--font-body);
  font-size: 15px;
  line-height: 1.6;
}

/* ── Layout ───────────────────────────────────────────────── */
.screen { display: flex; flex-direction: column; min-height: 100vh; }

/* ── Header (dark shell, all screens) ────────────────────── */
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 60px;
  background: var(--color-header);
  border-bottom: 1px solid var(--color-header-border);
  position: sticky;
  top: 0;
  z-index: 10;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 17px;
  color: var(--color-header-text);
  letter-spacing: -0.3px;
}
.logo-dot { width: 10px; height: 10px; border-radius: 50%; background: var(--color-primary); flex-shrink: 0; }

.case-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-display);
  font-weight: 600;
  color: var(--color-header-text);
}

.header-actions { display: flex; align-items: center; gap: 8px; }

.api-key-input {
  background: #1e2230;
  border: 1px solid rgba(255,255,255,0.10);
  border-radius: var(--radius-sm);
  color: var(--color-header-text);
  font-family: var(--font-body);
  font-size: 13px;
  padding: 7px 12px;
  width: 220px;
  transition: border-color 0.15s;
}
.api-key-input:focus { outline: none; border-color: var(--color-primary); }
.api-key-input::placeholder { color: var(--color-header-muted); }

#api-status {
  font-size: 12px;
  white-space: nowrap;
  max-width: 300px;
  overflow: hidden;
  text-overflow: ellipsis;
  color: var(--color-header-muted);
}

/* Ghost buttons inside the dark header */
.app-header .btn-ghost {
  background: transparent;
  color: var(--color-header-text);
  border: 1px solid rgba(255,255,255,0.14);
  border-radius: var(--radius-sm);
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 500;
  padding: 6px 14px;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s;
}
.app-header .btn-ghost:hover {
  background: rgba(255,255,255,0.08);
  border-color: rgba(255,255,255,0.28);
}
```

- [ ] **Step 2: Open `index.html` in browser, check Screen 1 (Intake)**

Expected:
- Header is dark (#0f1117) with white logo text and lime dot
- Body below header has warm off-white (#f5f7f2) background
- No card visible yet (that's Task 3)

- [ ] **Step 3: Commit**

```bash
git add styles.css
git commit -m "style: design system variables + dark header"
```

---

## Task 3: Progress bar

**Files:**
- Modify: `styles.css` — append to end of file

- [ ] **Step 1: Append progress bar styles**

```css
/* ── Progress Bar ─────────────────────────────────────────── */
.progress-bar-container {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px 24px 12px;
  background: var(--color-bg);
}

.progress-step { display: flex; flex-direction: column; align-items: center; gap: 5px; }

.progress-step-dot {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 2px solid var(--color-border-strong);
  background: var(--color-surface);
  color: var(--color-muted);
  font-size: 12px;
  font-family: var(--font-display);
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  box-shadow: var(--shadow-sm);
}

.progress-step-label {
  font-size: 11px;
  font-family: var(--font-body);
  color: var(--color-muted);
  white-space: nowrap;
}

.progress-step.active .progress-step-dot {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-primary-text);
  box-shadow: 0 0 0 4px var(--color-primary-bg);
}
.progress-step.active .progress-step-label { color: var(--color-text); font-weight: 500; }

.progress-step.done .progress-step-dot {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-primary-text);
}
.progress-step.done .progress-step-label { color: var(--color-primary); }

.progress-connector {
  width: 48px;
  height: 2px;
  background: var(--color-border-strong);
  margin: 0 4px;
  margin-bottom: 22px;
  flex-shrink: 0;
  transition: background 0.2s;
  border-radius: 1px;
}
.progress-connector.done { background: var(--color-primary); }
```

- [ ] **Step 2: Verify on Screen 1**

Navigate through Screens 1 → 2. The progress bar should show step 1 active (lime circle with lime glow ring), step 2 as a white circle. Connectors are light grey.

- [ ] **Step 3: Commit**

```bash
git add styles.css
git commit -m "style: progress bar with lime active state"
```

---

## Task 4: Input screens — card, form elements, buttons

**Files:**
- Modify: `styles.css` — append to end of file

- [ ] **Step 1: Append input layout and card styles**

```css
/* ── Input Screen Layout ──────────────────────────────────── */
.input-main {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 24px;
  background: var(--color-bg);
}

.input-card {
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  padding: 40px;
  width: 100%;
  max-width: 640px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-shadow: var(--shadow-md);
}

.input-title {
  font-family: var(--font-display);
  font-size: 26px;
  font-weight: 800;
  color: var(--color-text);
  margin-bottom: 4px;
  letter-spacing: -0.5px;
}

.field-label {
  font-size: 11px;
  font-weight: 600;
  font-family: var(--font-body);
  color: var(--color-muted);
  text-transform: uppercase;
  letter-spacing: 0.6px;
}

/* ── Form Elements ────────────────────────────────────────── */
.text-input {
  background: var(--color-surface2);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius);
  color: var(--color-text);
  font-family: var(--font-body);
  font-size: 14px;
  padding: 11px 14px;
  width: 100%;
  transition: border-color 0.15s, outline 0.15s;
}
.text-input:focus {
  outline: 2px solid var(--color-primary);
  outline-offset: -1px;
  border-color: var(--color-primary);
}
.text-input::placeholder { color: var(--color-muted-light); }

.doc-textarea {
  background: var(--color-surface2);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius);
  color: var(--color-text);
  font-family: var(--font-body);
  font-size: 14px;
  padding: 12px 14px;
  width: 100%;
  min-height: 200px;
  resize: vertical;
  transition: border-color 0.15s, outline 0.15s;
}
.doc-textarea:focus {
  outline: 2px solid var(--color-primary);
  outline-offset: -1px;
  border-color: var(--color-primary);
}
.doc-textarea::placeholder { color: var(--color-muted-light); }

.example-btns { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.muted-label { font-size: 13px; font-family: var(--font-body); color: var(--color-muted); }

/* ── Buttons ──────────────────────────────────────────────── */
.btn-primary {
  background: var(--color-primary);
  color: var(--color-primary-text);
  border: none;
  border-radius: var(--radius);
  font-family: var(--font-display);
  font-size: 15px;
  font-weight: 600;
  padding: 13px 24px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: background 0.15s, transform 0.1s;
  letter-spacing: -0.2px;
}
.btn-primary:hover { background: var(--color-primary-dark); }
.btn-primary:active { transform: scale(0.98); }
.btn-primary:disabled { opacity: 0.45; cursor: not-allowed; }
.btn-full { width: 100%; }

/* Ghost button — default light context */
.btn-ghost {
  background: var(--color-surface);
  color: var(--color-text);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-sm);
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 500;
  padding: 6px 14px;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s;
}
.btn-ghost:hover { background: var(--color-surface2); border-color: var(--color-primary); }

.btn-icon {
  background: transparent;
  color: var(--color-header-muted);
  border: none;
  font-size: 18px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: color 0.15s;
}
.btn-icon:hover { color: var(--color-header-text); }

.btn-action {
  background: var(--color-surface);
  color: var(--color-text);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius);
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 500;
  padding: 12px 16px;
  cursor: pointer;
  text-align: left;
  width: 100%;
  transition: border-color 0.15s, background 0.15s, box-shadow 0.15s, transform 0.1s;
}
.btn-action:hover {
  border-color: var(--color-primary);
  background: var(--color-primary-bg);
  box-shadow: inset 3px 0 0 var(--color-primary);
}
.btn-action:active { transform: scale(0.99); }

.btn-action.danger { border-color: rgba(220,38,38,0.20); }
.btn-action.danger:hover {
  border-color: var(--color-danger);
  background: var(--color-danger-bg);
  box-shadow: inset 3px 0 0 var(--color-danger);
}

/* Error / warning messages */
.error-msg {
  background: var(--color-danger-bg);
  border: 1px solid rgba(220,38,38,0.25);
  border-radius: var(--radius);
  color: var(--color-danger);
  font-size: 13px;
  font-family: var(--font-body);
  padding: 10px 14px;
}

.inline-warning {
  background: var(--color-warning-bg);
  border: 1px solid rgba(217,119,6,0.25);
  border-radius: var(--radius);
  color: var(--color-warning);
  font-size: 13px;
  font-family: var(--font-body);
  padding: 10px 14px;
  margin-bottom: 12px;
}
```

- [ ] **Step 2: Verify Screen 1 (Intake)**

- Input card: white card with drop shadow, large Bricolage Grotesque "Nový prípad" heading, uppercase muted labels
- "Začať prípad →" button: lime background, dark green text, Bricolage Grotesque font
- Input fields: off-white background, focus gets lime outline

- [ ] **Step 3: Commit**

```bash
git add styles.css
git commit -m "style: input card, form elements, buttons"
```

---

## Task 5: Layout, tabs, cards, badges, misc

**Files:**
- Modify: `styles.css` — append to end of file

- [ ] **Step 1: Append layout + tabs + cards + badges + misc**

```css
/* ── Timeline / Phase Main Layout ────────────────────────── */
.timeline-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 28px 24px;
  gap: 24px;
  max-width: 960px;
  margin: 0 auto;
  width: 100%;
  background: var(--color-bg);
}

/* Phase nav buttons (kept for compatibility) */
.phase-timeline {
  display: flex;
  align-items: center;
  gap: 0;
  overflow-x: auto;
  padding-bottom: 4px;
}
.phase-step { display: flex; align-items: center; gap: 0; }

.phase-btn {
  background: var(--color-surface);
  border: 1px solid var(--color-border-strong);
  border-radius: 20px;
  color: var(--color-muted);
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 500;
  padding: 6px 18px;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.15s;
  box-shadow: var(--shadow-sm);
}
.phase-btn:hover { border-color: var(--color-primary); color: var(--color-text); }
.phase-btn.active {
  background: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-primary-text);
  font-weight: 600;
}
.phase-btn.done { border-color: var(--color-success); color: var(--color-success); }

.phase-connector { width: 32px; height: 1px; background: var(--color-border-strong); flex-shrink: 0; }

/* ── Tabs ─────────────────────────────────────────────────── */
.tabs {
  display: flex;
  gap: 4px;
  border-bottom: 1px solid var(--color-border-strong);
  margin-bottom: 20px;
}

.tab-btn {
  background: transparent;
  border: none;
  color: var(--color-muted);
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 500;
  padding: 9px 16px;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
  transition: color 0.15s, border-color 0.15s;
}
.tab-btn:hover { color: var(--color-text); }
.tab-btn.active {
  color: var(--color-text);
  border-bottom-color: var(--color-primary);
  font-weight: 600;
}

.tab-content { display: none; }
.tab-content.active { display: block; }

/* ── Generic Cards ────────────────────────────────────────── */
.cards-grid { display: flex; flex-direction: column; gap: 10px; }

.card {
  background: var(--color-surface);
  border-radius: var(--radius);
  padding: 16px 20px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--color-border);
}

.card-title {
  font-family: var(--font-display);
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
  margin-bottom: 4px;
}
.card-body {
  font-size: 13px;
  font-family: var(--font-body);
  color: var(--color-muted);
  line-height: 1.5;
}

/* ── Badges ───────────────────────────────────────────────── */
.badge {
  display: inline-block;
  border-radius: var(--radius-sm);
  font-size: 11px;
  font-weight: 600;
  font-family: var(--font-body);
  padding: 2px 8px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.badge-danger  { background: var(--color-danger-bg);         color: var(--color-danger);  }
.badge-warning { background: var(--color-warning-bg);        color: var(--color-warning); }
.badge-accent  { background: var(--color-success-bg);        color: var(--color-success); }
.badge-muted   { background: rgba(107,114,128,0.10);         color: var(--color-muted);   }

/* ── Misc labels ──────────────────────────────────────────── */
.summary-text {
  font-size: 14px;
  font-family: var(--font-body);
  color: var(--color-muted);
  line-height: 1.6;
  margin-bottom: 16px;
}

.hearing-transcript-section { margin-bottom: 20px; }
.hearing-transcript-section label {
  font-size: 13px;
  font-weight: 500;
  font-family: var(--font-body);
  color: var(--color-muted);
  display: block;
  margin-bottom: 8px;
}

.section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.section-title {
  font-family: var(--font-display);
  font-size: 20px;
  font-weight: 700;
  color: var(--color-text);
  letter-spacing: -0.3px;
}
.phase-desc {
  font-size: 14px;
  font-family: var(--font-body);
  color: var(--color-muted);
  margin-bottom: 20px;
  line-height: 1.6;
}

/* ── Spinner ──────────────────────────────────────────────── */
.spinner {
  width: 36px;
  height: 36px;
  border: 3px solid var(--color-border-strong);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.modal-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 48px 0;
  color: var(--color-muted);
  font-family: var(--font-body);
  font-size: 14px;
}

/* ── Animations ───────────────────────────────────────────── */
@keyframes fadeIn  { from { opacity: 0; }              to { opacity: 1; }              }
@keyframes slideUp { from { transform: translateY(16px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
```

- [ ] **Step 2: Verify on phase Príprava (tab-switching)**

Open the app, navigate to a phase screen. Tabs should have: muted inactive text, lime bottom border on active tab, dark text on active tab. Card items should show white cards with subtle shadow.

- [ ] **Step 3: Commit**

```bash
git add styles.css
git commit -m "style: layout, tabs, cards, badges, misc"
```

---

## Task 6: Overview dashboard — summary row + phase cards

**Files:**
- Modify: `styles.css` — append to end of file

- [ ] **Step 1: Append overview dashboard styles**

```css
/* ── Summary Row (3 cards, Screen 4 hero) ─────────────────── */
.summary-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
}
@media (max-width: 600px) { .summary-row { grid-template-columns: 1fr; } }

/* All summary cards get a 4px top border, white bg, no left border */
.summary-row .card {
  border: 1px solid var(--color-border);
  border-top: 4px solid var(--color-border-strong);
  border-radius: var(--radius);
  padding: 20px;
  box-shadow: var(--shadow-sm);
}

/* Per-position top border colors */
.summary-row .card:nth-child(1) { border-top-color: var(--color-primary); }
.summary-row .card:nth-child(2) { border-top-color: #64748b; }
.summary-row .card:nth-child(3) { border-top-color: var(--color-danger); }

/* Larger value text for summary stats */
.summary-row .card .card-title {
  font-family: var(--font-body);
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: var(--color-muted);
  margin-bottom: 6px;
}
.summary-row .card .card-body {
  font-family: var(--font-display);
  font-size: 17px;
  font-weight: 700;
  color: var(--color-text);
  line-height: 1.3;
}

/* ── Phase Cards Grid (Screen 4) ──────────────────────────── */
.phase-cards-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}
@media (max-width: 600px) { .phase-cards-grid { grid-template-columns: 1fr; } }

.phase-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-lg);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  box-shadow: var(--shadow-sm);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.phase-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-hover), inset 3px 0 0 var(--color-primary);
}

.phase-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.phase-card-title {
  font-family: var(--font-display);
  font-size: 16px;
  font-weight: 700;
  color: var(--color-text);
  letter-spacing: -0.2px;
}
.phase-card-desc {
  font-size: 13px;
  font-family: var(--font-body);
  color: var(--color-muted);
  line-height: 1.5;
  flex: 1;
}
.phase-card-done {
  font-size: 11px;
  font-weight: 600;
  font-family: var(--font-body);
  color: var(--color-success);
  background: var(--color-success-bg);
  border-radius: var(--radius-sm);
  padding: 2px 8px;
  white-space: nowrap;
}

/* "Otvoriť fázu →" ghost button inside phase card */
.phase-card .btn-ghost {
  margin-top: auto;
}
.phase-card .btn-ghost:hover {
  background: var(--color-primary-bg);
  border-color: var(--color-primary);
}

/* ── Case Plan Block (inline in overview, has inline styles) ─ */
#case-plan-block {
  background: var(--color-surface) !important;
  border: 1px solid var(--color-border) !important;
  border-radius: var(--radius-lg) !important;
  padding: 24px !important;
  box-shadow: var(--shadow-sm) !important;
  margin-top: 8px !important;
  font-family: var(--font-body);
  font-size: 14px;
  line-height: 1.75;
}
#case-plan-block h1, #case-plan-block h2 {
  font-family: var(--font-display);
  color: var(--color-primary-text);
  margin: 20px 0 8px;
  font-size: 16px;
}
#case-plan-block h3 {
  font-family: var(--font-display);
  color: var(--color-text);
  margin: 14px 0 6px;
  font-size: 14px;
  font-weight: 600;
}
#case-plan-block p  { margin-bottom: 10px; color: var(--color-muted); }
#case-plan-block ul, #case-plan-block ol { padding-left: 20px; margin-bottom: 10px; color: var(--color-muted); }
#case-plan-block li { margin-bottom: 4px; }

/* Risks grid — colored left border per severity, scoped to #risks-grid only */
#risks-grid .card { border-left: 4px solid var(--color-border-strong); }
#risks-grid .card:has(.badge-danger)  { border-left: 4px solid var(--color-danger);  }
#risks-grid .card:has(.badge-warning) { border-left: 4px solid var(--color-warning); }
#risks-grid .card:has(.badge-accent)  { border-left: 4px solid var(--color-success); }
```

- [ ] **Step 2: Verify Screen 4 (Overview Dashboard)**

Navigate through the full flow to Screen 4. Check:
- 3 summary cards: lime top border on 1st, grey on 2nd, red on 3rd
- Phase cards: white, shadowed, hover lifts + lime left inset shadow appears
- Phase cards show "✓ Hotovo" badge if phaseResults has data
- Case plan markdown block: white card, section headings in dark green (#2d3a00)

- [ ] **Step 3: Commit**

```bash
git add styles.css
git commit -m "style: overview dashboard — summary row, phase cards, case plan block"
```

---

## Task 7: Phase screen — panel, actions, saved results

**Files:**
- Modify: `styles.css` — append to end of file

- [ ] **Step 1: Append phase panel and action styles**

```css
/* ── Phase Panel (Screen 5) ───────────────────────────────── */
.phase-panel {
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  padding: 28px;
  box-shadow: var(--shadow-sm);
  animation: fadeIn 0.2s ease;
}

/* ── Actions Section ──────────────────────────────────────── */
.actions-section { margin-top: 24px; }
.actions-title {
  font-size: 11px;
  font-weight: 600;
  font-family: var(--font-body);
  color: var(--color-muted);
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 10px;
}
.actions-grid { display: flex; flex-direction: column; gap: 8px; }

/* ── Saved Result Collapsibles ────────────────────────────── */
.action-item { display: flex; flex-direction: column; gap: 4px; }

.saved-result {
  border-radius: var(--radius);
  overflow: hidden;
  border: 1px solid var(--color-border-strong);
  border-left: 3px solid var(--color-primary);
  background: var(--color-surface);
  box-shadow: var(--shadow-sm);
}

.saved-result > summary {
  padding: 10px 16px;
  background: var(--color-surface);
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  font-family: var(--font-body);
  color: var(--color-muted);
  list-style: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  user-select: none;
  transition: background 0.1s;
}
.saved-result > summary::-webkit-details-marker { display: none; }
.saved-result > summary:hover { background: var(--color-surface2); color: var(--color-text); }

.summary-arrow { font-size: 10px; transition: transform 0.15s; display: inline-block; }
.saved-result[open] > summary .summary-arrow { transform: rotate(90deg); }

.saved-result-body {
  padding: 16px 20px;
  font-size: 14px;
  font-family: var(--font-body);
  line-height: 1.75;
  border-top: 1px solid var(--color-border);
}

.saved-result-body h1,
.saved-result-body h2 {
  font-family: var(--font-display);
  color: var(--color-primary-text);
  margin: 16px 0 6px;
  font-size: 15px;
}
.saved-result-body h3 {
  font-family: var(--font-display);
  color: var(--color-text);
  margin: 12px 0 4px;
  font-size: 14px;
  font-weight: 600;
}
.saved-result-body p { margin-bottom: 10px; color: var(--color-muted); }
.saved-result-body ul,
.saved-result-body ol { padding-left: 20px; margin-bottom: 10px; color: var(--color-muted); }
.saved-result-body li { margin-bottom: 4px; }
.saved-result-body table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 14px; }
.saved-result-body th {
  background: var(--color-surface2);
  color: var(--color-text);
  font-family: var(--font-display);
  font-weight: 600;
  padding: 9px 12px;
  border: 1px solid var(--color-border-strong);
  text-align: left;
}
.saved-result-body td {
  padding: 8px 12px;
  border: 1px solid var(--color-border);
  color: var(--color-muted);
  vertical-align: top;
}

.regen-link {
  font-size: 12px;
  font-family: var(--font-body);
  cursor: pointer;
  padding: 2px 6px;
  border-radius: var(--radius-sm);
  color: var(--color-muted);
  transition: color 0.15s;
}
.regen-link:hover { color: var(--color-primary-text); }
```

- [ ] **Step 2: Verify Screen 5 (any phase)**

Open Príprava phase. Check:
- Phase panel is a white card with shadow, `border-radius: 14px`
- Action buttons have hover: lime border, lime-tinted background, inset left lime bar
- Danger buttons have hover: red border, red-tinted background, inset left red bar
- "AKCIE" label is tiny uppercase muted grey

- [ ] **Step 3: Commit**

```bash
git add styles.css
git commit -m "style: phase panel, action buttons, saved result collapsibles"
```

---

## Task 8: Modal + reasoning panel

**Files:**
- Modify: `styles.css` — append to end of file

- [ ] **Step 1: Append modal + reasoning styles**

```css
/* ── Modal ────────────────────────────────────────────────── */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 24px;
  animation: fadeIn 0.15s ease;
}

.modal-box {
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  width: 100%;
  max-width: 720px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-lg);
  animation: slideUp 0.15s ease;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 24px;
  border-bottom: 1px solid var(--color-border);
}

.modal-title {
  font-family: var(--font-display);
  font-size: 17px;
  font-weight: 700;
  color: var(--color-text);
}

.modal-body { flex: 1; overflow-y: auto; padding: 24px; }

.modal-footer {
  display: flex;
  gap: 8px;
  padding: 14px 24px;
  border-top: 1px solid var(--color-border);
}

.modal-content {
  font-family: var(--font-body);
  font-size: 14px;
  line-height: 1.75;
}
.modal-content h1,
.modal-content h2 {
  font-family: var(--font-display);
  color: var(--color-primary-text);
  margin: 20px 0 8px;
  font-size: 16px;
  font-weight: 700;
}
.modal-content h3 {
  font-family: var(--font-display);
  color: var(--color-text);
  margin: 16px 0 6px;
  font-size: 14px;
  font-weight: 600;
}
.modal-content p { margin-bottom: 12px; color: var(--color-muted); }
.modal-content ul,
.modal-content ol { padding-left: 20px; margin-bottom: 12px; color: var(--color-muted); }
.modal-content li { margin-bottom: 4px; }
.modal-content table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
  margin-bottom: 16px;
}
.modal-content th {
  background: var(--color-surface2);
  color: var(--color-text);
  font-family: var(--font-display);
  font-weight: 600;
  padding: 10px 14px;
  border: 1px solid var(--color-border-strong);
  text-align: left;
}
.modal-content td {
  padding: 9px 14px;
  border: 1px solid var(--color-border);
  color: var(--color-muted);
  vertical-align: top;
}
.modal-content code {
  background: var(--color-surface2);
  border-radius: var(--radius-sm);
  padding: 2px 6px;
  font-size: 12px;
}

/* ── Reasoning Panel ──────────────────────────────────────── */
.reasoning-panel {
  margin-top: 20px;
  border-radius: var(--radius);
  overflow: hidden;
  border: 1px solid var(--color-border-strong);
}

.reasoning-panel summary {
  padding: 10px 16px;
  background: var(--color-surface2);
  border-left: 3px solid var(--color-primary);
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  font-family: var(--font-body);
  color: var(--color-muted);
  user-select: none;
  list-style: none;
}
.reasoning-panel summary:hover { color: var(--color-text); }
.reasoning-panel summary::before { content: '▶ '; font-size: 10px; }
.reasoning-panel[open] summary::before { content: '▼ '; }

.reasoning-content {
  padding: 16px;
  font-family: 'DM Mono', 'Fira Mono', ui-monospace, monospace;
  font-size: 12px;
  line-height: 1.6;
  color: var(--color-muted);
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 280px;
  overflow-y: auto;
  background: var(--color-bg);
}
```

- [ ] **Step 2: Verify modal**

Trigger any AI action (e.g., "Nájdi predpisy"). Check:
- Modal box: white, large rounded corners, drop shadow
- Modal title: Bricolage Grotesque bold
- If response includes `<think>` block: reasoning panel shows lime left border on summary bar, monospace content on off-white background

- [ ] **Step 3: Commit**

```bash
git add styles.css
git commit -m "style: modal and reasoning panel"
```

---

## Task 9: Upload zone + chat bubbles

**Files:**
- Modify: `styles.css` — append to end of file

- [ ] **Step 1: Append upload zone and chat bubble styles**

```css
/* ── Upload Zone (Screen 2) ───────────────────────────────── */
.upload-zone {
  border: 2px dashed var(--color-border-strong);
  border-radius: var(--radius);
  padding: 40px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;
  text-align: center;
  background: var(--color-surface2);
}

.upload-zone:hover,
.upload-zone.drag-over {
  border-color: var(--color-primary);
  background: var(--color-primary-bg);
}

.upload-zone-icon { font-size: 32px; }
.upload-zone-text { font-size: 14px; font-family: var(--font-body); color: var(--color-muted); }
.upload-status { font-size: 13px; font-family: var(--font-body); margin-top: 4px; }

/* ── Chat Bubbles (Screen 3) ──────────────────────────────── */
.chat-history {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 16px;
  max-height: 300px;
  overflow-y: auto;
}

.chat-pair { display: flex; flex-direction: column; gap: 6px; }

.chat-bubble {
  padding: 11px 15px;
  border-radius: var(--radius);
  font-size: 14px;
  font-family: var(--font-body);
  line-height: 1.55;
  max-width: 85%;
}

.chat-bubble.ai {
  background: var(--color-surface2);
  border: 1px solid var(--color-border-strong);
  color: var(--color-text);
  align-self: flex-start;
  border-bottom-left-radius: 3px;
}

.chat-bubble.user {
  background: var(--color-primary-bg);
  border: 1px solid rgba(163,198,54,0.30);
  color: var(--color-text);
  align-self: flex-end;
  border-bottom-right-radius: 3px;
}

.answer-row { display: flex; gap: 8px; margin-top: 12px; }
.answer-row .text-input { flex: 1; }
```

- [ ] **Step 2: Verify Screens 2 and 3**

Screen 2 (Document): Upload zone should have off-white background, dashed border, hover → lime border + lime tint.

Screen 3 (Questions): AI bubbles on left (off-white), user answers on right (lime-tinted).

- [ ] **Step 3: Commit**

```bash
git add styles.css
git commit -m "style: upload zone and chat bubbles"
```

---

## Task 10: Final visual sweep

**Files:** No code changes — visual verification only

- [ ] **Step 1: Full walkthrough — Screen 1 (Intake)**

Load `index.html`. Check:
- Dark header with lime dot, white "CODEXIS Case Pilot" in Bricolage Grotesque
- Warm off-white page background
- White card, shadow, large "Nový prípad" heading
- Uppercase muted field labels
- Lime-focused inputs
- Lime "Začať prípad →" button with dark green text

- [ ] **Step 2: Screen 2 (Document)**

- Progress bar: step 1 done (lime ✓), step 2 active (lime with glow ring)
- Upload zone, tab switcher

- [ ] **Step 3: Screen 3 (Questions)**

- Progress bar: steps 1–2 done, step 3 active
- Chat history: left AI bubbles (grey), right user bubbles (lime-tinted)

- [ ] **Step 4: Screen 4 (Overview — hero screen)**

- Header shows case name + type badge
- 3 summary cards: lime/grey/red top borders, Bricolage Grotesque values
- Phase cards: white, shadow, hover lifts + lime inset border animates in
- Case plan block: clean white card with Bricolage Grotesque section headings in dark green

- [ ] **Step 5: Screen 5 (Phase)**

- White phase panel card
- "AKCIE" section in uppercase grey
- Action buttons: hover shows lime border + lime tint + inset lime bar
- Danger buttons: hover shows red treatment
- Saved result collapsibles: lime left border, expand/collapse

- [ ] **Step 6: Modal**

Trigger any AI action. Verify white modal with shadow, Bricolage Grotesque title, clean markdown rendering.

- [ ] **Step 7: Final commit**

```bash
git add styles.css
git commit -m "style: complete UI redesign — light theme, Bricolage Grotesque, lime brand"
```
