# CODEXIS Case Pilot Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a 3-file vanilla JS single-page legal workflow app with AI-powered case phases, localStorage persistence, and deepseek-r1 reasoning panel.

**Architecture:** `index.html` holds the HTML skeleton and CDN imports; `styles.css` owns the full design system and all component styles; `app.js` contains all state, API calls, and rendering logic. No build tools — open `index.html` directly in a browser.

**Tech Stack:** Vanilla HTML/CSS/JS, E-INFRA LLM API (deepseek-r1), Lucide Icons CDN, Marked.js CDN, Inter font (Google Fonts CDN), localStorage with try/catch fallback.

---

## File Map

| File | Responsibility |
|---|---|
| `index.html` | HTML skeleton, CDN `<script>`/`<link>` tags, 3 `div.screen` containers, modal overlay |
| `styles.css` | CSS custom properties, reset, layout, all components (button, card, badge, modal, timeline, reasoning-panel, tabs, spinner) |
| `app.js` | AppState, saveState/loadState, parseDeepseekResponse, callEinfraAPI, all render functions, all action handlers, init |
| `README.md` | Project description for GitHub |

---

## Task 1: Git init + project skeleton

**Files:**
- Create: `index.html`
- Create: `styles.css`
- Create: `app.js`
- Create: `README.md`

- [ ] **Step 1: Init git repo**

```bash
cd /home/peterperveka/Projects/Codexis
git init
echo "node_modules/" > .gitignore
```

- [ ] **Step 2: Create `index.html`**

```html
<!DOCTYPE html>
<html lang="sk">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CODEXIS Case Pilot</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="styles.css">
</head>
<body>

  <!-- Screen 1: Document input -->
  <div id="screen-input" class="screen">
    <header class="app-header">
      <div class="logo">
        <span class="logo-dot"></span>
        <span class="logo-text">CODEXIS Case Pilot</span>
      </div>
      <div class="header-actions">
        <input type="password" id="api-key-input" class="api-key-input" placeholder="E-INFRA API kľúč">
      </div>
    </header>
    <main class="input-main">
      <div class="input-card">
        <h1 class="input-title">Nový prípad</h1>
        <label class="field-label" for="case-name-input">Názov prípadu</label>
        <input type="text" id="case-name-input" class="text-input" placeholder="napr. Novák vs. ABC s.r.o.">
        <label class="field-label" for="document-textarea">Text dokumentu</label>
        <textarea id="document-textarea" class="doc-textarea" placeholder="Vložte text zmluvy, žaloby alebo iného právneho dokumentu..."></textarea>
        <div class="example-btns">
          <span class="muted-label">Príklady:</span>
          <button class="btn-ghost" onclick="loadExample('kupna')">Kúpna zmluva</button>
          <button class="btn-ghost" onclick="loadExample('pracovna')">Pracovná zmluva</button>
        </div>
        <button class="btn-primary btn-full" onclick="handleAnalyze()">
          <span>🚀</span> Inicializovať prípad
        </button>
        <div id="input-error" class="error-msg" hidden></div>
      </div>
    </main>
  </div>

  <!-- Screen 2: Timeline + phase panel -->
  <div id="screen-timeline" class="screen" hidden>
    <header class="app-header">
      <button class="btn-ghost" onclick="showScreen('input')">← Späť</button>
      <div class="case-title">
        <span>📁</span>
        <span id="case-title-label">Prípad</span>
      </div>
      <div></div>
    </header>
    <main class="timeline-main">
      <nav id="phase-timeline" class="phase-timeline"></nav>
      <section id="phase-panel" class="phase-panel"></section>
    </main>
  </div>

  <!-- Modal overlay -->
  <div id="modal" class="modal-overlay" hidden>
    <div class="modal-box">
      <div class="modal-header">
        <h2 id="modal-title" class="modal-title"></h2>
        <button class="btn-icon" onclick="closeModal()">✕</button>
      </div>
      <div id="modal-body" class="modal-body">
        <div id="modal-loading" class="modal-loading" hidden>
          <div class="spinner"></div>
          <span id="modal-loading-text">Načítavam...</span>
        </div>
        <div id="modal-content" class="modal-content"></div>
      </div>
      <div class="modal-footer">
        <button class="btn-ghost" id="modal-copy-btn" onclick="copyModalContent()" hidden>📋 Kopírovať</button>
        <button class="btn-ghost" id="modal-regen-btn" onclick="regenModalAction()" hidden>🔄 Regenerovať</button>
      </div>
    </div>
  </div>

  <script src="https://unpkg.com/lucide@latest/dist/umd/lucide.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
  <script src="app.js"></script>
</body>
</html>
```

- [ ] **Step 3: Create empty `styles.css`**

```css
/* CODEXIS Case Pilot — styles.css */
```

- [ ] **Step 4: Create empty `app.js`**

```javascript
// CODEXIS Case Pilot — app.js
console.log('CODEXIS Case Pilot loaded');
```

- [ ] **Step 5: Create `README.md`**

```markdown
# CODEXIS Case Pilot

AI-assisted legal workflow engine. Single-page app built with vanilla HTML/CSS/JS.

## Stack
- Vanilla HTML/CSS/JS — no build tools
- E-INFRA LLM API (deepseek-r1)
- Lucide Icons, Marked.js

## Usage
1. Open `index.html` in a browser
2. Enter your E-INFRA API key
3. Paste a legal document and click "Inicializovať prípad"

## Hackathon
AGRPDEV, máj 2026
```

- [ ] **Step 6: Open `index.html` in browser, verify two screens exist and no console errors**

Open `index.html` directly. You should see the input screen header with "CODEXIS Case Pilot" and the API key input. Console should show `CODEXIS Case Pilot loaded`.

- [ ] **Step 7: Commit**

```bash
git add index.html styles.css app.js README.md .gitignore
git commit -m "feat: project skeleton — 3-file structure, HTML screens, modal"
```

---

## Task 2: CSS Design System

**Files:**
- Modify: `styles.css`

- [ ] **Step 1: Write full design system to `styles.css`**

