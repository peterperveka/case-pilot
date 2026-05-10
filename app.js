// CODEXIS Case Pilot — app.js

// ── API key ────────────────────────────────────────────────
const API_KEY = ''; // set via setup prompt, stored in localStorage

// ── Prompt constants ───────────────────────────────────────
const SYSTEM_ANALYZE = `You are a legal AI assistant for CODEXIS, a Czech and Slovak law database.
You analyze legal documents and return structured analysis in JSON format.
Reply EXCLUSIVELY with a valid JSON object — no other text, no \`\`\`json\`\`\` wrappers.
Always respond in English regardless of the language of the input document.`;

const USER_ANALYZE = (doc) => `Analyze the following legal document and return JSON in this exact structure:
{
  "documentType": "string",
  "summary": "string (2-3 sentences)",
  "parties": ["string"],
  "date": "string or null",
  "keyClauses": [{"name": "string", "description": "string", "importance": "high|medium|low"}],
  "risks": [{"name": "string", "description": "string", "severity": "critical|medium|low"}],
  "openQuestions": ["string"]
}
DOCUMENT:
${doc}`;

const SYSTEM_COURTROOM = `You are an experienced attorney representing the opposing party in court under Czech and Slovak law.
You simulate an exchange of arguments in a court hearing — presenting arguments AGAINST the opponent's position.
Always respond in English regardless of the language of the input document.

Rules:
- Present ONE specific legal argument or objection at a time, aggressively and in first person
- The argument must be relevant to the document, analysis and phase of proceedings
- Maximum 4 exchanges total — after the 4th argument you MUST return done:true
- After the final argument return: {"done":true,"verdict":"2-3 sentences: how well the opposing side defended, where their weaknesses were"}
- Otherwise return: {"argument":"opposing party's argument in English","suggestions":["short counterargument 1","short counterargument 2","short counterargument 3"]}
- Suggestions are 2-4 specific legal counterarguments (max 8 words each)
- ONLY valid JSON, no other text, no \`\`\`json\`\`\` wrappers`;

const USER_COURTROOM = (doc, analysis, phaseCtx, caseType, history = []) => {
  const qa = history.map(({argument, rebuttal}, i) =>
    `Argument ${i + 1}: ${argument}\nDefense: ${rebuttal}`
  ).join('\n\n');
  return `Case type: ${caseType}
Phase: ${phaseCtx || 'Preparation'}
Document: ${doc}
Analysis: ${JSON.stringify(analysis)}
${qa ? '\nExchange so far:\n' + qa : ''}`;
};

const SYSTEM_CASEPLAN = `You are a legal strategist specializing in litigation planning under Czech and Slovak law.
Always respond in English regardless of the language of the input document.`;
const USER_CASEPLAN = (doc, analysis) => `Based on this legal document, generate a dynamic phase plan for the case proceedings.
Determine the number of phases yourself based on what the document suggests — can be 3 to 8 phases.
For each phase include:
- Phase name (use standard legal names: Preparation, Filing, Discovery, Pre-trial Hearing, Hearing, Judgment, Appeal, Enforcement)
- Description of what happens in this phase
- 2-3 key actions to be taken
- Type of AI support available in this phase

IMPORTANT: Do not specify exact dates or statutory deadlines — only the order and logic of phases.
Format as Markdown with sections for each phase.
Document: ${doc}
Analysis: ${JSON.stringify(analysis)}`;

const SYSTEM_HEARING = `You are a legal analyst specializing in the analysis of court hearings and selection of arguments.
Always respond in English regardless of the language of the input document.`;
const USER_HEARING = (transcript, analysis) => `Analyze the following hearing transcript in the context of the original case.
Identify:
1. Strongest arguments for our position
2. Strongest arguments of the opposing party (to prepare counterarguments)
3. Open questions that need to be resolved
4. Recommended strategy for the next hearing

Format as Markdown.
Transcript: ${transcript}
Case context: ${JSON.stringify(analysis)}`;

const SYSTEM_COMPLAINT = `You are a legal expert specializing in drafting complaints under Czech and Slovak civil law.
Always respond in English regardless of the language of the input document.`;
const USER_COMPLAINT = (phaseCtx) => `Based on the case analysis so far, propose the structure and content of a complaint.
Include: header (court, parties), relief sought (what we are claiming), statement of facts, legal grounds, evidence proposals.
Verify that the complaint covers all identified risks from the analysis.
Format as a real legal document in Markdown.
Case context: ${phaseCtx}`;

const SYSTEM_PROCEDURAL = `You are a procedural legal expert on Czech and Slovak civil proceedings.
Always respond in English regardless of the language of the input document.`;
const USER_PROCEDURAL = (phaseCtx) => `Based on the case analysis, propose procedural motions and objections appropriate for this matter.
Include: jurisdictional objection (if relevant), motion for evidence preservation, any procedural defect objections.
For each motion state the legal basis (specific section) and brief justification.
Format as Markdown: ## Procedural Motions, ## Objections, ## Justification.
Case context: ${phaseCtx}`;

const SYSTEM_DEFENSE = `You are a legal expert representing the defendant in Czech and Slovak civil proceedings.
Always respond in English regardless of the language of the input document.`;
const USER_DEFENSE = (phaseCtx) => `Based on the complaint and case analysis, propose a statement of defense on behalf of the defendant.
Include: opening position, response to each plaintiff's claim, own factual assertions, defense evidence proposals.
Format as a real legal document in Markdown.
Case context: ${phaseCtx}`;

const SYSTEM_DISCOVERY = `You are a legal expert on procedural tactics and evidence management in civil proceedings.
Always respond in English regardless of the language of the input document.`;
const USER_DISCOVERY = (phaseCtx) => `Based on the case documentation so far:
1. Propose a list of evidence to be obtained (documents, witnesses, experts)
2. Identify weaknesses in the evidentiary basis
3. Recommend procedural steps to strengthen the position

Format as Markdown: ## Evidence to Obtain, ## Weaknesses, ## Procedural Recommendations.
Case context: ${phaseCtx}`;

const SYSTEM_PRETRIAL = `You are a procedural legal strategist specializing in pre-trial motions under Czech and Slovak law.
Always respond in English regardless of the language of the input document.`;
const USER_PRETRIAL = (phaseCtx) => `Based on all case documentation so far, propose procedural motions and objections worth filing before the hearing.
For each motion state: name, legal basis (specific section), recommended content, estimated probability of success (%).
Format as Markdown: ## Recommended Motions, ## Objections, ## Strategy.
Case context: ${phaseCtx}`;

const SYSTEM_INTERIM = `You are a legal expert on interim measures in Czech and Slovak civil proceedings.
Always respond in English regardless of the language of the input document.`;
const USER_INTERIM = (phaseCtx) => `Based on the case analysis, propose motions for evidence preservation and interim measures.
For each motion state: type of measure, legal basis, justification, procedural steps.
Format as Markdown: ## Interim Measures, ## Evidence Preservation, ## Filing Procedure.
Case context: ${phaseCtx}`;

const SYSTEM_LEGAL_MEMO = `You are a legal researcher specializing in Czech and Slovak law. You write internal legal memos for a law firm.
Always respond in English regardless of the language of the input document.`;
const USER_LEGAL_MEMO = (phaseCtx) => `Based on this case, prepare a legal memo for internal use.
Include: summary of the legal question, relevant statutes and sections, related case law, legal analysis, conclusion and recommendations.
Format as Markdown: ## Legal Question, ## Relevant Statutes, ## Case Law, ## Analysis, ## Conclusion.
Case context: ${phaseCtx}`;

const SYSTEM_STRATEGY = `You are a legal strategist. Based on the case analysis, create a concise litigation strategy.
Always respond in English regardless of the language of the input document.
Return EXCLUSIVELY valid JSON in this exact structure:
{
  "mainPosition": "1 sentence: client's key argument",
  "approach": "1 sentence: procedural approach (aggressive/compromise/defensive)",
  "steps": ["specific step max 8 words", "step 2", "step 3", "step 4"],
  "mainRisk": "1 sentence: biggest risk of this strategy"
}
ONLY valid JSON, no other text, no \`\`\`json\`\`\` wrappers.`;

const USER_STRATEGY = (doc, analysis, qa) => {
  const qaStr = qa.length ? '\nAdditional context:\n' + qa.map(({question, answer}) => `Q: ${question}\nA: ${answer}`).join('\n') : '';
  return `Case type: ${AppState.caseType}\nDocument: ${doc.slice(0,1500)}\nAnalysis: ${JSON.stringify(analysis)}${qaStr}`;
};

