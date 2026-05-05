---
name: CODEXIS Case Pilot — bulletproof CLAUDE.md design
description: Validated design for the updated CLAUDE.md — decisions from brainstorming session 2026-05-05
type: project
---

# CODEXIS Case Pilot — CLAUDE.md Design Spec

> Hackathon projekt pre AGRPDEV, máj 2026.
> Hodnotí CTO firmy — video prezentácia + code review.

---

## Kľúčové rozhodnutia (brainstorming 2026-05-05)

| # | Otázka | Rozhodnutie |
|---|--------|-------------|
| 1 | `<think>` tagy z deepseek-r1 | Zobraziť v collapsible "🧠 AI reasoning" paneli |
| 2 | Timeline pred vygenerovaním Case Planu | Case Plan sa generuje automaticky pri kliknutí na akciu |
| 3 | Stav fáz po prepnutí | Persistovaný v `localStorage` (try/catch fallback) |
| 4 | Demo mode | Nie — video prezentácia, kontrolované podmienky |
| 5 | Štruktúra súborov | 3 súbory: `index.html` + `app.js` + `styles.css` |
| 6 | Počet implementovaných fáz | 5 plne funkčných (Príprava, Podanie, Discovery, Pre-trial, Hearing) |

---

## Sekcia 1 — Štruktúra projektu a Tech Stack

```
codexis-case-pilot/
├── index.html        ← kostra, CDN imports, div.screen sekcie
├── styles.css        ← celý design system, komponenty, animácie
├── app.js            ← všetka logika: AppState, API, render, akcie
└── README.md
```

### Tech Stack

| Vrstva | Technológia | Dôvod |
|---|---|---|
| Frontend | Vanilla HTML/CSS/JS | Žiadne build kroky, okamžité spustenie |
| AI API | E-INFRA LLM API `https://llm.ai.e-infra.cz/v1` | Prístup cez MUNI konto, OpenAI-compatible |
| Model | `deepseek-r1` | Reasoning model, `<think>` tagy zobrazené v UI |
| Ikony | Lucide Icons CDN | Ľahké SVG ikony, konzistentné |
| Markdown render | Marked.js CDN | AI výstupy sú v Markdown |

### Nové oproti pôvodnému plánu

| Nové | Dôvod |
|---|---|
| `<think>` tag parser | deepseek-r1 vracia reasoning pred JSON/Markdown |
| Reasoning panel (collapsible) | Zobrazenie AI uvažovania — vizuálne zaujímavé pre CTO |
| localStorage s try/catch | Persisting phase results, API key — sandbox-safe |
| 3 súbory namiesto 1 | Čitateľnosť kódu pri code review |

---

## Sekcia 2 — AppState, localStorage a `<think>` handling

```javascript
const AppState = {
  apiKey: '',
  caseName: '',
  documentText: '',
  analysis: null,
  casePlan: null,           // pole fáz vygenerovaných AI
  currentScreen: 'input',
  currentPhase: 'priprava',
  hearingTranscript: '',
  lastReasoning: '',        // posledný <think> blok pre reasoning panel

  // výsledky každej fázy — persistované v localStorage
  phaseResults: {
    priprava:  {},          // { predpisy, rizika, checklist, dokument, protistrana, casePlan }
    podanie:   {},
    discovery: {},
    pretrial:  {},
    hearing:   {}
  }
};
```

### localStorage wrapper

```javascript
function saveState() {
  try {
    localStorage.setItem('codexis_state', JSON.stringify({
      apiKey: AppState.apiKey,
      caseName: AppState.caseName,
      documentText: AppState.documentText,
      analysis: AppState.analysis,
      casePlan: AppState.casePlan,
      hearingTranscript: AppState.hearingTranscript,
      phaseResults: AppState.phaseResults
    }));
  } catch(e) { /* sandbox fallback — session only */ }
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem('codexis_state') || '{}');
    Object.assign(AppState, saved);
  } catch(e) {}
}
```

### `<think>` parser