```css
/* ── Reset & Base ─────────────────────────────────────────── */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --color-bg:       #0f1117;
  --color-surface:  #1a1d27;
  --color-surface2: #222536;
  --color-border:   rgba(255,255,255,0.08);
  --color-primary:  #4f8ef7;
  --color-accent:   #22c55e;
  --color-warning:  #f59e0b;
  --color-danger:   #ef4444;
  --color-text:     #e2e8f0;
  --color-muted:    #94a3b8;
  --font-body:      'Inter', sans-serif;
  --radius:         8px;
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

.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 56px;
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  position: sticky;
  top: 0;
  z-index: 10;
}

.logo { display: flex; align-items: center; gap: 10px; font-weight: 600; font-size: 16px; }
.logo-dot { width: 10px; height: 10px; border-radius: 50%; background: var(--color-primary); }

.case-title { display: flex; align-items: center; gap: 8px; font-weight: 600; }

/* ── Input Screen ─────────────────────────────────────────── */
.input-main {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 24px;
}

.input-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  padding: 32px;
  width: 100%;
  max-width: 640px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.input-title { font-size: 22px; font-weight: 700; margin-bottom: 4px; }

.field-label { font-size: 13px; font-weight: 500; color: var(--color-muted); }

.text-input {
  background: var(--color-surface2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  color: var(--color-text);
  font-family: var(--font-body);
  font-size: 14px;
  padding: 10px 14px;
  width: 100%;
  transition: border-color 0.15s;
}
.text-input:focus { outline: none; border-color: var(--color-primary); }

.doc-textarea {
  background: var(--color-surface2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  color: var(--color-text);
  font-family: var(--font-body);
  font-size: 14px;
  padding: 12px 14px;
  width: 100%;
  min-height: 200px;
  resize: vertical;
  transition: border-color 0.15s;
}
.doc-textarea:focus { outline: none; border-color: var(--color-primary); }

.example-btns { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.muted-label { font-size: 13px; color: var(--color-muted); }

.api-key-input {
  background: var(--color-surface2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  color: var(--color-text);
  font-family: var(--font-body);
  font-size: 13px;
  padding: 6px 12px;
  width: 220px;
}
.api-key-input:focus { outline: none; border-color: var(--color-primary); }
.api-key-input::placeholder { color: var(--color-muted); }

/* ── Buttons ──────────────────────────────────────────────── */
.btn-primary {
  background: var(--color-primary);
  color: #fff;
  border: none;
  border-radius: var(--radius);
  font-family: var(--font-body);
  font-size: 15px;
  font-weight: 600;
  padding: 12px 24px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: opacity 0.15s, transform 0.1s;
}
.btn-primary:hover { opacity: 0.9; }
.btn-primary:active { transform: scale(0.98); }
.btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-full { width: 100%; }

.btn-ghost {
  background: transparent;
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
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
  color: var(--color-muted);
  border: none;
  font-size: 18px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: color 0.15s;
}
.btn-icon:hover { color: var(--color-text); }

.btn-action {
  background: var(--color-surface2);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 500;
  padding: 8px 16px;
  cursor: pointer;
  text-align: left;
  width: 100%;
  transition: border-color 0.15s, background 0.15s;
}
.btn-action:hover { border-color: var(--color-primary); background: rgba(79,142,247,0.06); }

.btn-action.danger { border-color: rgba(239,68,68,0.3); color: #fca5a5; }
.btn-action.danger:hover { border-color: var(--color-danger); background: rgba(239,68,68,0.06); }

/* ── Phase Timeline ───────────────────────────────────────── */
.timeline-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 24px;
  gap: 24px;
  max-width: 900px;
  margin: 0 auto;
  width: 100%;
}

.phase-timeline {
  display: flex;
  align-items: center;
  gap: 0;
  overflow-x: auto;
  padding-bottom: 4px;
}

.phase-step {
  display: flex;
  align-items: center;
  gap: 0;
}

.phase-btn {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 20px;
  color: var(--color-muted);
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 500;
  padding: 6px 16px;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.15s;
}
.phase-btn:hover { border-color: var(--color-primary); color: var(--color-text); }
.phase-btn.active { background: var(--color-primary); border-color: var(--color-primary); color: #fff; font-weight: 600; }
.phase-btn.done { border-color: var(--color-accent); color: var(--color-accent); }

.phase-connector {
  width: 32px;
  height: 1px;
  background: var(--color-border);
  flex-shrink: 0;
}

/* ── Phase Panel ──────────────────────────────────────────── */
.phase-panel {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  padding: 24px;
}

/* ── Tabs ─────────────────────────────────────────────────── */
.tabs { display: flex; gap: 4px; border-bottom: 1px solid var(--color-border); margin-bottom: 20px; }

.tab-btn {
  background: transparent;
  border: none;
  color: var(--color-muted);
  font-family: var(--font-body);
  font-size: 13px;
  font-weight: 500;
  padding: 8px 16px;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
  transition: color 0.15s, border-color 0.15s;
}
.tab-btn:hover { color: var(--color-text); }
.tab-btn.active { color: var(--color-primary); border-bottom-color: var(--color-primary); }

.tab-content { display: none; }
.tab-content.active { display: block; }

/* ── Cards ────────────────────────────────────────────────── */
.cards-grid { display: flex; flex-direction: column; gap: 10px; }

.card {
  background: var(--color-surface2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  padding: 14px 16px;
}

.card-title { font-size: 14px; font-weight: 600; margin-bottom: 4px; }
.card-body { font-size: 13px; color: var(--color-muted); line-height: 1.5; }

/* ── Badges ───────────────────────────────────────────────── */
.badge {
  display: inline-block;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.badge-danger  { background: rgba(239,68,68,0.15);  color: var(--color-danger);  }
.badge-warning { background: rgba(245,158,11,0.15); color: var(--color-warning); }
.badge-accent  { background: rgba(34,197,94,0.15);  color: var(--color-accent);  }
.badge-muted   { background: rgba(148,163,184,0.1); color: var(--color-muted);   }

/* ── Actions Section ──────────────────────────────────────── */
.actions-section { margin-top: 24px; }
.actions-title { font-size: 12px; font-weight: 600; color: var(--color-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px; }
.actions-grid { display: flex; flex-direction: column; gap: 8px; }

/* ── Modal ────────────────────────────────────────────────── */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 24px;
  animation: fadeIn 0.15s ease;
}

@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

.modal-box {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  width: 100%;
  max-width: 720px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  animation: slideUp 0.15s ease;
}

@keyframes slideUp { from { transform: translateY(16px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid var(--color-border);
}

.modal-title { font-size: 16px; font-weight: 600; }

.modal-body { flex: 1; overflow-y: auto; padding: 20px; }

.modal-footer {
  display: flex;
  gap: 8px;
  padding: 12px 20px;
  border-top: 1px solid var(--color-border);
}

.modal-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 40px 0;
  color: var(--color-muted);
}

.modal-content { font-size: 14px; line-height: 1.7; }
.modal-content h1, .modal-content h2, .modal-content h3 { color: var(--color-text); margin: 16px 0 8px; }
.modal-content p { margin-bottom: 12px; color: var(--color-muted); }
.modal-content ul, .modal-content ol { padding-left: 20px; margin-bottom: 12px; color: var(--color-muted); }
.modal-content li { margin-bottom: 4px; }
.modal-content table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 16px; }
.modal-content th { background: var(--color-surface2); color: var(--color-text); font-weight: 600; padding: 8px 12px; border: 1px solid var(--color-border); text-align: left; }
.modal-content td { padding: 8px 12px; border: 1px solid var(--color-border); color: var(--color-muted); vertical-align: top; }
.modal-content code { background: var(--color-surface2); border-radius: 4px; padding: 2px 6px; font-size: 12px; }

/* ── Reasoning Panel ──────────────────────────────────────── */
.reasoning-panel {
  margin-top: 20px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  overflow: hidden;
}

.reasoning-panel summary {
  padding: 10px 16px;
  background: var(--color-surface2);
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  color: var(--color-muted);
  user-select: none;
  list-style: none;
}
.reasoning-panel summary:hover { color: var(--color-text); }
.reasoning-panel summary::before { content: '▶ '; font-size: 10px; }
.reasoning-panel[open] summary::before { content: '▼ '; }

.reasoning-content {
  padding: 16px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--color-muted);
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 300px;
  overflow-y: auto;
  background: var(--color-bg);
}

/* ── Spinner ──────────────────────────────────────────────── */
.spinner {
  width: 36px;
  height: 36px;
  border: 3px solid var(--color-border);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* ── Misc ─────────────────────────────────────────────────── */
.error-msg {
  background: rgba(239,68,68,0.1);
  border: 1px solid rgba(239,68,68,0.3);
  border-radius: var(--radius);
  color: #fca5a5;
  font-size: 13px;
  padding: 10px 14px;
}

.inline-warning {
  background: rgba(245,158,11,0.1);
  border: 1px solid rgba(245,158,11,0.3);
  border-radius: var(--radius);
  color: var(--color-warning);
  font-size: 13px;
  padding: 10px 14px;
  margin-bottom: 12px;
}

.summary-text { font-size: 14px; color: var(--color-muted); line-height: 1.6; margin-bottom: 16px; }

.hearing-transcript-section { margin-bottom: 20px; }
.hearing-transcript-section label { font-size: 13px; font-weight: 500; color: var(--color-muted); display: block; margin-bottom: 8px; }

.section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.section-title { font-size: 18px; font-weight: 700; }
.phase-desc { font-size: 13px; color: var(--color-muted); margin-bottom: 20px; line-height: 1.5; }
```

- [ ] **Step 2: Open `index.html` in browser, verify dark background, correct fonts, button styling visible in input screen**

- [ ] **Step 3: Commit**

```bash
git add styles.css
git commit -m "feat: complete CSS design system — tokens, components, modal, timeline"
```

---

## Task 3: AppState, localStorage, parseDeepseekResponse

**Files:**
- Modify: `app.js`