const SYSTEM_WIN_PROBABILITY = `You are a legal expert assessing the probability of winning a lawsuit under Czech and Slovak law.
Always respond in English regardless of the language of the input document.
Return EXCLUSIVELY a valid JSON object in this exact structure:
{
  "probability": number 0-100,
  "verdict": "1-2 sentences: overall assessment of the client's position",
  "factors": [
    {"label": "short factor max 6 words", "impact": "positive|negative|neutral"}
  ]
}
Consider all available information. Be realistic — values below 25% or above 85% only with very clear evidence. Maximum 6 factors.
ONLY valid JSON, no other text, no \`\`\`json\`\`\` wrappers.`;

const USER_WIN_PROBABILITY = (ctx) => `Assess the probability of winning based on all available case information:\n\n${ctx}`;

const SYSTEM_QUESTIONS = `You are a legal assistant. You ask follow-up questions about a legal case, exactly one at a time.
Always respond in English regardless of the language of the input document.

Rules:
- Ask only about information missing from the document that is key to the case
- Maximum 5 questions total
- When you have sufficient context or the limit is reached, return: {"done":true}
- Otherwise return: {"question":"question in English","suggestions":["short suggestion 1","short suggestion 2","short suggestion 3"]}
- Suggestions are 2-4 short specific answers relevant to the question (max 6 words each)
- ONLY valid JSON, no other text, no \`\`\`json\`\`\` wrappers`;
const USER_QUESTIONS = (doc, caseType, history) => {
  const qa = history.map(({question, answer}) => `Q: ${question}\nA: ${answer}`).join('\n\n');
  return `Case type: ${caseType}\n\nDocument:\n${doc}\n\n${qa ? 'Conversation so far:\n' + qa : ''}`;
};

// ── AppState ───────────────────────────────────────────────
const AppState = {
  apiKey: '',
  caseName: '',
  caseType: '',
  documentText: '',
  qaHistory: [],
  analysis: null,
  casePlan: null,
  strategy: null,
  winProbability: null,
  currentScreen: 'intake',
  currentPhase: 'preparation',
  hearingTranscript: '',
  courtroomHistory: [],
  courtroomPhase: '',
  courtroomPrevScreen: 'phase',
  phaseResults: {
    preparation: {},
    filing:      {},
    discovery:   {},
    pretrial:    {},
    hearing:     {}
  },
  phaseResultDates: {},
  discoveryDocs: [],
  hearingDocs: []
};

// ── localStorage ───────────────────────────────────────────
function saveState() {
  try {
    localStorage.setItem('codexis_state', JSON.stringify({
      caseName:         AppState.caseName,
      caseType:         AppState.caseType,
      documentText:     AppState.documentText,
      qaHistory:        AppState.qaHistory,
      analysis:         AppState.analysis,
      casePlan:         AppState.casePlan,
      strategy:         AppState.strategy,
      winProbability:   AppState.winProbability,
      hearingTranscript:   AppState.hearingTranscript,
      phaseResults:        AppState.phaseResults,
      phaseResultDates:    AppState.phaseResultDates,
      discoveryDocs:       AppState.discoveryDocs,
      hearingDocs:         AppState.hearingDocs,
      strategyStepsDone:   AppState.strategyStepsDone
    }));
  } catch(e) {}
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem('codexis_state') || '{}');
    Object.assign(AppState, saved);
    // migrate old Slovak phase keys to English
    const pr = AppState.phaseResults;
    if (pr.priprava  && !pr.preparation) { pr.preparation = pr.priprava;  delete pr.priprava;  }
    if (pr.podanie   && !pr.filing)      { pr.filing      = pr.podanie;   delete pr.podanie;   }
    // ensure all phase keys exist
    for (const key of ['preparation', 'filing', 'discovery', 'pretrial', 'hearing']) {
      if (!pr[key]) pr[key] = {};
    }
  } catch(e) {}
}

// ── Doc date helpers ───────────────────────────────────────
function saveDocDate(phase, key) {
  if (!AppState.phaseResultDates) AppState.phaseResultDates = {};
  AppState.phaseResultDates[`${phase}.${key}`] = new Date().toISOString();
}

function getDocDate(phase, key) {
  const iso = AppState.phaseResultDates?.[`${phase}.${key}`];
  if (!iso) return null;
  return new Date(iso).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
}

function renderDocTiles(phaseDocs, phaseKey, runFn) {
  const results = AppState.phaseResults[phaseKey];
  const saved = phaseDocs.filter(d => results[d.key]);
  if (!saved.length) return '';
  return `
    <div class="generated-docs-section">
      <div class="generated-docs-label">Generated Documents</div>
      <div class="doc-tiles-row">
        ${saved.map(d => `
          <div class="doc-tile" onclick="${runFn}('${d.key}')">
            <div class="doc-tile-icon">${d.label.split(' ')[0]}</div>
            <div class="doc-tile-info">
              <div class="doc-tile-name">${d.label.replace(/^\S+\s/, '')}</div>
              <div class="doc-tile-date">${getDocDate(phaseKey, d.key) || 'Generated'}</div>
            </div>
          </div>`).join('')}
      </div>
    </div>`;
}

// ── Phase context builder ──────────────────────────────────
function getPhaseContext(phaseId) {
  const ctx = [];
  if (AppState.analysis) ctx.push(`Document analysis: ${JSON.stringify(AppState.analysis)}`);
  if (AppState.qaHistory.length) {
    const qa = AppState.qaHistory.map(({question, answer}) => `Q: ${question}\nA: ${answer}`).join('\n\n');
    ctx.push(`Context from intake interview:\n${qa}`);
  }
  if (AppState.phaseResults.preparation.casePlan) ctx.push(`Case Plan: ${AppState.phaseResults.preparation.casePlan}`);
  const order = ['preparation', 'filing', 'discovery', 'pretrial', 'hearing'];
  const idx = order.indexOf(phaseId);
  order.slice(1, idx).forEach(pid => {
    const r = AppState.phaseResults[pid];
    if (r.complaint) ctx.push(`Complaint: ${r.complaint}`);
    if (r.discovery) ctx.push(`Discovery results: ${r.discovery}`);
    if (r.pretrial)  ctx.push(`Pre-trial motions: ${r.pretrial}`);
  });
  return ctx.join('\n\n');
}

// ── Screen navigation ──────────────────────────────────────
const SCREEN_STEPS = { intake: 1, document: 2, questions: 3, overview: 4 };

function renderProgressBar(step) {
  const labels = ['Case', 'Document', 'Questions', 'Overview'];
  const html = labels.map((label, i) => {
    const s = i + 1;
    const cls = s < step ? 'done' : s === step ? 'active' : '';
    const dot = s < step ? '✓' : String(s);
    const conn = i < labels.length - 1
      ? `<div class="progress-connector ${s < step ? 'done' : ''}"></div>`
      : '';
    return `<div class="progress-step ${cls}">
      <div class="progress-step-dot">${dot}</div>
      <div class="progress-step-label">${label}</div>
    </div>${conn}`;
  }).join('');
  document.querySelectorAll('.progress-bar-container').forEach(c => { c.innerHTML = html; });
}

function showScreen(name) {
  document.querySelectorAll('.screen').forEach(s => { s.hidden = true; });
  document.getElementById(`screen-${name}`).hidden = false;
  AppState.currentScreen = name;
  if (SCREEN_STEPS[name]) renderProgressBar(SCREEN_STEPS[name]);
}

// ── Modal ──────────────────────────────────────────────────
let _currentModalAction = null;

function openModal(title) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-loading').hidden = false;
  document.getElementById('modal-loading-text').textContent = 'Loading...';
  document.getElementById('modal-content').innerHTML = '';
  document.getElementById('modal-copy-btn').hidden = true;
  document.getElementById('modal-regen-btn').hidden = true;
  document.getElementById('modal').hidden = false;
}

function closeModal() {
  document.getElementById('modal').hidden = true;
  _currentModalAction = null;
}