```javascript
function parseDeepseekResponse(raw) {
  const thinkMatch = raw.match(/<think>([\s\S]*?)<\/think>/);
  AppState.lastReasoning = thinkMatch ? thinkMatch[1].trim() : '';
  return raw.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
}
```

### Reasoning panel (HTML)

```html
<details class="reasoning-panel">
  <summary>🧠 AI reasoning</summary>
  <pre class="reasoning-content"><!-- AppState.lastReasoning --></pre>
</details>
```

---

## Sekcia 3 — UI Layout

### Design System (nezmenený)

```css
:root {
  --color-bg:        #0f1117;
  --color-surface:   #1a1d27;
  --color-surface2:  #222536;
  --color-border:    rgba(255,255,255,0.08);
  --color-primary:   #4f8ef7;
  --color-accent:    #22c55e;
  --color-warning:   #f59e0b;
  --color-danger:    #ef4444;
  --color-text:      #e2e8f0;
  --color-muted:     #94a3b8;
  --font-body:       'Inter', sans-serif;
  --radius:          8px;
}
```

### Timeline — 5 pevných fáz

```
[✅ Príprava]──[🔄 Podanie]──[📦 Discovery]──[⚖️ Pre-trial]──[🎤 Hearing]
```

Stavy badge:
- `pending` — šedá, čaká
- `active` — modrá, aktuálna
- `done` — zelená, má výsledky v `phaseResults`

### Modal výstupu (rozšírený)

```
┌────────────────────────────────────────┐
│  [X]  Simulácia protistrany            │
├────────────────────────────────────────┤
│  AI Markdown výstup (marked.js)        │
│                                        │
│  ▶ 🧠 AI reasoning  ← collapsible     │
│                                        │
│  [Kopírovať]  [Regenerovať]            │
└────────────────────────────────────────┘
```

### Fáza Hearing — navyše textarea

```
┌── Aktívna fáza: Pojednávanie ────────┐
│  Transcript pojednávania:            │
│  ┌──────────────────────────────┐    │
│  │  textarea                    │    │
│  └──────────────────────────────┘    │
│  [💾 Uložiť transcript]              │
│                                      │
│  AKCIE: [Analyzuj hearing] [⚔️ ...]  │
└──────────────────────────────────────┘
```

### Case Plan akcia — flow

1. Kliknutie → loading v modali
2. Volanie API (`SYSTEM_CASEPLAN` prompt)
3. Výsledok → `AppState.casePlan` + `phaseResults.priprava.casePlan` + `saveState()`
4. Render Markdown v modali + aktualizácia timeline badges

---

## Sekcia 4 — 5 Fáz

### Fáza 1 — Príprava prípadu ✅
Akcie: Nájdi predpisy, Skontroluj riziká, Vytvor checklist, Navrhni dokument, Simuluj protistranu, Case Plan

### Fáza 2 — Podanie žaloby ✅
- Prompt navrhne štruktúru a obsah žaloby
- Kontext: `getPhaseContext('podanie')`
- Simulácia protistrany: Vyjadrenie žalovaného

### Fáza 3 — Discovery ✅
- Prompt navrhne zoznam dôkazov a identifikuje slabé miesta
- Kontext: `getPhaseContext('discovery')`
- Simulácia protistrany: Odhad dôkazov protistrany

### Fáza 4 — Pre-trial ✅ (nová)
- Akcie: Navrhni motions, Vyhodnoť šance na úspech, Simuluj protistranu
- Input: automaticky z `getPhaseContext('pretrial')` — žiadny extra textarea
- Simulácia protistrany: Predbežné návrhy protistrany

### Fáza 5 — Hearing ✅ (nová)
- Navyše: textarea pre transcript (uložený do `AppState.hearingTranscript` + localStorage)
- Akcie: Analyzuj hearing, Simuluj protistranu
- `runAction('hearing')` vyžaduje neprázdny transcript — inline warning ak chýba

### Propagácia kontextu

```javascript
function getPhaseContext(phaseId) {
  const ctx = [];
  if (AppState.analysis) ctx.push(`Analýza: ${JSON.stringify(AppState.analysis)}`);
  if (AppState.phaseResults.priprava.casePlan) ctx.push(`Case Plan: ${AppState.phaseResults.priprava.casePlan}`);
  // + výsledky predchádzajúcich fáz podľa phaseId
  return ctx.join('\n\n');
}
```