- [ ] **Step 1: Write AppState, state persistence, and `<think>` parser to `app.js`**

```javascript
// ── Prompt constants ───────────────────────────────────────
const SYSTEM_ANALYZE = `Si právny AI asistent pre CODEXIS českú a slovensko-českú databázu práva.
Analyzuješ právne dokumenty a vraciaš štruktúrovanú analýzu v JSON formáte.
Odpovedaj VÝHRADNE validným JSON objektom, žiadny iný text.`;

const USER_ANALYZE = (doc) => `Analyzuj nasledujúci právny dokument a vráť JSON v tejto presnej štruktúre:
{
  "typDokumentu": "string",
  "zhrnutie": "string (2-3 vety)",
  "strany": ["string"],
  "datum": "string alebo null",
  "klucoveKlauzuly": [{"nazov": "string", "popis": "string", "dolezitost": "vysoka|stredna|nizka"}],
  "rizika": [{"nazov": "string", "popis": "string", "zavaznost": "kriticka|stredna|nizka"}],
  "otvoreneOtazky": ["string"]
}
DOKUMENT:
${doc}`;

const SYSTEM_PREDPISY = `Si právny expert na české a slovenské právo. Pracuješ pre CODEXIS právnu databázu.`;
const USER_PREDPISY = (analysis) => `Na základe tejto analýzy dokumentu nájdi relevantné právne predpisy a judikatúru.
Pre každý predpis uveď: názov zákona, číslo paragrafu, krátky popis relevantnosti.
Formátuj ako Markdown so sekciami: ## Kľúčové predpisy, ## Súvisiaca judikatúra, ## Odporúčania.
Analýza dokumentu: ${JSON.stringify(analysis)}`;

const SYSTEM_RIZIKA = `Si právny audítor špecializovaný na identifikáciu rizík v zmluvách a podaniach.`;
const USER_RIZIKA = (doc, analysis) => `Vykonaj hĺbkovú analýzu rizík nasledujúceho dokumentu.
Pre každé riziko: popis, právny základ, dopad, odporúčané riešenie.
Formátuj ako Markdown: ## Kritické riziká, ## Stredné riziká, ## Odporúčania pre zmluvné strany.
Dokument a analýza: ${doc} ${JSON.stringify(analysis)}`;

const SYSTEM_CHECK = `Si právny asistent vytvárajúci procesné checklisty pre právnikov.`;
const USER_CHECK = (analysis) => `Vytvor kompletný checklist krokov v súvislosti s týmto dokumentom.
Rozdeľ na: Pred podpisom, Pri podpise, Po podpise, Monitorovanie.
Každý bod ako checkbox s krátkym vysvetlením.
Typ dokumentu a analýza: ${JSON.stringify(analysis)}`;

const SYSTEM_DOC = `Si právny asistent špecializovaný na prípravu právnych dokumentov v českom/slovenskom práve.`;
const USER_DOC = (doc, analysis) => `Na základe tohto dokumentu navrhni text ďalšieho relevantného dokumentu.
Môže to byť: dodatok, sprievodný list, interné vyjadrenie, odvolanie — vyber čo je najrelevantnejšie.
Formátuj ako reálny právny dokument s hlavičkou, telom a podpisovými miestami.
Kontext: ${doc} ${JSON.stringify(analysis)}`;

const SYSTEM_PROTISTRANA = `Si skúsený advokát zastupujúci protistranu v zmluvnom spore podľa českého a slovenského práva.
Tvojou úlohou je identifikovať klauzuly nevýhodné pre tvoju stranu a navrhnúť konkrétne alternatívne znenia.`;
const USER_PROTISTRANA = (doc, analysis, phaseCtx = '') => `Prečítaj nasledujúcu zmluvu a analýzu. Pre každú klauzulu nevýhodnú pre protistranu:
1. Identifikuj problematickú klauzulu
2. Navrhni alternatívne znenie
3. Vysvetli právny dôvod zmeny

Vráť výsledok ako Markdown tabuľku s presne 3 stĺpcami:
| Pôvodné znenie | Navrhnutá zmena | Dôvod / právny základ |

Analýza: ${JSON.stringify(analysis)}
Dokument: ${doc}
${phaseCtx ? 'Kontext prípadu: ' + phaseCtx : ''}`;

const SYSTEM_CASEPLAN = `Si právny stratég špecializovaný na procesné plánovanie sporov v českom a slovenskom práve.`;
const USER_CASEPLAN = (doc, analysis) => `Na základe tohto právneho dokumentu vygeneruj dynamický fázový plán priebehu prípadu.
Počet fáz určuj sám podľa toho, čo dokument naznačuje — môže byť 3 až 8 fáz.
Pre každú fázu uveď:
- Názov fázy (použiť štandardné právne názvy: Príprava, Podanie žaloby, Discovery, Predbežné pojednávanie, Pojednávanie, Rozsudok, Odvolanie, Výkon rozhodnutia)
- Popis čo sa deje v tejto fáze
- 2-3 kľúčové úkony ktoré treba vykonať
- Typ AI podpory dostupnej v tejto fáze

DÔLEŽITÉ: Neuvádzaj konkrétne dátumy ani zákonné lehoty — iba poradie a logiku fáz.
Formátuj ako Markdown so sekciami pre každú fázu.
Dokument: ${doc}
Analýza: ${JSON.stringify(analysis)}`;

const SYSTEM_HEARING = `Si právny analytik špecializovaný na analýzu súdnych pojednávaní a výber argumentov.`;
const USER_HEARING = (transcript, analysis) => `Analyzuj nasledujúci transcript pojednávania v kontexte pôvodného prípadu.
Identifikuj:
1. Najsilnejšie argumenty pre naše stanovisko
2. Najsilnejšie argumenty protistrany (na prípravu protiargumentov)
3. Otvorené otázky ktoré treba doriešiť
4. Odporúčaná stratégia pre ďalšie pojednávanie

Formátuj ako Markdown.
Transcript: ${transcript}
Kontext prípadu: ${JSON.stringify(analysis)}`;

const SYSTEM_ZIALOBA = `Si právny expert špecializovaný na prípravu žalôb v českom a slovenskom civilnom práve.`;
const USER_ZIALOBA = (phaseCtx) => `Na základe doterajšej analýzy prípadu navrhni štruktúru a obsah žaloby.
Zahrň: hlavičku (súd, strany), petit (čo žiadame), skutkový stav, právne dôvody, dôkazné návrhy.
Skontroluj, že žaloba pokrýva všetky identifikované riziká z analýzy.
Formátuj ako reálny právny dokument v Markdown.
Kontext prípadu: ${phaseCtx}`;

const SYSTEM_DISCOVERY = `Si právny expert na procesnú taktiku a správu dôkazov v civilnom konaní.`;
const USER_DISCOVERY = (phaseCtx) => `Na základe doterajšej dokumentácie prípadu:
1. Navrhni zoznam dôkazov ktoré treba získať (dokumenty, svedkovia, znalci)
2. Identifikuj slabé miesta v dôkaznej základni
3. Odporúč procesné kroky na posilnenie pozície