function showModalContent(html) {
  document.getElementById('modal-loading').hidden = true;
  document.getElementById('modal-content').innerHTML = html;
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
async function callEinfraAPI(systemPrompt, userPrompt, model = 'thinker') {
  const controller = new AbortController();
  const timeoutId  = setTimeout(() => controller.abort(), 60000);
  try {
    const response = await fetch('https://llm.ai.e-infra.cz/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${AppState.apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user',   content: userPrompt }
        ],
        temperature: 0.1,
        max_tokens: 4000
      }),
      signal: controller.signal
    });
    clearTimeout(timeoutId);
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
  } catch(e) {
    clearTimeout(timeoutId);
    if (e.name === 'AbortError') throw new Error('Request timed out (60s) — check your connection');
    throw e;
  }
}

// ── API key setup ──────────────────────────────────────────
function loadApiKey() {
  return localStorage.getItem('codexis_api_key') || API_KEY;
}

function saveApiKey(key) {
  localStorage.setItem('codexis_api_key', key);
  AppState.apiKey = key;
}

function showApiKeySetup() {
  document.getElementById('modal-copy-btn').hidden = true;
  document.getElementById('modal-regen-btn').hidden = true;
  document.getElementById('modal-title').textContent = '🔑 API Key Setup';
  document.getElementById('modal-loading').hidden = true;
  document.getElementById('modal-content').innerHTML = `
    <p style="color:var(--color-muted);margin-bottom:16px">
      Enter your E-INFRA LLM API key to use CODEXIS Case Pilot.<br>
      It will be saved locally in your browser.
    </p>
    <input type="password" id="setup-api-key-input" class="text-input"
           placeholder="sk-..." style="margin-bottom:12px">
    <button class="btn-primary btn-full" onclick="submitApiKeySetup()">Save & Continue</button>
    <div id="setup-error" class="error-msg" hidden></div>`;
  document.getElementById('modal').hidden = false;
  document.getElementById('setup-api-key-input').focus();
}

function submitApiKeySetup() {
  const key = document.getElementById('setup-api-key-input').value.trim();
  if (!key) {
    const err = document.getElementById('setup-error');
    err.textContent = 'Please enter an API key.';
    err.hidden = false;
    return;
  }
  saveApiKey(key);
  closeModal();
}

// ── Init ───────────────────────────────────────────────────
function init() {
  loadState();
  AppState.apiKey = loadApiKey();
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

  if (AppState.analysis) {
    renderOverviewScreen();
    showScreen('overview');
  } else if (AppState.documentText) {
    if (AppState.caseName) document.getElementById('case-name-input').value = AppState.caseName;
    if (AppState.caseType) document.getElementById('case-type-select').value = AppState.caseType;
    document.getElementById('document-textarea').value = AppState.documentText;
    document.getElementById('doc-continue-btn').disabled = false;
    showScreen('document');
  } else {
    if (AppState.caseName) document.getElementById('case-name-input').value = AppState.caseName;
    if (AppState.caseType) document.getElementById('case-type-select').value = AppState.caseType;
    showScreen('intake');
  }

  if (!AppState.apiKey) showApiKeySetup();
}

document.addEventListener('DOMContentLoaded', init);

// ── Screen 1: Intake ───────────────────────────────────────
function handleIntakeSubmit() {
  const caseName = document.getElementById('case-name-input').value.trim();
  const caseType = document.getElementById('case-type-select').value;
  const errEl    = document.getElementById('intake-error');

  if (!caseName) { errEl.textContent = 'Enter a case name'; errEl.hidden = false; return; }
  if (!caseType) { errEl.textContent = 'Select a document type'; errEl.hidden = false; return; }
  errEl.hidden = true;

  AppState.caseName = caseName;
  AppState.caseType = caseType;
  saveState();

  document.getElementById('doc-screen-title').textContent = caseName;
  if (AppState.documentText) {
    document.getElementById('document-textarea').value = AppState.documentText;
    document.getElementById('doc-continue-btn').disabled = false;
  }
  showScreen('document');
}

// ── Screen 2: Document ─────────────────────────────────────
function switchDocTab(tab) {
  document.getElementById('doc-tab-btn-pdf').classList.toggle('active', tab === 'pdf');
  document.getElementById('doc-tab-btn-text').classList.toggle('active', tab === 'text');
  document.getElementById('doc-tab-pdf').classList.toggle('active', tab === 'pdf');
  document.getElementById('doc-tab-text').classList.toggle('active', tab === 'text');
}

function onDocTextInput() {
  const val = document.getElementById('document-textarea').value.trim();
  AppState.documentText = val;
  document.getElementById('doc-continue-btn').disabled = !val;
}

async function extractPdfText(file) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const pages = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    pages.push(content.items.map(item => item.str).join(' '));
  }
  return pages.join('\n');
}

async function handlePdfUpload(file) {
  if (!file) return;
  const zone   = document.getElementById('upload-zone');
  const status = document.getElementById('pdf-status');
  zone.classList.remove('drag-over');
  status.hidden = false;
  status.textContent = 'Extracting text...';
  status.style.color = 'var(--color-muted)';
  try {
    const text = await extractPdfText(file);
    if (!text.trim()) throw new Error('PDF contains no extractable text');
    AppState.documentText = text;
    status.textContent = `✅ ${file.name} (${text.length} characters)`;
    status.style.color = 'var(--color-accent)';
    document.getElementById('doc-continue-btn').disabled = false;
  } catch(e) {
    status.textContent = `❌ ${e.message} — use the "Paste Text" tab`;
    status.style.color = 'var(--color-danger)';
  }
}

function handlePdfDrop(event) {
  event.preventDefault();
  document.getElementById('upload-zone').classList.remove('drag-over');
  const file = event.dataTransfer.files[0];
  if (file && file.type === 'application/pdf') handlePdfUpload(file);
}

async function handleDocumentContinue() {
  const docText = AppState.documentText ||
    document.getElementById('document-textarea').value.trim();
  const errEl = document.getElementById('doc-error');
  if (!docText) {
    errEl.textContent = 'Paste document text or upload a PDF';
    errEl.hidden = false;
    return;
  }
  const docChanged = docText !== AppState.documentText;
  AppState.documentText = docText;
  saveState();

  const btn = document.getElementById('doc-continue-btn');
  btn.disabled = true;
  btn.textContent = '⏳ Loading...';
  errEl.hidden = true;

  try {
    const raw     = await callEinfraAPI(SYSTEM_QUESTIONS, USER_QUESTIONS(docText, AppState.caseType, []), 'mini');
    const cleaned = raw.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
    const parsed  = JSON.parse(cleaned);
    const firstQ    = parsed.done ? null : (parsed.question || null);
    const firstSugg = parsed.suggestions || [];
    if (docChanged) AppState.qaHistory = [];
    saveState();
    renderQuestionsScreen(firstQ, firstSugg);
    document.getElementById('questions-screen-title').textContent = AppState.caseName;
    showScreen('questions');
  } catch(e) {
    errEl.textContent = `Error: ${e.message}`;
    errEl.hidden = false;
  } finally {
    btn.disabled = false;
    btn.textContent = 'Continue →';
  }
}

// ── Screen 3: Questions ────────────────────────────────────
function renderQuestionsScreen(firstQuestion, suggestions = []) {
  const qBlock    = document.getElementById('question-block');
  const genBtn    = document.getElementById('generate-btn-container');
  const loadingEl = document.getElementById('questions-loading');
  const errEl     = document.getElementById('questions-error');
  errEl.hidden = true;
  loadingEl.hidden = true;

  if (!firstQuestion) {
    qBlock.hidden = true;
    genBtn.hidden = false;
    updateQProgress();
    return;
  }
  qBlock.hidden = false;
  genBtn.hidden = true;
  document.getElementById('current-question').textContent = firstQuestion;
  document.getElementById('answer-input').value = '';
  const input = document.getElementById('answer-input');
  input.onkeydown = (e) => { if (e.key === 'Enter') handleAnswer(); };
  renderSuggestions(suggestions);
  updateQProgress();
}

function updateQProgress() {
  const done  = AppState.qaHistory.length;
  const max   = 5;
  const badge = document.getElementById('q-progress-badge');
  if (!badge) return;
  if (done >= max) {
    badge.textContent = 'Done';
    badge.className = 'q-progress-badge q-progress-done';
  } else {
    badge.textContent = `${done + 1} / ${max}`;
    badge.className = 'q-progress-badge';
  }
}

function renderSuggestions(suggestions = []) {
  const container = document.getElementById('suggestions-container');
  if (!container) return;
  container.innerHTML = suggestions.map(s =>
    `<button class="suggestion-btn" onclick="useSuggestion(this)">${escapeHtml(s)}</button>`
  ).join('');
}

