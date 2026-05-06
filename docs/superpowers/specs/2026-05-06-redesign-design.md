# CODEXIS Case Pilot — Redesign Spec

**Date:** 2026-05-06  
**Status:** Approved

---

## Overview

Replace the current 2-screen app (input + timeline) with a 5-screen guided workflow. The entry flow becomes a wizard that collects context (intake → document → conversational AI questions), then produces a case plan overview dashboard. Phase-specific AI tools are accessed from the dashboard rather than a free-navigation timeline.

---

## Screen Flow

```
[1 Intake] → [2 Document] → [3 Questions] → [4 Overview] → [5 Phase screen]
                                                               ↑____________↓ (back to Overview)
```

Progress indicator (steps 1–4) runs across the top of screens 1–4. Phase screens are outside the progress flow.

---

## Screen 1: Intake

- Sticky header: logo left, API key input + "Overiť kľúč" button right (same as current).
- Centered card:
  - Case name text input.
  - Case type dropdown: `Kúpna zmluva | Pracovná zmluva | Žaloba | Iné`.
  - "Začať prípad →" primary button.
- Validation: API key and case name required before proceeding.
- Persists: `apiKey`, `caseName`, `caseType` to localStorage.

---

## Screen 2: Document

- Progress step 2/4.
- Tab toggle: **Nahrať PDF** | **Vložiť text**.
- **PDF tab:**
  - Drag-and-drop zone + file picker button.
  - On file select: PDF.js (CDN) extracts text from all pages client-side.
  - Shows confirmation: filename + "X strán načítaných".
  - On extraction failure: inline error, user directed to text tab.
- **Text tab:**
  - Large textarea (current `doc-textarea` style), unchanged.
- Both modes write to `AppState.documentText`.
- "Pokračovať →" button: disabled until documentText is non-empty. On click: calls AI to generate first question → navigates to Screen 3.

---

## Screen 3: Questions (Conversational)

- Progress step 3/4.
- Layout: conversation history above (previous Q&A pairs styled as chat bubbles — AI question on left, user answer on right), current question + input below.
- **Flow:**
  1. First question arrives from the "Pokračovať" API call on Screen 2.
  2. User types answer → "Odpovedať" button (or Enter).
  3. Answer + question pushed to `AppState.qaHistory[]` as `{question, answer}`.
  4. New AI call with full document + qaHistory → returns `{question: "..."}` or `{done: true}`.
  5. If `done: true` or 5 exchanges reached: "Generovať prehľad" primary button appears.
- "Preskočiť otázky" ghost link skips directly to "Generovať prehľad".
- Persists: `qaHistory` to localStorage.

### AI prompt for questions

- **System:** AI is a legal intake assistant. Goal: identify gaps in the document context needed to build a solid case plan. Ask one focused question at a time. When enough context is gathered, return `{"done": true}`. Otherwise return `{"question": "..."}`. Respond only with valid JSON.
- **User:** Document text + case type + full qaHistory so far.

---

## Screen 4: Overview Dashboard

- Progress step 4/4. Header: case name + case type badge. "← Nový prípad" ghost button.
- **On first arrival:** triggers two parallel AI calls:
  1. Document analysis (existing `SYSTEM_ANALYZE` / `USER_ANALYZE`) → populates analysis JSON.
  2. Case plan (existing `SYSTEM_CASEPLAN` / `USER_CASEPLAN`) with qaHistory injected into context → populates casePlan markdown.
- Loading state covers both cards until both calls complete.

### Layout

- **Summary row (3 cards):** document type, parties, top risk (from analysis JSON).
- **Case plan section:** "Plán prípadu" heading + "Regenerovať" ghost button.
  - 5 phase cards in a 2-column grid (last card full-width if odd).
  - Each card: phase emoji + name, 2-sentence AI-generated description of what happens in that phase (extracted from casePlan markdown), "Otvoriť fázu →" button.
  - Phase cards where `phaseResults[id]` has any keys show a green ✓ badge.
- **Risks section:** top 3 risks from analysis as inline cards with severity badges.

### Regeneration

- "Regenerovať analýzu" re-runs both AI calls and overwrites analysis + casePlan.

---

## Screen 5: Phase Screens

One screen per phase (Príprava, Podanie, Discovery, Pre-trial, Hearing). Replaces the old phase panel inside the timeline screen.

- Header: "← Prehľad" back button + phase name + case name.
- No timeline nav — just phase content.
- **Action buttons:** identical to current (same labels, same prompts, same modal system).
- **Saved results:** below each action button, if a result exists in `phaseResults[phaseId][actionType]`, show a collapsible `<details>` panel with the rendered markdown — "Zobraziť výsledok" summary. Avoids needing to re-run just to see a prior result.
- **Regenerate:** each saved result panel has a "Regenerovať" ghost button that re-runs that specific action and updates the stored result.
- Modal system (loading, copy, regen) stays exactly as-is.

---

## AppState Changes

```javascript
const AppState = {
  apiKey: '',
  caseName: '',
  caseType: '',           // NEW
  documentText: '',
  qaHistory: [],          // NEW — [{question, answer}, ...]
  analysis: null,
  casePlan: null,
  currentScreen: 'intake',
  currentPhase: 'priprava',
  hearingTranscript: '',
  lastReasoning: '',
  phaseResults: {
    priprava: {}, podanie: {}, discovery: {}, pretrial: {}, hearing: {}
  }
};
```

localStorage persists: `apiKey`, `caseName`, `caseType`, `documentText`, `qaHistory`, `analysis`, `casePlan`, `hearingTranscript`, `phaseResults`.

---

## `getPhaseContext()` change

Inject `qaHistory` into the context string:

```javascript
if (AppState.qaHistory.length) {
  const qa = AppState.qaHistory.map(({question, answer}) =>
    `Q: ${question}\nA: ${answer}`).join('\n\n');
  ctx.push(`Kontext z úvodného pohovoru:\n${qa}`);
}
```

---

## New CDN dependency

```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
```

PDF.js worker configured inline:
```javascript
pdfjsLib.GlobalWorkerOptions.workerSrc =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
```

---

## What stays unchanged

- All existing AI prompt constants (`SYSTEM_ANALYZE`, `USER_RIZIKA`, etc.)
- `callEinfraAPI()` function
- `parseDeepseekResponse()` function
- Modal system (`openModal`, `closeModal`, `showModalContent`, `showModalError`)
- `renderMarkdownModal()`
- All phase action functions (`runPripravaAction`, `runPodanieAction`, etc.)
- Design system (CSS variables, colors, fonts, radius)
- localStorage try/catch pattern

---

## Files changed

- `index.html` — replace screen markup (Screens 1–5), add PDF.js CDN
- `styles.css` — add: progress bar, document upload zone, chat bubble styles, phase card grid, saved-result collapsible
- `app.js` — add: `caseType`/`qaHistory` state, questions AI prompt, PDF extraction, new screen renderers, inline result display; update `getPhaseContext()`