**Fázy 6-8** (Rozsudok, Odvolanie, Výkon) — nie sú implementované, nezobrazujú sa v timeline.

---

## Sekcia 5 — Build Order

**Fáza 1 — Kostra**
1. `index.html` — 3 `div.screen`, CDN imports (Lucide, Marked.js, Inter font)
2. `styles.css` — design tokeny, button, card, badge, modal, reasoning-panel, timeline
3. `app.js` — `AppState`, `loadState()`, `saveState()`, `showScreen()`

**Fáza 2 — API layer**
4. `callEinfraAPI()` s error handlingom
5. `parseDeepseekResponse()` — `<think>` stripping + `AppState.lastReasoning`
6. Loading states, error display, reasoning panel render helper

**Fáza 3 — Príprava prípadu**
7. Screen vstupu — textarea, API key input, príklady na klik, `loadState()` pri init
8. `analyzeDocument()` — volanie API, JSON parsing, uloženie do localStorage
9. Render analýzy — taby (Zhrnutie / Riziká / Klauzuly), karty s badge závažnosti
10. 4 základné akcie + reasoning panel v každom modali
11. Simulácia protistrany — Markdown tabuľka
12. Case Plan — generuje sa pri kliknutí, aktualizuje timeline badges

**Fáza 4 — Podanie + Discovery**
13. Fáza Podanie — žaloba prompt, kontext z `getPhaseContext()`
14. Fáza Discovery — dôkazy prompt, kontext propagácia

**Fáza 5 — Pre-trial + Hearing**
15. Fáza Pre-trial — motions prompt, šance na úspech
16. Fáza Hearing — transcript textarea + `runAction('hearing')`, inline warning ak prázdny
17. Simulácia protistrany pre Pre-trial aj Hearing

**Fáza 6 — Polish**
18. Copy button pre každý výstup
19. CSS transitions, loading spinner animácia
20. `saveState()` po každej akcii, overenie konzistencie localStorage
21. Finálny kód review pred nahraním na GitHub

---

## AI Prompty

Prompty 5.1–5.8 z pôvodného CLAUDE.md zostávajú identické. Výstup každého volania prechádza cez `parseDeepseekResponse()` pred renderovaním.

**Nový prompt — 5.9 Pre-trial motions** (chýbal v pôvodnom pláne):

**SYSTEM:**
```
Si procesný právny stratég špecializovaný na predbežné návrhy (motions) v českom a slovenskom práve.
```

**USER:**
```
Na základe celej doterajšej dokumentácie prípadu navrhni predbežné návrhy (motions) ktoré má zmysel podať pred pojednávaním.
Pre každý návrh uveď: názov, právny základ, odporúčaný obsah, odhadovanú pravdepodobnosť úspechu (%).
Formátuj ako Markdown: ## Odporúčané návrhy, ## Rizikové návrhy (nízka šanca), ## Stratégia.
Kontext prípadu: {{phaseContext}}
```

---

## Testovacie dokumenty (nezmenené)

Kúpna zmluva a Pracovná zmluva zostávajú rovnaké — overené na prezentáciu.

---

## Definícia úspechu

- [ ] Zadám zmluvu → Inicializovať → analýza v taboch (Zhrnutie / Riziká / Klauzuly)
- [ ] Každá akcia zobrazí výsledok + collapsible reasoning panel
- [ ] Case Plan → timeline badges sa aktualizujú, výsledok zostane po refresh
- [ ] Simuluj protistranu → Markdown tabuľka s 3 stĺpcami
- [ ] Fázy Podanie, Discovery, Pre-trial, Hearing — každá má funkčné akcie
- [ ] Hearing vyžaduje transcript — bez neho inline warning
- [ ] UI vyzerá profesionálne (tmavý design, modrá/zelená)
- [ ] Kód čitateľný v 3 súboroch — CTO sa ľahko orientuje