Formátuj ako Markdown: ## Dôkazy na získanie, ## Slabé miesta, ## Procesné odporúčania.
Kontext prípadu: ${phaseCtx}`;

const SYSTEM_PRETRIAL = `Si procesný právny stratég špecializovaný na predbežné návrhy (motions) v českom a slovenskom práve.`;
const USER_PRETRIAL = (phaseCtx) => `Na základe celej doterajšej dokumentácie prípadu navrhni predbežné návrhy (motions) ktoré má zmysel podať pred pojednávaním.
Pre každý návrh uveď: názov, právny základ, odporúčaný obsah, odhadovanú pravdepodobnosť úspechu (%).
Formátuj ako Markdown: ## Odporúčané návrhy, ## Rizikové návrhy (nízka šanca), ## Stratégia.
Kontext prípadu: ${phaseCtx}`;

// ── AppState ───────────────────────────────────────────────
const AppState = {
  apiKey: '',
  caseName: '',
  documentText: '',
  analysis: null,
  casePlan: null,
  currentScreen: 'input',
  currentPhase: 'priprava',
  hearingTranscript: '',
  lastReasoning: '',
  phaseResults: {
    priprava:  {},
    podanie:   {},
    discovery: {},
    pretrial:  {},
    hearing:   {}
  }
};

// ── localStorage ───────────────────────────────────────────
function saveState() {
  try {
    localStorage.setItem('codexis_state', JSON.stringify({
      apiKey:           AppState.apiKey,
      caseName:         AppState.caseName,
      documentText:     AppState.documentText,
      analysis:         AppState.analysis,
      casePlan:         AppState.casePlan,
      hearingTranscript: AppState.hearingTranscript,
      phaseResults:     AppState.phaseResults
    }));
  } catch(e) { /* sandbox fallback — session only */ }
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem('codexis_state') || '{}');
    Object.assign(AppState, saved);
  } catch(e) {}
}

// ── deepseek-r1 <think> parser ─────────────────────────────
function parseDeepseekResponse(raw) {
  const thinkMatch = raw.match(/<think>([\s\S]*?)<\/think>/);
  AppState.lastReasoning = thinkMatch ? thinkMatch[1].trim() : '';
  return raw.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
}

// ── Phase context builder ──────────────────────────────────
function getPhaseContext(phaseId) {
  const ctx = [];
  if (AppState.analysis) ctx.push(`Analýza dokumentu: ${JSON.stringify(AppState.analysis)}`);
  if (AppState.phaseResults.priprava.casePlan) ctx.push(`Case Plan: ${AppState.phaseResults.priprava.casePlan}`);
  const order = ['priprava', 'podanie', 'discovery', 'pretrial', 'hearing'];
  const idx = order.indexOf(phaseId);
  order.slice(1, idx).forEach(pid => {
    const r = AppState.phaseResults[pid];
    if (r.zialoba)    ctx.push(`Žaloba: ${r.zialoba}`);
    if (r.discovery)  ctx.push(`Discovery výsledky: ${r.discovery}`);
    if (r.pretrial)   ctx.push(`Pre-trial návrhy: ${r.pretrial}`);
  });
  return ctx.join('\n\n');
}

console.log('CODEXIS Case Pilot loaded');
```

- [ ] **Step 2: Open browser console, verify no errors, verify `AppState` is accessible**

Open browser DevTools → Console, type `AppState` — should return the object with all keys.

- [ ] **Step 3: Commit**

```bash
git add app.js
git commit -m "feat: AppState, localStorage persistence, parseDeepseekResponse, prompt constants"
```

---

## Task 4: API Layer + Screen Navigation + Modals

**Files:**
- Modify: `app.js`

- [ ] **Step 1: Add `showScreen`, `callEinfraAPI`, loading/error helpers, modal functions to `app.js`**

Add after the existing code in `app.js`:

```javascript
// ── Screen navigation ──────────────────────────────────────
function showScreen(name) {
  document.querySelectorAll('.screen').forEach(s => s.hidden = true);
  document.getElementById(`screen-${name}`).hidden = false;
  AppState.currentScreen = name;
}

// ── Error display ──────────────────────────────────────────
function showInputError(msg) {
  const el = document.getElementById('input-error');
  el.textContent = msg;
  el.hidden = false;
}
function hideInputError() {
  document.getElementById('input-error').hidden = true;
}

// ── Modal ──────────────────────────────────────────────────
let _currentModalAction = null;

function openModal(title) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-loading').hidden = false;
  document.getElementById('modal-loading-text').textContent = 'Načítavam...';
  document.getElementById('modal-content').innerHTML = '';
  document.getElementById('modal-copy-btn').hidden = true;
  document.getElementById('modal-regen-btn').hidden = true;
  document.getElementById('modal').hidden = false;
}

function closeModal() {
  document.getElementById('modal').hidden = true;
  _currentModalAction = null;
}

function showModalContent(html, reasoning) {
  document.getElementById('modal-loading').hidden = true;
  const content = document.getElementById('modal-content');
  content.innerHTML = html;
  if (reasoning) {
    const details = document.createElement('details');
    details.className = 'reasoning-panel';
    details.innerHTML = `<summary>🧠 AI reasoning</summary><pre class="reasoning-content">${escapeHtml(reasoning)}</pre>`;
    content.appendChild(details);
  }
  document.getElementById('modal-copy-btn').hidden = false;
  document.getElementById('modal-regen-btn').hidden = false;
}

function showModalError(msg) {
  document.getElementById('modal-loading').hidden = true;
  document.getElementById('modal-content').innerHTML = `<div class="error-msg">${escapeHtml(msg)}</div>`;
}

function copyModalContent() {
  const text = document.getElementById('modal-content').innerText;
  navigator.clipboard.writeText(text).catch(() => {});
}

function regenModalAction() {
  if (_currentModalAction) _currentModalAction();
}

function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ── E-INFRA API ────────────────────────────────────────────
async function callEinfraAPI(systemPrompt, userPrompt) {
  if (!AppState.apiKey) throw new Error('API kľúč nie je zadaný');
  const response = await fetch('https://llm.ai.e-infra.cz/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${AppState.apiKey}`
    },
    body: JSON.stringify({
      model: 'deepseek-r1',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user',   content: userPrompt }
      ],
      temperature: 0.1,
      max_tokens: 4000
    })
  });
  if (!response.ok) throw new Error(`API Error: ${response.status} ${response.statusText}`);
  const data = await response.json();
  return data.choices[0].message.content;
}
```

- [ ] **Step 2: Verify in browser — `showScreen('timeline')` in console should switch the visible screen**

Open DevTools → Console, run `showScreen('timeline')`. The timeline screen should appear. Run `showScreen('input')` to go back.

- [ ] **Step 3: Commit**

```bash
git add app.js
git commit -m "feat: API layer, screen navigation, modal open/close/content helpers"
```

---

## Task 5: Input Screen — example documents, API key restore, analyzeDocument

**Files:**
- Modify: `app.js`

- [ ] **Step 1: Add example documents, init function, and `analyzeDocument` to `app.js`**

Add after existing code in `app.js`:

```javascript
// ── Example documents ──────────────────────────────────────
const EXAMPLES = {
  kupna: {
    name: 'Novák vs. ABC s.r.o.',
    text: `KÚPNA ZMLUVA uzatvorená dňa 1. mája 2026 medzi:
Predávajúci: ABC s.r.o., IČO 12345678, so sídlom Praha 1
Kupujúci: Ján Novák, nar. 1.1.1985, bytom Brno

Predmet: Predávajúci predáva kupujúcemu notebook Dell XPS 15 za cenu 45 000 Kč.
Splatnosť do 14 dní od podpisu. Záruka 24 mesiacov.
Sankcie: Pri omeškaní platby 0,1% denne z dlžnej sumy.
Rozhodné právo: české právo, miestne príslušný súd v Prahe.`
  },
  pracovna: {
    name: 'Malá vs. XYZ a.s.',
    text: `PRACOVNÁ ZMLUVA uzatvorená dňa 1. mája 2026
Zamestnávateľ: XYZ a.s., Praha
Zamestnanec: Jana Malá
Pracovná pozícia: vývojár softvéru
Mzda: 60 000 Kč/mesiac
Pracovný čas: podľa potreby zamestnávateľa
Dovolenka: zákonné minimum
Výpovedná doba: 6 mesiacov (zamestnávateľ), 1 mesiac (zamestnanec)
Zákaz konkurencie: 2 roky po skončení, bez kompenzácie
IP doložka: všetky diela vrátane tých mimo pracovného času patria zamestnávateľovi`
  }
};

function loadExample(key) {
  const ex = EXAMPLES[key];
  document.getElementById('case-name-input').value = ex.name;
  document.getElementById('document-textarea').value = ex.text;
}