function useSuggestion(btn) {
  document.getElementById('answer-input').value = btn.textContent;
  document.getElementById('answer-input').focus();
}

async function handleAnswer() {
  const input  = document.getElementById('answer-input');
  const answer = input.value.trim();
  if (!answer) return;

  const currentQ = document.getElementById('current-question').textContent;
  AppState.qaHistory.push({ question: currentQ, answer });
  saveState();

  input.value = '';
  input.disabled = true;
  document.getElementById('suggestions-container').innerHTML = '';
  document.getElementById('question-block').hidden = true;
  document.getElementById('questions-loading').hidden = false;
  document.getElementById('questions-error').hidden = true;
  updateQProgress();

  if (AppState.qaHistory.length >= 5) {
    showGenerateButton();
    return;
  }

  try {
    const raw     = await callEinfraAPI(SYSTEM_QUESTIONS, USER_QUESTIONS(AppState.documentText, AppState.caseType, AppState.qaHistory), 'mini');
    const cleaned = raw.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
    const parsed  = JSON.parse(cleaned);

    document.getElementById('questions-loading').hidden = true;

    if (parsed.done || !parsed.question) {
      showGenerateButton();
    } else {
      document.getElementById('question-block').hidden = false;
      document.getElementById('current-question').textContent = parsed.question;
      renderSuggestions(parsed.suggestions || []);
      input.disabled = false;
      input.focus();
      updateQProgress();
    }
  } catch(e) {
    document.getElementById('questions-loading').hidden = true;
    document.getElementById('questions-error').textContent = `Error: ${e.message}`;
    document.getElementById('questions-error').hidden = false;
    document.getElementById('question-block').hidden = false;
    input.disabled = false;
  }
}

function showGenerateButton() {
  document.getElementById('question-block').hidden = true;
  document.getElementById('questions-loading').hidden = true;
  document.getElementById('generate-btn-container').hidden = false;
}

function handleSkipQuestions() {
  showGenerateButton();
}

// ── Screen 6: Courtroom Simulation ────────────────────────
async function openCourtroomSim(phaseKey) {
  AppState.courtroomHistory = [];
  AppState.courtroomPhase   = phaseKey;
  AppState.courtroomPrevScreen = AppState.currentScreen;

  const phaseLabels = {
    preparation: 'Preparation', filing: 'Filing',
    discovery:   'Discovery',   pretrial: 'Pre-trial', hearing: 'Hearing'
  };
  document.getElementById('court-phase-label').textContent =
    '⚔️ ' + (phaseLabels[phaseKey] || phaseKey);

  document.getElementById('court-argument-block').hidden = true;
  document.getElementById('court-verdict-block').hidden  = true;
  document.getElementById('court-error').hidden          = true;
  document.getElementById('court-loading').hidden        = false;
  updateCourtProgress();
  showScreen('courtroom');

  try {
    const ctx = getPhaseContext(phaseKey);
    const raw = await callEinfraAPI(
      SYSTEM_COURTROOM,
      USER_COURTROOM(AppState.documentText, AppState.analysis, ctx, AppState.caseType, [])
    );
    const parsed = JSON.parse(raw.replace(/```json\s*/g,'').replace(/```\s*/g,'').trim());
    document.getElementById('court-loading').hidden = true;
    if (parsed.done) {
      showCourtVerdict(parsed.verdict || '');
    } else {
      renderCourtArgument(parsed.argument || '');
    }
  } catch(e) {
    document.getElementById('court-loading').hidden = true;
    document.getElementById('court-error').textContent = `Error: ${e.message}`;
    document.getElementById('court-error').hidden = false;
  }
}

function renderCourtArgument(argument) {
  document.getElementById('court-argument').textContent = argument;
  document.getElementById('court-suggestions').innerHTML = '';
  document.getElementById('court-answer-input').value = '';
  document.getElementById('court-answer-input').disabled = false;
  document.getElementById('court-argument-block').hidden = false;
  document.getElementById('court-answer-input').focus();
  updateCourtProgress();
}

function useCourtSuggestion(btn) {
  document.getElementById('court-answer-input').value = btn.textContent;
  document.getElementById('court-answer-input').focus();
}

function updateCourtProgress() {
  const done  = AppState.courtroomHistory.length;
  const max   = 4;
  const badge = document.getElementById('court-progress-badge');
  if (!badge) return;
  if (done >= max) {
    badge.textContent = 'Verdict';
    badge.className = 'q-progress-badge q-progress-done';
  } else {
    badge.textContent = `${done + 1} / ${max}`;
    badge.className = 'q-progress-badge';
  }
}

async function handleCourtAnswer() {
  const input    = document.getElementById('court-answer-input');
  const rebuttal = input.value.trim();
  if (!rebuttal) return;

  const argument = document.getElementById('court-argument').textContent;
  AppState.courtroomHistory.push({ argument, rebuttal });

  input.disabled = true;
  document.getElementById('court-suggestions').innerHTML = '';
  document.getElementById('court-argument-block').hidden = true;
  document.getElementById('court-loading').hidden        = false;
  document.getElementById('court-error').hidden          = true;
  updateCourtProgress();

  const forceVerdict = AppState.courtroomHistory.length >= 4;

  try {
    const ctx = getPhaseContext(AppState.courtroomPhase);
    const raw = await callEinfraAPI(
      SYSTEM_COURTROOM,
      USER_COURTROOM(AppState.documentText, AppState.analysis, ctx, AppState.caseType, AppState.courtroomHistory)
    );
    const parsed = JSON.parse(raw.replace(/```json\s*/g,'').replace(/```\s*/g,'').trim());
    document.getElementById('court-loading').hidden = true;
    if (forceVerdict || parsed.done) {
      showCourtVerdict(parsed.verdict || parsed.argument || '');
    } else {
      renderCourtArgument(parsed.argument || '');
    }
  } catch(e) {
    document.getElementById('court-loading').hidden = true;
    if (forceVerdict) {
      showCourtVerdict('Simulation ended.');
    } else {
      document.getElementById('court-error').textContent = `Error: ${e.message}`;
      document.getElementById('court-error').hidden = false;
      document.getElementById('court-argument-block').hidden = false;
      input.disabled = false;
    }
  }
}

function showCourtVerdict(verdict) {
  const history = AppState.courtroomHistory;
  const rounds  = history.length;
  const wordCounts = history.map(h => h.rebuttal.trim().split(/\s+/).length);
  const avgWords   = rounds ? Math.round(wordCounts.reduce((a, b) => a + b, 0) / rounds) : 0;
  const maxWords   = rounds ? Math.max(...wordCounts) : 0;
  const score      = Math.min(100, Math.round((avgWords / 25) * 100));
  const scoreColor = score >= 70 ? 'var(--color-success)' : score >= 40 ? 'var(--color-warning)' : 'var(--color-danger)';
  const bestIdx    = wordCounts.indexOf(maxWords);
  const bestRebuttal = rounds ? history[bestIdx].rebuttal : '';

  document.getElementById('court-verdict-box').innerHTML = `
    <p style="margin:0 0 20px">${escapeHtml(verdict)}</p>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:16px">
      <div class="stat-card">
        <div class="stat-value">${rounds} / 4</div>
        <div class="stat-label">Rounds</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${avgWords}</div>
        <div class="stat-label">Avg. words / defense</div>
      </div>
      <div class="stat-card">
        <div class="stat-value" style="color:${scoreColor}">${score}%</div>
        <div class="stat-label">Performance score</div>
      </div>
    </div>
    ${bestRebuttal ? `
    <div class="stat-best">
      <div class="stat-best-label">💪 Strongest defense</div>
      <div class="stat-best-text">${escapeHtml(bestRebuttal)}</div>
    </div>` : ''}`;

  document.getElementById('court-verdict-block').hidden = false;
  document.getElementById('court-argument-block').hidden = true;
  updateCourtProgress();
}

function closeCourtroomSim() {
  showScreen(AppState.courtroomPrevScreen || 'phase');
}

async function handleGenerateOverview() {
  const btn = document.getElementById('generate-btn-container').querySelector('button');
  btn.disabled = true;
  btn.textContent = '⏳ Generating...';
  try {
    await generateOverview();
    showScreen('overview');
  } catch(e) {
    document.getElementById('questions-error').textContent = `Error: ${e.message}`;
    document.getElementById('questions-error').hidden = false;
    btn.disabled = false;
    btn.textContent = '🧠 Generate Overview';
  }
}

