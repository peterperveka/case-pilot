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
  if (!response.ok) {
    let detail = `${response.status} ${response.statusText}`;
    try {
      const errBody = await response.json();
      detail = errBody.error?.message || errBody.message || JSON.stringify(errBody);
    } catch(e) {}
    throw new Error(`API Error: ${detail}`);
  }
  const data = await response.json();
  return data.choices[0].message.content;
}

// ── API key test ───────────────────────────────────────────
async function testApiKey() {
  const apiKey = document.getElementById('api-key-input').value.trim();
  const statusEl = document.getElementById('api-status');
  const btn = document.getElementById('api-test-btn');
  if (!apiKey) { statusEl.textContent = '⚠️ Zadajte kľúč'; statusEl.style.color = 'var(--color-warning)'; return; }

  btn.disabled = true;
  btn.textContent = '...';
  statusEl.textContent = '';

  try {
    const response = await fetch('https://llm.ai.e-infra.cz/v1/models', {
      headers: { 'Authorization': `Bearer ${apiKey}` }
    });
    if (!response.ok) {
      let detail = response.status;
      try { const b = await response.json(); detail = b.error?.message || b.message || response.status; } catch(e) {}
      statusEl.textContent = `❌ ${detail}`;
      statusEl.style.color = 'var(--color-danger)';
      return;
    }
    const data = await response.json();
    const models = (data.data || []).map(m => m.id);
    AppState.apiKey = apiKey;
    saveState();
    statusEl.style.color = 'var(--color-accent)';
    statusEl.textContent = `✅ OK — modely: ${models.join(', ')}`;
  } catch(e) {
    statusEl.textContent = `❌ ${e.message}`;
    statusEl.style.color = 'var(--color-danger)';
  } finally {
    btn.disabled = false;
    btn.textContent = 'Overiť kľúč';
  }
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

// ── Phase definitions ──────────────────────────────────────
const PHASES = [
  { id: 'priprava',  label: '📋 Príprava'  },
  { id: 'podanie',   label: '📄 Podanie'   },
  { id: 'discovery', label: '🔍 Discovery' },
  { id: 'pretrial',  label: '⚖️ Pre-trial' },
  { id: 'hearing',   label: '🎤 Hearing'   }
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
    case 'priprava':  renderPripravaPanel(panel);  break;
    case 'podanie':   renderPodaniePanel(panel);   break;
    case 'discovery': renderDiscoveryPanel(panel); break;
    case 'pretrial':  renderPretrialPanel(panel);  break;
    case 'hearing':   renderHearingPanel(panel);   break;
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
              <span class="badge ${r.zavaznost==='kriticka'?'badge-danger':r.zavaznost==='stredna'?'badge-warning':'badge-accent'}">${escapeHtml(r.zavaznost)}</span>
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
              <span class="badge ${k.dolezitost==='vysoka'?'badge-danger':k.dolezitost==='stredna'?'badge-warning':'badge-accent'}">${escapeHtml(k.dolezitost)}</span>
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
  const container = btn.closest('.phase-panel') || btn.closest('.modal-body') || document;
  container.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  container.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById(tabId).classList.add('active');
}

// ── Markdown modal render ──────────────────────────────────
function renderMarkdownModal(markdown) {
  const html = marked.parse(markdown);
  showModalContent(html, AppState.lastReasoning);
}

// ── Príprava actions ───────────────────────────────────────
async function runPripravaAction(actionType) {
  const titles = {
    predpisy:    '📚 Relevantné predpisy',
    rizika:      '⚠️ Analýza rizík',
    checklist:   '✅ Checklist',
    dokument:    '📝 Návrh dokumentu',
    protistrana: '⚔️ Simulácia protistrany',
    casePlan:    '📋 Case Plan'
  };
  openModal(titles[actionType]);

  const action = async () => {
    const a   = AppState.analysis;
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
    zialoba:     '📄 Návrh žaloby',
    protistrana: '⚔️ Vyjadrenie žalovaného'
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
    discovery:   '🔍 Zber dôkazov',
    protistrana: '⚔️ Dôkazy protistrany'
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
    pretrial:    '⚖️ Predbežné návrhy (Motions)',
    protistrana: '⚔️ Motions protistrany'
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
    hearing:     '🎤 Analýza pojednávania',
    protistrana: '⚔️ Simulácia protistrany'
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

console.log('CODEXIS Case Pilot loaded');
