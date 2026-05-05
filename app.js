// CODEXIS Case Pilot — app.js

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
      apiKey:            AppState.apiKey,
      caseName:          AppState.caseName,
      documentText:      AppState.documentText,
      analysis:          AppState.analysis,
      casePlan:          AppState.casePlan,
      hearingTranscript: AppState.hearingTranscript,
      phaseResults:      AppState.phaseResults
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
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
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
  if (AppState.apiKey)       document.getElementById('api-key-input').value = AppState.apiKey;
  if (AppState.caseName)     document.getElementById('case-name-input').value = AppState.caseName;
  if (AppState.documentText) document.getElementById('document-textarea').value = AppState.documentText;

  document.getElementById('api-key-input').addEventListener('change', e => {
    AppState.apiKey = e.target.value.trim();
    saveState();
  });
}

// ── Analyze document ───────────────────────────────────────
async function handleAnalyze() {
  hideInputError();
  const apiKey  = document.getElementById('api-key-input').value.trim();
  const caseName = document.getElementById('case-name-input').value.trim();
  const docText  = document.getElementById('document-textarea').value.trim();

  if (!apiKey)  { showInputError('Zadajte E-INFRA API kľúč'); return; }
  if (!docText) { showInputError('Vložte text dokumentu'); return; }

  AppState.apiKey       = apiKey;
  AppState.caseName     = caseName || 'Nový prípad';
  AppState.documentText = docText;

  const btn = document.querySelector('#screen-input .btn-primary');
  btn.disabled = true;
  btn.textContent = '⏳ Analyzujem...';

  try {
    const raw     = await callEinfraAPI(SYSTEM_ANALYZE, USER_ANALYZE(docText));
    const cleaned = parseDeepseekResponse(raw)
      .replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
    const analysis = JSON.parse(cleaned);
    AppState.analysis     = analysis;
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

console.log('CODEXIS Case Pilot loaded');