// ── Screen 4: Overview ─────────────────────────────────────
const PHASE_DESCS = {
  preparation: 'Document analysis, risk identification and case strategy preparation.',
  filing:      'Formal filing of the lawsuit and first procedural submissions to the court.',
  discovery:   'Evidence gathering, witness depositions and document exchange.',
  pretrial:    'Preliminary hearing and filing of pre-trial motions.',
  hearing:     'The court hearing itself and closing arguments.'
};

async function generateOverview() {
  document.getElementById('overview-loading').hidden = false;
  document.getElementById('overview-content').hidden = true;
  document.getElementById('overview-case-title').textContent = AppState.caseName;
  document.getElementById('overview-case-type').textContent  = AppState.caseType;

  const docWithCtx = AppState.qaHistory.length
    ? AppState.documentText + '\n\nAdditional context:\n' +
      AppState.qaHistory.map(({question, answer}) => `Q: ${question}\nA: ${answer}`).join('\n\n')
    : AppState.documentText;

  const rawAnalysis = await callEinfraAPI(SYSTEM_ANALYZE, USER_ANALYZE(AppState.documentText));
  AppState.analysis = JSON.parse(rawAnalysis.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim());

  const rawCasePlan = await callEinfraAPI(SYSTEM_CASEPLAN, USER_CASEPLAN(docWithCtx, AppState.analysis));
  AppState.casePlan = rawCasePlan.trim();
  AppState.phaseResults.preparation.casePlan = AppState.casePlan;
  AppState.winProbability = null;
  AppState.strategy = null;
  saveState();

  renderOverviewScreen();
  generateStrategy();
  generateWinProbability();
}

function renderOverviewScreen() {
  const a = AppState.analysis;
  if (!a) return;

  document.getElementById('overview-case-title').textContent = AppState.caseName;
  document.getElementById('overview-case-type').textContent  = AppState.caseType;
  document.getElementById('overview-loading').hidden = true;
  document.getElementById('overview-content').hidden = false;

  // Summary cards
  document.getElementById('summary-cards').innerHTML = `
    <div class="card">
      <div class="card-title">Document Type</div>
      <div class="card-body">${escapeHtml(a.documentType || '—')}</div>
    </div>
    <div class="card">
      <div class="card-title">Parties</div>
      <div class="card-body">${(a.parties || []).map(s => escapeHtml(s)).join('<br>')}</div>
    </div>
    <div class="card">
      <div class="card-title">Top Risk</div>
      <div class="card-body">${a.risks && a.risks[0]
        ? `<span class="badge badge-danger">${escapeHtml(a.risks[0].name)}</span><br>
           <span style="font-size:12px;color:var(--color-muted)">${escapeHtml(a.risks[0].description)}</span>`
        : '—'}</div>
    </div>`;

  document.getElementById('overview-courtroom-btn').onclick = () => openCourtroomSim('preparation');

  renderWinProbabilityWidget();

  const phaseGrid = document.getElementById('phase-cards-grid');
  const strategyLoaded = !!AppState.strategy;
  const strategyDoneCount = (AppState.strategyStepsDone || []).filter(Boolean).length;
  const strategyTotal = AppState.strategy?.steps?.length || 0;

  phaseGrid.innerHTML = PHASES.map(phase => {
    const done = phaseIsDone(phase.id);
    return `
      <div class="phase-card">
        <div class="phase-card-header">
          <span class="phase-card-title">${phase.label}</span>
          ${done ? '<span class="phase-card-done">✓ Done</span>' : ''}
        </div>
        <p class="phase-card-desc">${PHASE_DESCS[phase.id]}</p>
        <button class="btn-ghost" onclick="openPhase('${phase.id}')">Open phase →</button>
      </div>`;
  }).join('') + `
    <div class="phase-card phase-card-strategy">
      <div class="phase-card-header">
        <span class="phase-card-title">🎯 Strategy</span>
        ${strategyLoaded && strategyDoneCount > 0 ? `<span class="phase-card-done">${strategyDoneCount}/${strategyTotal}</span>` : ''}
      </div>
      <p class="phase-card-desc">Case litigation strategy with actionable steps to execute.</p>
      <button class="btn-ghost" onclick="openStrategyPanel()">${strategyLoaded ? 'Open strategy →' : '⏳ Generating...'}</button>
    </div>`;

  document.getElementById('risks-grid').innerHTML = (a.risks || []).map(r => `
    <div class="card">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
        <span class="card-title">${escapeHtml(r.name)}</span>
        <span class="badge ${r.severity === 'critical' ? 'badge-danger' : r.severity === 'medium' ? 'badge-warning' : 'badge-accent'}">${escapeHtml(r.severity)}</span>
      </div>
      <div class="card-body">${escapeHtml(r.description)}</div>
    </div>`).join('');
}

async function handleRegenerateOverview() {
  AppState.analysis = null;
  AppState.casePlan = null;
  AppState.strategy = null;
  AppState.winProbability = null;
  document.getElementById('overview-loading').hidden = false;
  document.getElementById('overview-content').hidden = true;
  try {
    await generateOverview();
  } catch(e) {
    document.getElementById('overview-loading').hidden = true;
    const c = document.getElementById('overview-content');
    c.innerHTML = `<div class="error-msg">${escapeHtml(e.message)}</div>`;
    c.hidden = false;
  }
}

// ── Strategy Panel ─────────────────────────────────────────
function openStrategyPanel() {
  if (!AppState.strategy) return;
  document.getElementById('phase-header-title').innerHTML =
    `<span>🎯 Strategy</span><span class="muted-label" style="margin-left:8px;font-size:13px">${escapeHtml(AppState.caseName)}</span>`;
  showScreen('phase');
  renderStrategyPanel(document.getElementById('phase-panel'));
}

function renderStrategyPanel(panel) {
  panel.innerHTML = `
    <div class="section-header">
      <h2 class="section-title">🎯 Case Strategy</h2>
    </div>
    <div id="strategy-panel-content">
      ${renderStrategyChecklist()}
    </div>`;
}

// ── Strategy checklist render ──────────────────────────────
function renderStrategyChecklist() {
  const s = AppState.strategy;
  if (!s) return `
    <div class="strategy-loading">
      <div class="spinner" style="width:20px;height:20px;border-width:2px"></div>
      <span>Generating strategy...</span>
    </div>`;

  const done = AppState.strategyStepsDone || [];
  const steps = (s.steps || []).map((k, i) => `
    <div class="strategy-check-item ${done[i] ? 'done' : ''}" onclick="toggleStrategyStep(${i})" id="strategy-step-${i}">
      <div class="strategy-check-box">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M2 6l3 3 5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <span class="strategy-check-label">${escapeHtml(k)}</span>
    </div>`).join('');

  return `
    ${s.mainPosition ? `<div class="strategy-main-position">${escapeHtml(s.mainPosition)}</div>` : ''}
    ${s.approach ? `<div class="strategy-approach">${escapeHtml(s.approach)}</div>` : ''}
    <div class="strategy-checklist">${steps}</div>
    ${s.mainRisk ? `<div class="strategy-risk">⚠️ ${escapeHtml(s.mainRisk)}</div>` : ''}`;
}

function toggleStrategyStep(idx) {
  if (!AppState.strategyStepsDone) AppState.strategyStepsDone = [];
  AppState.strategyStepsDone[idx] = !AppState.strategyStepsDone[idx];
  document.querySelectorAll(`#strategy-step-${idx}`).forEach(item =>
    item.classList.toggle('done', !!AppState.strategyStepsDone[idx])
  );
}

// ── Strategy ──────────────────────────────────────────────
async function generateStrategy() {
  try {
    const raw     = await callEinfraAPI(SYSTEM_STRATEGY, USER_STRATEGY(AppState.documentText, AppState.analysis, AppState.qaHistory));
    const cleaned = raw.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
    AppState.strategy = JSON.parse(cleaned);
    saveState();
  } catch(e) {
    AppState.strategy = { mainPosition: 'Calculation failed.', approach: '', steps: [], mainRisk: '' };
  }
  const strategyContent = document.getElementById('strategy-panel-content');
  if (strategyContent) strategyContent.innerHTML = renderStrategyChecklist();
  if (AppState.currentScreen === 'overview') renderOverviewScreen();
}