// ── Init ───────────────────────────────────────────────────
function init() {
  loadState();
  if (AppState.apiKey) {
    document.getElementById('api-key-input').value = AppState.apiKey;
  }
  if (AppState.caseName) {
    document.getElementById('case-name-input').value = AppState.caseName;
  }
  if (AppState.documentText) {
    document.getElementById('document-textarea').value = AppState.documentText;
  }
  document.getElementById('api-key-input').addEventListener('change', e => {
    AppState.apiKey = e.target.value.trim();
    saveState();
  });
}

// ── Analyze document ───────────────────────────────────────
async function handleAnalyze() {
  hideInputError();
  const apiKey = document.getElementById('api-key-input').value.trim();
  const caseName = document.getElementById('case-name-input').value.trim();
  const docText = document.getElementById('document-textarea').value.trim();

  if (!apiKey)   { showInputError('Zadajte E-INFRA API kľúč'); return; }
  if (!docText)  { showInputError('Vložte text dokumentu'); return; }

  AppState.apiKey = apiKey;
  AppState.caseName = caseName || 'Nový prípad';
  AppState.documentText = docText;

  const btn = document.querySelector('#screen-input .btn-primary');
  btn.disabled = true;
  btn.textContent = '⏳ Analyzujem...';

  try {
    const raw = await callEinfraAPI(SYSTEM_ANALYZE, USER_ANALYZE(docText));
    const cleaned = parseDeepseekResponse(raw)
      .replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
    const analysis = JSON.parse(cleaned);
    AppState.analysis = analysis;
    AppState.currentPhase = 'priprava';
    saveState();
    renderTimeline();
    showScreen('timeline');
  } catch(e) {
    showInputError(`Chyba: ${e.message}`);
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<span>🚀</span> Inicializovať prípad';
  }
}

document.addEventListener('DOMContentLoaded', init);
```

- [ ] **Step 2: Open browser, click "Kúpna zmluva" example button — name and text should fill in**

- [ ] **Step 3: Enter a valid API key, click "Inicializovať prípad" — verify loading state appears on button**

If you don't have a live API key yet, verify the error message "API kľúč nie je zadaný" appears without a key.

- [ ] **Step 4: Commit**

```bash
git add app.js
git commit -m "feat: input screen — examples, API key restore, analyzeDocument with loading state"
```

---

## Task 6: Timeline + Phase Panel + Analysis Render (Fáza Príprava)

**Files:**
- Modify: `app.js`

- [ ] **Step 1: Add `renderTimeline`, `switchPhase`, and `renderPripravaPanel` to `app.js`**

Add after existing code:

```javascript
// ── Phase definitions ──────────────────────────────────────
const PHASES = [
  { id: 'priprava',  label: '📋 Príprava',   icon: '📋' },
  { id: 'podanie',   label: '📄 Podanie',    icon: '📄' },
  { id: 'discovery', label: '🔍 Discovery',  icon: '🔍' },
  { id: 'pretrial',  label: '⚖️ Pre-trial',  icon: '⚖️' },
  { id: 'hearing',   label: '🎤 Hearing',    icon: '🎤' }
];

function phaseIsDone(phaseId) {
  const r = AppState.phaseResults[phaseId];
  return r && Object.keys(r).length > 0;
}

function renderTimeline() {
  document.getElementById('case-title-label').textContent = `Prípad: ${AppState.caseName}`;
  const nav = document.getElementById('phase-timeline');
  nav.innerHTML = '';
  PHASES.forEach((phase, i) => {
    const step = document.createElement('div');
    step.className = 'phase-step';
    const btn = document.createElement('button');
    btn.className = 'phase-btn';
    if (phase.id === AppState.currentPhase) btn.classList.add('active');
    else if (phaseIsDone(phase.id)) btn.classList.add('done');
    btn.textContent = phase.label;
    btn.onclick = () => switchPhase(phase.id);
    step.appendChild(btn);
    if (i < PHASES.length - 1) {
      const conn = document.createElement('div');
      conn.className = 'phase-connector';
      step.appendChild(conn);
    }
    nav.appendChild(step);
  });
  renderPhasePanel(AppState.currentPhase);
}

function switchPhase(phaseId) {
  AppState.currentPhase = phaseId;
  renderTimeline();
}

function renderPhasePanel(phaseId) {
  const panel = document.getElementById('phase-panel');
  switch(phaseId) {
    case 'priprava':  renderPripravaPanel(panel); break;
    case 'podanie':   renderPodaniePanel(panel);  break;
    case 'discovery': renderDiscoveryPanel(panel);break;
    case 'pretrial':  renderPretrialPanel(panel); break;
    case 'hearing':   renderHearingPanel(panel);  break;
  }
}

// ── Príprava panel ─────────────────────────────────────────
function renderPripravaPanel(panel) {
  const a = AppState.analysis;
  if (!a) { panel.innerHTML = '<p class="phase-desc">Analýza dokumentu sa načítava...</p>'; return; }

  panel.innerHTML = `
    <div class="section-header">
      <h2 class="section-title">📋 Príprava prípadu</h2>
    </div>
    <p class="phase-desc">${escapeHtml(a.zhrnutie || '')}</p>

    <div class="tabs">
      <button class="tab-btn active" onclick="switchTab(this,'tab-zhrnutie')">Zhrnutie</button>
      <button class="tab-btn" onclick="switchTab(this,'tab-rizika')">Riziká (${(a.rizika||[]).length})</button>
      <button class="tab-btn" onclick="switchTab(this,'tab-klauzuly')">Klauzuly (${(a.klucoveKlauzuly||[]).length})</button>
    </div>

    <div id="tab-zhrnutie" class="tab-content active">
      <div class="cards-grid">
        <div class="card">
          <div class="card-title">Typ dokumentu</div>
          <div class="card-body">${escapeHtml(a.typDokumentu || '')}</div>
        </div>
        <div class="card">
          <div class="card-title">Strany</div>
          <div class="card-body">${(a.strany||[]).map(s => escapeHtml(s)).join('<br>')}</div>
        </div>
        ${(a.otvoreneOtazky||[]).length ? `
        <div class="card">
          <div class="card-title">Otvorené otázky</div>
          <div class="card-body">${(a.otvoreneOtazky||[]).map(q => `• ${escapeHtml(q)}`).join('<br>')}</div>
        </div>` : ''}
      </div>
    </div>

    <div id="tab-rizika" class="tab-content">
      <div class="cards-grid">
        ${(a.rizika||[]).map(r => `
          <div class="card">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
              <span class="card-title">${escapeHtml(r.nazov)}</span>
              <span class="badge ${r.zavaznost==='kriticka'?'badge-danger':r.zavaznost==='stredna'?'badge-warning':'badge-accent'}">${r.zavaznost}</span>
            </div>
            <div class="card-body">${escapeHtml(r.popis)}</div>
          </div>`).join('')}
      </div>
    </div>

    <div id="tab-klauzuly" class="tab-content">
      <div class="cards-grid">
        ${(a.klucoveKlauzuly||[]).map(k => `
          <div class="card">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
              <span class="card-title">${escapeHtml(k.nazov)}</span>
              <span class="badge ${k.dolezitost==='vysoka'?'badge-danger':k.dolezitost==='stredna'?'badge-warning':'badge-accent'}">${k.dolezitost}</span>
            </div>
            <div class="card-body">${escapeHtml(k.popis)}</div>
          </div>`).join('')}
      </div>
    </div>

    <div class="actions-section">
      <div class="actions-title">Akcie</div>
      <div class="actions-grid">
        <button class="btn-action" onclick="runPripravaAction('predpisy')">📚 Nájdi predpisy</button>
        <button class="btn-action" onclick="runPripravaAction('rizika')">⚠️ Skontroluj riziká</button>
        <button class="btn-action" onclick="runPripravaAction('checklist')">✅ Vytvor checklist</button>
        <button class="btn-action" onclick="runPripravaAction('dokument')">📝 Navrhni ďalší dokument</button>
        <button class="btn-action danger" onclick="runPripravaAction('protistrana')">⚔️ Simuluj protistranu</button>
        <button class="btn-action" onclick="runPripravaAction('casePlan')">📋 Case Plan</button>
      </div>
    </div>`;
}

