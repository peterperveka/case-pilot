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