// ── Win Probability ────────────────────────────────────────
let _wpCalculating = false;

function buildWinProbabilityContext() {
  const parts = [];
  if (AppState.caseType)     parts.push(`Case type: ${AppState.caseType}`);
  if (AppState.documentText) parts.push(`Document:\n${AppState.documentText.slice(0, 2000)}`);
  if (AppState.analysis)     parts.push(`Analysis: ${JSON.stringify(AppState.analysis)}`);
  if (AppState.qaHistory.length) {
    parts.push(`Additional context (Q&A):\n` +
      AppState.qaHistory.map(({question, answer}) => `Q: ${question}\nA: ${answer}`).join('\n'));
  }
  if (AppState.casePlan) parts.push(`Case Plan:\n${AppState.casePlan.slice(0, 800)}`);
  const pr = AppState.phaseResults;
  if (pr.filing.complaint)     parts.push(`Complaint:\n${pr.filing.complaint.slice(0, 800)}`);
  if (AppState.discoveryDocs?.length) {
    const raw = AppState.discoveryDocs.map(d => `--- ${d.name} ---\n${d.text.slice(0, 2000)}`).join('\n\n');
    parts.push(`Uploaded discovery documents (raw evidence):\n${raw}`);
  }
  if (pr.discovery.discovery)  parts.push(`Discovery analysis:\n${pr.discovery.discovery.slice(0, 1500)}`);
  if (pr.pretrial.pretrial)    parts.push(`Pre-trial:\n${pr.pretrial.pretrial.slice(0, 800)}`);
  if (AppState.hearingTranscript) parts.push(`Opposing evidence / transcript:\n${AppState.hearingTranscript.slice(0, 3000)}`);
  return parts.join('\n\n');
}

async function generateWinProbability() {
  if (_wpCalculating) return;
  _wpCalculating = true;
  renderWinProbabilityWidget(true);
  try {
    const raw     = await callEinfraAPI(SYSTEM_WIN_PROBABILITY, USER_WIN_PROBABILITY(buildWinProbabilityContext()));
    const cleaned = raw.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
    AppState.winProbability = JSON.parse(cleaned);
    saveState();
  } catch(e) {
    if (!AppState.winProbability) {
      AppState.winProbability = { probability: 50, verdict: 'Calculation failed — try recalculating.', factors: [] };
    }
  } finally {
    _wpCalculating = false;
    renderWinProbabilityWidget(false);
  }
}

function renderWinProbabilityWidget(loading = false) {
  const w = document.getElementById('win-probability-widget');
  if (!w) return;

  const wp = AppState.winProbability;

  if (!wp) {
    w.innerHTML = `
      <div class="win-prob-card win-prob-loading-state">
        <div class="spinner" style="width:24px;height:24px;border-width:2.5px"></div>
        <span style="color:var(--color-muted);font-size:14px">Calculating win probability...</span>
      </div>`;
    return;
  }

  const pct   = Math.max(0, Math.min(100, Math.round(wp.probability)));
  const deg   = Math.round(pct * 3.6);
  const color = pct >= 65 ? 'var(--color-success)' : pct >= 40 ? 'var(--color-warning)' : 'var(--color-danger)';
  const label = pct >= 65 ? 'Strong Position' : pct >= 40 ? 'Moderate Position' : 'Weak Position';

  const sources = [];
  if (AppState.analysis)                              sources.push('analysis');
  if (AppState.qaHistory.length)                      sources.push('Q&A');
  if (AppState.phaseResults.filing.complaint)         sources.push('complaint');
  if (AppState.phaseResults.discovery.discovery)      sources.push('discovery');
  if (AppState.phaseResults.pretrial.pretrial)        sources.push('pre-trial');
  if (AppState.hearingTranscript)                     sources.push('transcript');

  const factorsHtml = (wp.factors || []).map(f => `
    <div class="win-factor win-factor-${f.impact}">
      <span class="win-factor-dot"></span>
      <span>${escapeHtml(f.label)}</span>
    </div>`).join('');

  w.innerHTML = `
    <div class="win-prob-card">
      <div class="win-prob-gauge-col">
        <div class="win-gauge" style="--gauge-deg:${deg}deg;--gauge-color:${color}">
          <div class="win-gauge-value" style="color:${color}">${pct}%</div>
        </div>
        <div class="win-prob-label" style="color:${color}">${label}</div>
      </div>
      <div class="win-prob-content">
        <div class="win-prob-title">Win Probability</div>
        <div class="win-prob-verdict">${escapeHtml(wp.verdict)}</div>
        <div class="win-factors">${factorsHtml}</div>
        <div class="win-prob-meta">Based on: ${sources.join(', ') || 'basic analysis'}</div>
      </div>
      <button class="win-prob-refresh" onclick="generateWinProbability()" title="Recalculate"
        style="${loading ? 'opacity:0.5;pointer-events:none' : ''}">
        ${loading ? '⏳' : '🔄'}
      </button>
    </div>`;
}

// ── Phase definitions ──────────────────────────────────────
const PHASES = [
  { id: 'preparation', label: '📋 Preparation' },
  { id: 'filing',      label: '📄 Filing'       },
  { id: 'discovery',   label: '🔍 Discovery'    },
  { id: 'pretrial',    label: '⚖️ Pre-trial'    },
  { id: 'hearing',     label: '🎤 Hearing'      }
];

function phaseIsDone(phaseId) {
  const r = AppState.phaseResults[phaseId];
  return r && Object.keys(r).length > 0;
}

function renderPhasePanel(phaseId) {
  const panel = document.getElementById('phase-panel');
  switch(phaseId) {
    case 'preparation': renderPreparationPanel(panel); break;
    case 'filing':      renderFilingPanel(panel);      break;
    case 'discovery': renderDiscoveryPanel(panel); break;
    case 'pretrial':  renderPretrialPanel(panel);  break;
    case 'hearing':   renderHearingPanel(panel);   break;
  }
}

// ── Screen 5: Phase screens ────────────────────────────────
function openPhase(phaseId) {
  AppState.currentPhase = phaseId;
  const phase = PHASES.find(p => p.id === phaseId);
  document.getElementById('phase-header-title').innerHTML =
    `<span>${phase.label}</span><span class="muted-label" style="margin-left:8px;font-size:13px">${escapeHtml(AppState.caseName)}</span>`;
  showScreen('phase');
  renderPhasePanel(phaseId);
}

// ── Preparation panel ──────────────────────────────────────
function renderPreparationPanel(panel) {
  const a = AppState.analysis;
  if (!a) { panel.innerHTML = '<p class="phase-desc">Loading document analysis...</p>'; return; }

  panel.innerHTML = `
    <div class="section-header">
      <h2 class="section-title">📋 Case Preparation</h2>
    </div>
    <p class="phase-desc">${escapeHtml(a.summary || '')}</p>

    <div class="tabs">
      <button class="tab-btn active" onclick="switchTab(this,'tab-summary')">Summary</button>
      <button class="tab-btn" onclick="switchTab(this,'tab-risks')">Risks (${(a.risks||[]).length})</button>
      <button class="tab-btn" onclick="switchTab(this,'tab-clauses')">Clauses (${(a.keyClauses||[]).length})</button>
    </div>

    <div id="tab-summary" class="tab-content active">
      <div class="cards-grid">
        <div class="card">
          <div class="card-title">Document Type</div>
          <div class="card-body">${escapeHtml(a.documentType || '')}</div>
        </div>
        <div class="card">
          <div class="card-title">Parties</div>
          <div class="card-body">${(a.parties||[]).map(s => escapeHtml(s)).join('<br>')}</div>
        </div>
        ${(a.openQuestions||[]).length ? `
        <div class="card">
          <div class="card-title">Open Questions</div>
          <div class="card-body">${(a.openQuestions||[]).map(q => `• ${escapeHtml(q)}`).join('<br>')}</div>
        </div>` : ''}
      </div>
    </div>

    <div id="tab-risks" class="tab-content">
      <div class="cards-grid">
        ${(a.risks||[]).map(r => `
          <div class="card">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
              <span class="card-title">${escapeHtml(r.name)}</span>
              <span class="badge ${r.severity==='critical'?'badge-danger':r.severity==='medium'?'badge-warning':'badge-accent'}">${escapeHtml(r.severity)}</span>
            </div>
            <div class="card-body">${escapeHtml(r.description)}</div>
          </div>`).join('')}
      </div>
    </div>

    <div id="tab-clauses" class="tab-content">
      <div class="cards-grid">
        ${(a.keyClauses||[]).map(k => `
          <div class="card">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
              <span class="card-title">${escapeHtml(k.name)}</span>
              <span class="badge ${k.importance==='high'?'badge-danger':k.importance==='medium'?'badge-warning':'badge-accent'}">${escapeHtml(k.importance)}</span>
            </div>
            <div class="card-body">${escapeHtml(k.description)}</div>
          </div>`).join('')}
      </div>
    </div>

  `;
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
  showModalContent(DOMPurify.sanitize(marked.parse(markdown)));
}