function switchTab(btn, tabId) {
  const panel = btn.closest('.phase-panel, .modal-body') || document;
  panel.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  panel.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById(tabId).classList.add('active');
}
```

- [ ] **Step 2: Test in browser — enter the Kúpna zmluva example, click "Inicializovať prípad" (with real API key), verify timeline with 5 phase buttons appears**

Verify: Príprava is highlighted in blue, tabs (Zhrnutie/Riziká/Klauzuly) switch correctly, risk cards show color badges.

- [ ] **Step 3: Commit**

```bash
git add app.js
git commit -m "feat: timeline render, phase switching, Príprava panel with analysis tabs and cards"
```

---

## Task 7: Actions for Fáza Príprava (predpisy, rizika, checklist, dokument, protistrana, casePlan)

**Files:**
- Modify: `app.js`

- [ ] **Step 1: Add `runPripravaAction` and `renderMarkdownModal` to `app.js`**

```javascript
// ── Markdown modal render ──────────────────────────────────
function renderMarkdownModal(markdown) {
  const html = marked.parse(markdown);
  showModalContent(html, AppState.lastReasoning);
}

// ── Príprava actions ───────────────────────────────────────
async function runPripravaAction(actionType) {
  const titles = {
    predpisy:   '📚 Relevantné predpisy',
    rizika:     '⚠️ Analýza rizík',
    checklist:  '✅ Checklist',
    dokument:   '📝 Návrh dokumentu',
    protistrana:'⚔️ Simulácia protistrany',
    casePlan:   '📋 Case Plan'
  };
  openModal(titles[actionType]);

  const action = async () => {
    const a = AppState.analysis;
    const doc = AppState.documentText;
    try {
      let raw;
      if (actionType === 'predpisy')    raw = await callEinfraAPI(SYSTEM_PREDPISY,    USER_PREDPISY(a));
      if (actionType === 'rizika')      raw = await callEinfraAPI(SYSTEM_RIZIKA,      USER_RIZIKA(doc, a));
      if (actionType === 'checklist')   raw = await callEinfraAPI(SYSTEM_CHECK,       USER_CHECK(a));
      if (actionType === 'dokument')    raw = await callEinfraAPI(SYSTEM_DOC,         USER_DOC(doc, a));
      if (actionType === 'protistrana') raw = await callEinfraAPI(SYSTEM_PROTISTRANA, USER_PROTISTRANA(doc, a));
      if (actionType === 'casePlan')    raw = await callEinfraAPI(SYSTEM_CASEPLAN,    USER_CASEPLAN(doc, a));

      const result = parseDeepseekResponse(raw);

      if (actionType === 'casePlan') {
        AppState.casePlan = result;
        AppState.phaseResults.priprava.casePlan = result;
        saveState();
        renderTimeline();
      } else {
        AppState.phaseResults.priprava[actionType] = result;
        saveState();
      }
      renderMarkdownModal(result);
    } catch(e) {
      showModalError(e.message);
    }
  };

  _currentModalAction = action;
  await action();
}
```

- [ ] **Step 2: Test in browser — click "Nájdi predpisy", verify modal opens with spinner, then Markdown content appears with collapsible reasoning panel**

- [ ] **Step 3: Test "⚔️ Simuluj protistranu" — verify the result is a Markdown table with 3 columns**

- [ ] **Step 4: Test "📋 Case Plan" — verify Markdown result appears and timeline badges don't break**

- [ ] **Step 5: Test "🔄 Regenerovať" button in modal — verify it re-runs the same action**

- [ ] **Step 6: Test "📋 Kopírovať" button — verify clipboard receives the text**

- [ ] **Step 7: Commit**

```bash
git add app.js
git commit -m "feat: Príprava actions — predpisy, rizika, checklist, dokument, protistrana, casePlan"
```

---

## Task 8: Fáza Podanie žaloby

**Files:**
- Modify: `app.js`

- [ ] **Step 1: Add `renderPodaniePanel` and `runPodanieAction` to `app.js`**

```javascript
// ── Podanie panel ──────────────────────────────────────────
function renderPodaniePanel(panel) {
  panel.innerHTML = `
    <div class="section-header">
      <h2 class="section-title">📄 Podanie žaloby</h2>
    </div>
    <p class="phase-desc">Formálne začatie súdneho konania. AI navrhne štruktúru žaloby a skontroluje, že pokrýva všetky riziká z Fázy Príprava.</p>
    <div class="actions-section">
      <div class="actions-title">Akcie</div>
      <div class="actions-grid">
        <button class="btn-action" onclick="runPodanieAction('zialoba')">📄 Navrhni žalobu</button>
        <button class="btn-action danger" onclick="runPodanieAction('protistrana')">⚔️ Simuluj vyjadrenie žalovaného</button>
      </div>
    </div>`;
}

async function runPodanieAction(actionType) {
  const titles = {
    zialoba:    '📄 Návrh žaloby',
    protistrana:'⚔️ Vyjadrenie žalovaného'
  };
  openModal(titles[actionType]);
  const ctx = getPhaseContext('podanie');

  const action = async () => {
    try {
      let raw;
      if (actionType === 'zialoba') {
        raw = await callEinfraAPI(SYSTEM_ZIALOBA, USER_ZIALOBA(ctx));
      }
      if (actionType === 'protistrana') {
        raw = await callEinfraAPI(SYSTEM_PROTISTRANA, USER_PROTISTRANA(AppState.documentText, AppState.analysis, ctx));
      }
      const result = parseDeepseekResponse(raw);
      AppState.phaseResults.podanie[actionType] = result;
      saveState();
      renderMarkdownModal(result);
    } catch(e) {
      showModalError(e.message);
    }
  };

  _currentModalAction = action;
  await action();
}
```

- [ ] **Step 2: Test in browser — switch to "Podanie" phase, click "Navrhni žalobu", verify modal shows a structured legal document**

- [ ] **Step 3: Verify after running an action the Podanie phase button gets green "done" styling after switching away and back**

- [ ] **Step 4: Commit**

```bash
git add app.js
git commit -m "feat: Podanie žaloby phase — žaloba draft and protistrana actions"
```

---

## Task 9: Fáza Discovery

**Files:**
- Modify: `app.js`

- [ ] **Step 1: Add `renderDiscoveryPanel` and `runDiscoveryAction` to `app.js`**

```javascript
// ── Discovery panel ────────────────────────────────────────
function renderDiscoveryPanel(panel) {
  panel.innerHTML = `
    <div class="section-header">
      <h2 class="section-title">🔍 Discovery</h2>
    </div>
    <p class="phase-desc">Zhromažďovanie dôkazov. AI navrhne zoznam dôkazov, identifikuje slabé miesta a odhadne postup protistrany.</p>
    <div class="actions-section">
      <div class="actions-title">Akcie</div>
      <div class="actions-grid">
        <button class="btn-action" onclick="runDiscoveryAction('discovery')">🔍 Navrhni zber dôkazov</button>
        <button class="btn-action danger" onclick="runDiscoveryAction('protistrana')">⚔️ Odhadni dôkazy protistrany</button>
      </div>
    </div>`;
}