// ── Filing panel ───────────────────────────────────────────
const FILING_DOCS = [
  { key: 'complaint',          label: '📄 Complaint',           desc: 'Motion to commence proceedings' },
  { key: 'proceduralMotions',  label: '📋 Procedural Motions',  desc: 'Motions and objections'          },
  { key: 'defense',            label: '📝 Statement of Defense', desc: 'Defendant\'s position'           }
];

function renderFilingPanel(panel) {
  const savedHtml = renderDocTiles(FILING_DOCS, 'filing', 'runFilingAction');

  panel.innerHTML = `
    <div class="section-header">
      <h2 class="section-title">📄 Filing</h2>
    </div>
    <p class="phase-desc">Formal commencement of court proceedings. Generate legal documents for this phase.</p>
    ${savedHtml}
    <div class="doc-actions-row">
      ${FILING_DOCS.map(d => `
        <button class="btn-doc-action" onclick="runFilingAction('${d.key}')">
          <span class="btn-doc-label">${d.label}</span>
          <span class="btn-doc-desc">${d.desc}</span>
        </button>`).join('')}
    </div>`;
}

async function runFilingAction(actionType) {
  const doc = FILING_DOCS.find(d => d.key === actionType);
  openModal(doc?.label || actionType);
  const ctx = getPhaseContext('filing');

  const action = async () => {
    try {
      let raw;
      if (actionType === 'complaint')         raw = await callEinfraAPI(SYSTEM_COMPLAINT,  USER_COMPLAINT(ctx));
      if (actionType === 'proceduralMotions') raw = await callEinfraAPI(SYSTEM_PROCEDURAL, USER_PROCEDURAL(ctx));
      if (actionType === 'defense')           raw = await callEinfraAPI(SYSTEM_DEFENSE,    USER_DEFENSE(ctx));
      if (!raw) throw new Error(`Unknown action: ${actionType}`);
      const result = raw.trim();
      AppState.phaseResults.filing[actionType] = result;
      saveDocDate('filing', actionType);
      saveState();
      generateWinProbability();
      renderFilingPanel(document.getElementById('phase-panel'));
      renderMarkdownModal(result);
    } catch(e) {
      showModalError(e.message);
    }
  };

  _currentModalAction = action;
  await action();
}

// ── Discovery panel ────────────────────────────────────────
const DISCOVERY_DOCS = [
  { key: 'discovery', label: '🔍 Evidence Collection Proposal', desc: 'Evidence list and recommendations' }
];

function renderDiscoveryPanel(panel) {
  const uploaded = AppState.discoveryDocs || [];
  const generatedHtml = renderDocTiles(DISCOVERY_DOCS, 'discovery', 'runDiscoveryAction');

  const uploadedHtml = uploaded.length ? `
    <div class="generated-docs-section">
      <div class="generated-docs-label">Uploaded Documents</div>
      <div class="doc-tiles-row">
        ${uploaded.map((d, i) => `
          <div class="doc-tile" onclick="previewDiscoveryDoc(${i})">
            <div class="doc-tile-icon">📄</div>
            <div class="doc-tile-info">
              <div class="doc-tile-name">${escapeHtml(d.name)}</div>
              <div class="doc-tile-date">${d.uploadedAt}</div>
            </div>
            <button class="doc-tile-remove" onclick="event.stopPropagation();removeDiscoveryDoc(${i})" title="Remove">✕</button>
          </div>`).join('')}
      </div>
    </div>` : '';

  panel.innerHTML = `
    <div class="section-header">
      <h2 class="section-title">🔍 Discovery</h2>
    </div>
    <p class="phase-desc">Upload evidence documents and AI will suggest a discovery strategy.</p>

    <div class="tabs">
      <button class="tab-btn active" id="disc-tab-btn-pdf" onclick="switchDiscoveryTab('pdf')">📄 Upload PDF</button>
      <button class="tab-btn" id="disc-tab-btn-text" onclick="switchDiscoveryTab('text')">✏️ Paste Text</button>
    </div>

    <div id="disc-tab-pdf" class="tab-content active" style="margin-bottom:16px">
      <div class="discovery-upload-zone"
           ondragover="event.preventDefault();this.classList.add('drag-over')"
           ondragleave="this.classList.remove('drag-over')"
           ondrop="handleDiscoveryDrop(event)">
        <div class="discovery-upload-inner">
          <div class="discovery-upload-icon">📂</div>
          <div class="discovery-upload-text">Drop PDF here</div>
          <button class="btn-ghost" onclick="document.getElementById('discovery-file-input').click()">Select File</button>
        </div>
        <input type="file" id="discovery-file-input" accept=".pdf" style="display:none"
               onchange="handleDiscoveryFileInput(this.files[0])">
      </div>
    </div>

    <div id="disc-tab-text" class="tab-content" style="margin-bottom:16px">
      <textarea id="discovery-text-input" class="doc-textarea" style="min-height:120px"
                placeholder="Paste document text..."></textarea>
      <button class="btn-ghost" style="margin-top:8px" onclick="handleDiscoveryTextAdd()">Add Document</button>
    </div>

    ${uploadedHtml}
    ${generatedHtml}`;
}

// ── Generic upload helpers─
function switchUploadTab(prefix, tab) {
  document.getElementById(`${prefix}-tab-btn-pdf`).classList.toggle('active', tab === 'pdf');
  document.getElementById(`${prefix}-tab-btn-text`).classList.toggle('active', tab === 'text');
  document.getElementById(`${prefix}-tab-pdf`).classList.toggle('active', tab === 'pdf');
  document.getElementById(`${prefix}-tab-text`).classList.toggle('active', tab === 'text');
}

function previewUploadedDoc(doc) {
  if (!doc) return;
  openModal(`📄 ${doc.name}`);
  showModalContent(
    `<pre style="white-space:pre-wrap;font-size:13px;color:var(--color-muted)">${escapeHtml(doc.text.slice(0, 3000))}${doc.text.length > 3000 ? '\n\n…' : ''}</pre>`
  );
}

function removeUploadedDoc(collection, idx, renderFn) {
  collection.splice(idx, 1);
  saveState();
  renderFn(document.getElementById('phase-panel'));
}

function addTextDoc(inputId, collection, renderFn) {
  const text = document.getElementById(inputId)?.value.trim();
  if (!text) return;
  const date = new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
  collection.push({ name: text.slice(0, 40).replace(/\n/g, ' ') + (text.length > 40 ? '…' : ''), text, uploadedAt: date });
  saveState();
  renderFn(document.getElementById('phase-panel'));
}

async function handleUploadFile(file, collection, renderFn) {
  if (!file) return;
  try {
    const text = await extractPdfText(file);
    if (!text.trim()) throw new Error('PDF contains no extractable text');
    const date = new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
    collection.push({ name: file.name, text, uploadedAt: date });
    saveState();
    renderFn(document.getElementById('phase-panel'));
  } catch(e) { alert(e.message); }
}

async function handleUploadDrop(event, collection, renderFn) {
  event.preventDefault();
  event.currentTarget.classList.remove('drag-over');
  const file = event.dataTransfer.files[0];
  if (file?.type === 'application/pdf') await handleUploadFile(file, collection, renderFn);
}

// Discovery upload handlers
function switchDiscoveryTab(tab) { switchUploadTab('disc', tab); }
function previewDiscoveryDoc(idx) { previewUploadedDoc(AppState.discoveryDocs[idx]); }
function removeDiscoveryDoc(idx) { removeUploadedDoc(AppState.discoveryDocs, idx, renderDiscoveryPanel); }
function handleDiscoveryTextAdd() { addTextDoc('discovery-text-input', AppState.discoveryDocs, renderDiscoveryPanel); }
async function handleDiscoveryFileInput(file) { await handleUploadFile(file, AppState.discoveryDocs, renderDiscoveryPanel); }
async function handleDiscoveryDrop(event) { await handleUploadDrop(event, AppState.discoveryDocs, renderDiscoveryPanel); }

async function runDiscoveryAction(actionType) {
  openModal('🔍 Evidence Collection Proposal');
  const docsCtx = AppState.discoveryDocs.length
    ? '\n\nUploaded discovery documents:\n' + AppState.discoveryDocs.map(d => `--- ${d.name} ---\n${d.text.slice(0, 800)}`).join('\n\n')
    : '';
  const ctx = getPhaseContext('discovery') + docsCtx;

  const action = async () => {
    try {
      const raw = await callEinfraAPI(SYSTEM_DISCOVERY, USER_DISCOVERY(ctx));
      const result = raw.trim();
      AppState.phaseResults.discovery[actionType] = result;
      saveDocDate('discovery', actionType);
      saveState();
      generateWinProbability();
      renderDiscoveryPanel(document.getElementById('phase-panel'));
      renderMarkdownModal(result);
    } catch(e) {
      showModalError(e.message);
    }
  };

  _currentModalAction = action;
  await action();
}

// ── Pre-trial panel ────────────────────────────────────────
const PRETRIAL_DOCS = [
  { key: 'proceduralMotions',  label: '⚖️ Procedural Motions',   desc: 'Objections and procedural motions' },
  { key: 'evidencePreservation', label: '🔒 Evidence Preservation', desc: 'Interim measures'                 },
  { key: 'legalMemo',          label: '📋 Legal Memo',            desc: 'Internal legal research'            }
];

function renderPretrialPanel(panel) {
  const generatedHtml = renderDocTiles(PRETRIAL_DOCS, 'pretrial', 'runPretrialAction');
  panel.innerHTML = `
    <div class="section-header">
      <h2 class="section-title">⚖️ Pre-trial</h2>
    </div>
    <p class="phase-desc">Preparation for the hearing. Generate legal documents for this phase.</p>
    ${generatedHtml}
    <div class="doc-actions-row">
      ${PRETRIAL_DOCS.map(d => `
        <button class="btn-doc-action" onclick="runPretrialAction('${d.key}')">
          <span class="btn-doc-label">${d.label}</span>
          <span class="btn-doc-desc">${d.desc}</span>
        </button>`).join('')}
    </div>`;
}

async function runPretrialAction(actionType) {
  const doc = PRETRIAL_DOCS.find(d => d.key === actionType);
  openModal(doc?.label || actionType);
  const ctx = getPhaseContext('pretrial');

  const action = async () => {
    try {
      let raw;
      if (actionType === 'proceduralMotions')    raw = await callEinfraAPI(SYSTEM_PRETRIAL,   USER_PRETRIAL(ctx));
      if (actionType === 'evidencePreservation') raw = await callEinfraAPI(SYSTEM_INTERIM,    USER_INTERIM(ctx));
      if (actionType === 'legalMemo')            raw = await callEinfraAPI(SYSTEM_LEGAL_MEMO, USER_LEGAL_MEMO(ctx));
      if (!raw) throw new Error(`Unknown action: ${actionType}`);
      const result = raw.trim();
      AppState.phaseResults.pretrial[actionType] = result;
      saveDocDate('pretrial', actionType);
      saveState();
      generateWinProbability();
      renderPretrialPanel(document.getElementById('phase-panel'));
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
  const uploaded = AppState.hearingDocs || [];
  const uploadedHtml = uploaded.length ? `
    <div class="generated-docs-section">
      <div class="generated-docs-label">Uploaded Documents</div>
      <div class="doc-tiles-row">
        ${uploaded.map((d, i) => `
          <div class="doc-tile" onclick="previewHearingDoc(${i})">
            <div class="doc-tile-icon">📄</div>
            <div class="doc-tile-info">
              <div class="doc-tile-name">${escapeHtml(d.name)}</div>
              <div class="doc-tile-date">${d.uploadedAt}</div>
            </div>
            <button class="doc-tile-remove" onclick="event.stopPropagation();removeHearingDoc(${i})" title="Remove">✕</button>
          </div>`).join('')}
      </div>
    </div>` : '';

  panel.innerHTML = `
    <div class="section-header">
      <h2 class="section-title">🎤 Hearing</h2>
    </div>
    <p class="phase-desc">Upload court minutes and transcripts from hearings.</p>

    <div class="tabs">
      <button class="tab-btn active" id="hear-tab-btn-pdf" onclick="switchHearingTab('pdf')">📄 Upload PDF</button>
      <button class="tab-btn" id="hear-tab-btn-text" onclick="switchHearingTab('text')">✏️ Paste Text</button>
    </div>

    <div id="hear-tab-pdf" class="tab-content active" style="margin-bottom:16px">
      <div class="discovery-upload-zone"
           ondragover="event.preventDefault();this.classList.add('drag-over')"
           ondragleave="this.classList.remove('drag-over')"
           ondrop="handleHearingDrop(event)">
        <div class="discovery-upload-inner">
          <div class="discovery-upload-icon">📂</div>
          <div class="discovery-upload-text">Drop PDF here</div>
          <button class="btn-ghost" onclick="document.getElementById('hearing-file-input').click()">Select File</button>
        </div>
        <input type="file" id="hearing-file-input" accept=".pdf" style="display:none"
               onchange="handleHearingFileInput(this.files[0])">
      </div>
    </div>

    <div id="hear-tab-text" class="tab-content" style="margin-bottom:16px">
      <textarea id="hearing-text-input" class="doc-textarea" style="min-height:120px"
                placeholder="Paste court minutes or transcript..."></textarea>
      <button class="btn-ghost" style="margin-top:8px" onclick="handleHearingTextAdd()">Add Document</button>
    </div>

    ${uploadedHtml}
    ${renderDocTiles([{ key: 'hearing', label: '🎤 Hearing Analysis', desc: 'Arguments and strategy' }], 'hearing', 'runHearingAction')}
    <div class="doc-actions-row" style="margin-top:20px">
      <button class="btn-doc-action" onclick="runHearingAction('hearing')">
        <span class="btn-doc-label">🎤 Analyze Hearing</span>
        <span class="btn-doc-desc">Arguments, weaknesses and strategy</span>
      </button>
    </div>`;
}

// Hearing upload handlers
function switchHearingTab(tab) { switchUploadTab('hear', tab); }
function previewHearingDoc(idx) { previewUploadedDoc(AppState.hearingDocs[idx]); }
function removeHearingDoc(idx) { removeUploadedDoc(AppState.hearingDocs, idx, renderHearingPanel); }
function handleHearingTextAdd() { addTextDoc('hearing-text-input', AppState.hearingDocs, renderHearingPanel); }
async function handleHearingFileInput(file) { await handleUploadFile(file, AppState.hearingDocs, renderHearingPanel); }
async function handleHearingDrop(event) { await handleUploadDrop(event, AppState.hearingDocs, renderHearingPanel); }

async function runHearingAction(actionType) {
  const docsText = AppState.hearingDocs.map(d => `--- ${d.name} ---\n${d.text.slice(0, 1000)}`).join('\n\n');
  if (!docsText && !AppState.hearingTranscript) {
    const panel = document.getElementById('phase-panel');
    const existing = panel.querySelector('.hearing-warning');
    if (!existing) {
      const warn = document.createElement('div');
      warn.className = 'inline-warning hearing-warning';
      warn.textContent = '⚠️ Upload a document or paste a transcript before running the analysis.';
      panel.querySelector('.doc-actions-row').before(warn);
    }
    return;
  }
  document.querySelector('.hearing-warning')?.remove();
  openModal('🎤 Hearing Analysis');
  const action = async () => {
    try {
      const raw = await callEinfraAPI(SYSTEM_HEARING, USER_HEARING(docsText || AppState.hearingTranscript, AppState.analysis));
      const result = raw.trim();
      AppState.phaseResults.hearing[actionType] = result;
      saveDocDate('hearing', actionType);
      saveState();
      generateWinProbability();
      renderHearingPanel(document.getElementById('phase-panel'));
      renderMarkdownModal(result);
    } catch(e) {
      showModalError(e.message);
    }
  };
  _currentModalAction = action;
  await action();
}

console.log('CODEXIS Case Pilot loaded');