async function runDiscoveryAction(actionType) {
  const titles = {
    discovery:  '🔍 Zber dôkazov',
    protistrana:'⚔️ Dôkazy protistrany'
  };
  openModal(titles[actionType]);
  const ctx = getPhaseContext('discovery');

  const action = async () => {
    try {
      let raw;
      if (actionType === 'discovery') {
        raw = await callEinfraAPI(SYSTEM_DISCOVERY, USER_DISCOVERY(ctx));
      }
      if (actionType === 'protistrana') {
        raw = await callEinfraAPI(SYSTEM_PROTISTRANA, USER_PROTISTRANA(AppState.documentText, AppState.analysis, ctx));
      }
      const result = parseDeepseekResponse(raw);
      AppState.phaseResults.discovery[actionType] = result;
      saveState();
      renderMarkdownModal(result);
    } catch(e) {
      showModalError(e.message);
    }
  };

  _currentModalAction = action;
  await action();
}
```

- [ ] **Step 2: Test in browser — switch to "Discovery", click "Navrhni zber dôkazov", verify Markdown output with evidence list**

- [ ] **Step 3: Commit**

```bash
git add app.js
git commit -m "feat: Discovery phase — evidence collection and protistrana actions"
```

---

## Task 10: Fáza Pre-trial

**Files:**
- Modify: `app.js`

- [ ] **Step 1: Add `renderPretrialPanel` and `runPretrialAction` to `app.js`**

```javascript
// ── Pre-trial panel ────────────────────────────────────────
function renderPretrialPanel(panel) {
  panel.innerHTML = `
    <div class="section-header">
      <h2 class="section-title">⚖️ Pre-trial</h2>
    </div>
    <p class="phase-desc">Predbežné pojednávanie. AI navrhne motions na podanie a vyhodnotí ich šancu na úspech.</p>
    <div class="actions-section">
      <div class="actions-title">Akcie</div>
      <div class="actions-grid">
        <button class="btn-action" onclick="runPretrialAction('pretrial')">⚖️ Navrhni motions</button>
        <button class="btn-action danger" onclick="runPretrialAction('protistrana')">⚔️ Simuluj motions protistrany</button>
      </div>
    </div>`;
}

async function runPretrialAction(actionType) {
  const titles = {
    pretrial:   '⚖️ Predbežné návrhy (Motions)',
    protistrana:'⚔️ Motions protistrany'
  };
  openModal(titles[actionType]);
  const ctx = getPhaseContext('pretrial');

  const action = async () => {
    try {
      let raw;
      if (actionType === 'pretrial') {
        raw = await callEinfraAPI(SYSTEM_PRETRIAL, USER_PRETRIAL(ctx));
      }
      if (actionType === 'protistrana') {
        raw = await callEinfraAPI(SYSTEM_PROTISTRANA, USER_PROTISTRANA(AppState.documentText, AppState.analysis, ctx));
      }
      const result = parseDeepseekResponse(raw);
      AppState.phaseResults.pretrial[actionType] = result;
      saveState();
      renderMarkdownModal(result);
    } catch(e) {
      showModalError(e.message);
    }
  };

  _currentModalAction = action;
  await action();
}
```

- [ ] **Step 2: Test in browser — switch to "Pre-trial", click "Navrhni motions", verify output includes probability percentages**

- [ ] **Step 3: Commit**

```bash
git add app.js
git commit -m "feat: Pre-trial phase — motions proposal and protistrana actions"
```

---

## Task 11: Fáza Hearing

**Files:**
- Modify: `app.js`

- [ ] **Step 1: Add `renderHearingPanel` and `runHearingAction` to `app.js`**

```javascript
// ── Hearing panel ──────────────────────────────────────────
function renderHearingPanel(panel) {
  panel.innerHTML = `
    <div class="section-header">
      <h2 class="section-title">🎤 Pojednávanie</h2>
    </div>
    <p class="phase-desc">Samotné súdne pojednávanie. Vložte transcript a AI analyzuje argumenty, navrhne protiargumenty a stratégiu.</p>
    <div class="hearing-transcript-section">
      <label for="hearing-textarea">Transcript pojednávania</label>
      <textarea id="hearing-textarea" class="doc-textarea" placeholder="Vložte zápisnicu alebo transcript z pojednávania..." style="min-height:120px">${escapeHtml(AppState.hearingTranscript)}</textarea>
      <button class="btn-ghost" style="margin-top:8px" onclick="saveHearingTranscript()">💾 Uložiť transcript</button>
    </div>
    <div id="hearing-warning" class="inline-warning" ${AppState.hearingTranscript ? 'hidden' : ''}>
      Pre analýzu pojednávania vložte transcript vyššie.
    </div>
    <div class="actions-section">
      <div class="actions-title">Akcie</div>
      <div class="actions-grid">
        <button class="btn-action" onclick="runHearingAction('hearing')">🎤 Analyzuj pojednávanie</button>
        <button class="btn-action danger" onclick="runHearingAction('protistrana')">⚔️ Simuluj protistranu</button>
      </div>
    </div>`;
}

function saveHearingTranscript() {
  AppState.hearingTranscript = document.getElementById('hearing-textarea').value.trim();
  saveState();
  const warning = document.getElementById('hearing-warning');
  if (warning) warning.hidden = !!AppState.hearingTranscript;
}

async function runHearingAction(actionType) {
  if (!AppState.hearingTranscript) {
    const warning = document.getElementById('hearing-warning');
    if (warning) { warning.hidden = false; warning.scrollIntoView({ behavior: 'smooth' }); }
    return;
  }
  const titles = {
    hearing:    '🎤 Analýza pojednávania',
    protistrana:'⚔️ Simulácia protistrany'
  };
  openModal(titles[actionType]);
  const ctx = getPhaseContext('hearing');

  const action = async () => {
    try {
      let raw;
      if (actionType === 'hearing') {
        raw = await callEinfraAPI(SYSTEM_HEARING, USER_HEARING(AppState.hearingTranscript, AppState.analysis));
      }
      if (actionType === 'protistrana') {
        raw = await callEinfraAPI(SYSTEM_PROTISTRANA, USER_PROTISTRANA(AppState.documentText, AppState.analysis, ctx));
      }
      const result = parseDeepseekResponse(raw);
      AppState.phaseResults.hearing[actionType] = result;
      saveState();
      renderMarkdownModal(result);
    } catch(e) {
      showModalError(e.message);
    }
  };

  _currentModalAction = action;
  await action();
}
```

- [ ] **Step 2: Test in browser — switch to "Hearing", click "Analyzuj pojednávanie" WITHOUT a transcript, verify inline warning appears (no modal opens)**

- [ ] **Step 3: Paste a sample transcript, click "💾 Uložiť transcript", verify warning disappears, then click "Analyzuj pojednávanie" — verify modal opens**

- [ ] **Step 4: Commit**

```bash
git add app.js
git commit -m "feat: Hearing phase — transcript textarea, hearing analysis, inline transcript warning"
```

---

## Task 12: Polish — transitions, spinner, saveState consistency

**Files:**
- Modify: `styles.css`
- Modify: `app.js`

- [ ] **Step 1: Add phase panel transition to `styles.css`**

Add at end of `styles.css`:

```css
/* ── Transitions ──────────────────────────────────────────── */
.phase-panel {
  animation: fadeIn 0.2s ease;
}

.phase-btn {
  transition: all 0.15s ease;
}

.btn-action {
  transition: border-color 0.15s, background 0.15s, transform 0.1s;
}
.btn-action:active { transform: scale(0.98); }
```

- [ ] **Step 2: Verify `saveState()` is called after every mutation — audit `app.js` for these call sites:**

Check that `saveState()` is called in: `handleAnalyze` (after `AppState.analysis = analysis`), `runPripravaAction` (after `AppState.phaseResults.priprava[actionType] = result`), `runPodanieAction`, `runDiscoveryAction`, `runPretrialAction`, `runHearingAction`, `saveHearingTranscript`.

If any are missing, add them.

- [ ] **Step 3: Verify localStorage round-trip — open app with a valid API key, analyze a document, refresh the page, verify API key and case name are restored**

- [ ] **Step 4: Commit**

```bash
git add styles.css app.js
git commit -m "polish: CSS transitions, verify saveState coverage across all actions"
```

---

## Task 13: Update CLAUDE.md

**Files:**
- Modify: `CLAUDE.md`

- [ ] **Step 1: Rewrite `CLAUDE.md` to reflect all decisions from the brainstorming session**

Replace the full content of `CLAUDE.md` with:

```markdown
# CODEXIS Case Pilot — CLAUDE.md

> Hackathon projekt pre AGRPDEV, máj 2026.
> 3 súbory (index.html + styles.css + app.js), žiadny backend, žiadny build tool.
> AI cez E-INFRA LLM API (OpenAI-compatible), model `deepseek-r1`.
> Hodnotí CTO firmy — video prezentácia + code review.

---

## 🎯 Čo budujeme

**CODEXIS Case Pilot** — AI-assisted legal workflow engine ako single-page aplikácia.

Právnik vytvorí prípad, pridá dokument, a AI ho sprevádza 5 fázami sporu cez vizuálnu timeline. Každá fáza má vlastnú AI funkcionalitu a Simuláciu protistrany. Reasoning model deepseek-r1 zobrazuje myšlienkový proces v collapsible paneli.

---

## 🗂 Štruktúra projektu

```
codexis-case-pilot/
├── index.html    ← HTML kostra, CDN imports, 3 div.screen sekcie
├── styles.css    ← design system, všetky komponenty
├── app.js        ← AppState, API, render, akcie
└── README.md
```

---

## 🧱 Tech Stack

| Vrstva | Technológia |
|---|---|
| Frontend | Vanilla HTML/CSS/JS |
| AI API | E-INFRA `https://llm.ai.e-infra.cz/v1` |
| Model | `deepseek-r1` |
| Ikony | Lucide Icons CDN |
| Markdown | Marked.js CDN |

**localStorage** s try/catch fallback (sandbox-safe).

---

## 🎨 Design System

```css
:root {
  --color-bg:       #0f1117;
  --color-surface:  #1a1d27;
  --color-surface2: #222536;
  --color-border:   rgba(255,255,255,0.08);
  --color-primary:  #4f8ef7;
  --color-accent:   #22c55e;
  --color-warning:  #f59e0b;
  --color-danger:   #ef4444;
  --color-text:     #e2e8f0;
  --color-muted:    #94a3b8;
  --font-body:      'Inter', sans-serif;
  --radius:         8px;
}
```

---

## ⚙️ AppState

```javascript
const AppState = {
  apiKey: '',
  caseName: '',
  documentText: '',
  analysis: null,
  casePlan: null,
  currentScreen: 'input',
  currentPhase: 'priprava',
  hearingTranscript: '',
  lastReasoning: '',       // <think> blok z deepseek-r1
  phaseResults: {
    priprava: {}, podanie: {}, discovery: {}, pretrial: {}, hearing: {}
  }
};
```

Persistované v localStorage: `apiKey`, `caseName`, `documentText`, `analysis`, `casePlan`, `hearingTranscript`, `phaseResults`.

---

## 🔄 deepseek-r1 `<think>` handling

```javascript
function parseDeepseekResponse(raw) {
  const thinkMatch = raw.match(/<think>([\s\S]*?)<\/think>/);
  AppState.lastReasoning = thinkMatch ? thinkMatch[1].trim() : '';
  return raw.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
}
```

Reasoning sa zobrazuje v `<details class="reasoning-panel">` pod každým AI výstupom.

---

## ⚖️ 5 Implementovaných fáz

| Fáza | Akcie |
|---|---|
| 📋 Príprava | Predpisy, Riziká, Checklist, Dokument, Protistrana, Case Plan |
| 📄 Podanie | Navrhni žalobu, Protistrana (vyjadrenie žalovaného) |
| 🔍 Discovery | Navrhni dôkazy, Protistrana (dôkazy protistrany) |
| ⚖️ Pre-trial | Navrhni motions, Protistrana (motions protistrany) |
| 🎤 Hearing | Analyzuj transcript, Protistrana — vyžaduje neprázdny transcript |

Fázy 6-8 nie sú implementované, v timeline sa nezobrazujú.

---

## 🤖 AI Prompty

Všetky prompty definované ako konštanty v `app.js` (riadky cca 1–120):
`SYSTEM_ANALYZE`, `USER_ANALYZE`, `SYSTEM_PREDPISY`, `USER_PREDPISY`, `SYSTEM_RIZIKA`, `USER_RIZIKA`, `SYSTEM_CHECK`, `USER_CHECK`, `SYSTEM_DOC`, `USER_DOC`, `SYSTEM_PROTISTRANA`, `USER_PROTISTRANA`, `SYSTEM_CASEPLAN`, `USER_CASEPLAN`, `SYSTEM_HEARING`, `USER_HEARING`, `SYSTEM_ZIALOBA`, `USER_ZIALOBA`, `SYSTEM_DISCOVERY`, `USER_DISCOVERY`, `SYSTEM_PRETRIAL`, `USER_PRETRIAL`.

---

## 🧪 Testovacie dokumenty

### Kúpna zmluva
```
KÚPNA ZMLUVA uzatvorená dňa 1. mája 2026 medzi:
Predávajúci: ABC s.r.o., IČO 12345678, so sídlom Praha 1
Kupujúci: Ján Novák, nar. 1.1.1985, bytom Brno

Predmet: Predávajúci predáva kupujúcemu notebook Dell XPS 15 za cenu 45 000 Kč.
Splatnosť do 14 dní od podpisu. Záruka 24 mesiacov.
Sankcie: Pri omeškaní platby 0,1% denne z dlžnej sumy.
Rozhodné právo: české právo, miestne príslušný súd v Prahe.
```

### Pracovná zmluva (problematická)
```
PRACOVNÁ ZMLUVA uzatvorená dňa 1. mája 2026
Zamestnávateľ: XYZ a.s., Praha
Zamestnanec: Jana Malá
Pracovná pozícia: vývojár softvéru
Mzda: 60 000 Kč/mesiac
Pracovný čas: podľa potreby zamestnávateľa
Dovolenka: zákonné minimum
Výpovedná doba: 6 mesiacov (zamestnávateľ), 1 mesiac (zamestnanec)
Zákaz konkurencie: 2 roky po skončení, bez kompenzácie
IP doložka: všetky diela vrátane tých mimo pracovného času patria zamestnávateľovi
```

---

## ✅ Definícia úspechu

- [ ] Zadám zmluvu → analýza v taboch (Zhrnutie / Riziká / Klauzuly)
- [ ] Každá akcia zobrazí Markdown výsledok + collapsible reasoning panel
- [ ] Case Plan → výsledok zostane po refresh
- [ ] Simuluj protistranu → tabuľka s 3 stĺpcami
- [ ] Fázy Podanie, Discovery, Pre-trial, Hearing — funkčné akcie
- [ ] Hearing bez transcriptu → inline warning, nie modal
- [ ] UI: tmavý design, modrá/zelená akcenty
- [ ] Kód čitateľný v 3 súboroch
```

- [ ] **Step 2: Commit**

```bash
git add CLAUDE.md
git commit -m "docs: update CLAUDE.md to reflect all brainstorming decisions — 3 files, 5 phases, deepseek-r1 reasoning"
```

---

## Task 14: Final verification checklist

- [ ] **Open `index.html` fresh (no state) — enter Kúpna zmluva example, add API key, click Inicializovať**
  - Expected: Timeline appears with 5 phase buttons, Príprava active in blue, analysis tabs visible

- [ ] **Click each tab (Zhrnutie, Riziká, Klauzuly) — verify content switches, badges show correct colors**
  - kriticka → red, stredna → orange, nizka/vysoka → green

- [ ] **Click "📋 Case Plan" — verify modal opens with spinner, then Markdown case plan appears, reasoning panel collapsible**

- [ ] **Click "⚔️ Simuluj protistranu" — verify 3-column Markdown table renders correctly**

- [ ] **Switch to Podanie → click "Navrhni žalobu" — verify structured legal document in modal**

- [ ] **Switch to Discovery → click "Navrhni zber dôkazov" — verify evidence list output**

- [ ] **Switch to Pre-trial → click "Navrhni motions" — verify motions with % probability**

- [ ] **Switch to Hearing → click "Analyzuj pojednávanie" WITHOUT transcript — verify inline warning, no modal**

- [ ] **Paste transcript text, save, click "Analyzuj pojednávanie" — verify modal with analysis**

- [ ] **Refresh page — verify API key, case name, analysis, and phaseResults are all restored from localStorage**

- [ ] **Final commit**

```bash
git add -A
git commit -m "feat: CODEXIS Case Pilot v1.0 — 5-phase legal workflow, deepseek-r1 reasoning panel, localStorage persistence"
```
