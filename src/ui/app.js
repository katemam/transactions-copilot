import * as data from '../data/demo.js';
import { law, sources, URLS } from '../data/research.js';
import { icon } from './icons.js';
import { hbars, segbar, flow, animate, installTooltip, exhibit, S1, S2, MUTED, PLUM, OLIVE } from './charts.js';
import { buildQueue } from '../engine/pipeline.js';
import { fmt, fmtDate, pct, needsSecondReviewer, DEFAULTS } from '../engine/rules.js';
import { lifecycleActions } from '../engine/lifecycle.js';
import { createLog, verifyChain } from '../engine/audit.js';
import { generateBook, evaluate, dailySeries, rolling, PLANTED } from '../engine/lab.js';
import { areaChart, lollipops, mosaic, illoProfile } from './art.js';

const R = {
  close: { l: 'Close with rationale', s: 'Close', done: 'Closed', t: 't-brand' },
  ask: { l: 'Ask RM for evidence', s: 'Ask RM', done: 'Sent to RM', t: 't-med' },
  esc: { l: 'Escalate to Compliance', s: 'Escalate', done: 'Escalated', t: 't-high' },
};
const queue = buildQueue(data);
const log = createLog();
for (const c of queue) {
  const at = (h) => `${c.date}T${h}:00Z`;
  log.append('System', c.id, `Alert raised: ${c.checks.find((k) => k.id === 'trigger').label.replace(/^Raised because: /, '')}`, at('05:00'));
  log.append('Code', c.id, `${c.checks.length} checks computed, ${c.checks.filter((k) => k.status === 'flag').length} flags; floor: ${R[c.floor.route].s}`, at('05:00'));
  log.append('Copilot', c.id, `Draft with ${c.draft.citations.length} citations; proposed: ${R[c.modelRoute].l}`, at('05:01'));
  log.append('Code', c.id, `Citation gate: ${c.verified.length} verified, ${c.dropped.length} dropped${c.dropped.length ? ' (' + c.dropped.map((d) => d.reason).join('; ') + ')' : ''}`, at('05:01'));
  if (c.route !== c.modelRoute) log.append('Code', c.id, `Route changed from ${R[c.modelRoute].l} to ${R[c.route].l}`, at('05:01'));
}

const state = { decided: {}, lab: { threshold: 1_000_000, k: 3 } };
let book;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const badge = (t, txt, dot) => `<span class="badge ${t}${dot ? ' dotb' : ''}">${esc(txt)}</span>`;
const riskB = (r) => (r === 'higher' ? badge('t-high', 'Higher risk') : badge('t-low', 'Standard risk'));
const hdr = (eb, t, d) => `<header class="hdr in">${eb ? `<div class="eyebrow">${eb}</div>` : ''}<h1>${t}</h1>${d ? `<p>${d}</p>` : ''}</header>`;
const card = (title, aside, body, ic) => `<section class="glass card in"><div class="ch"><b>${ic ? icon(ic, 18) : ''}${title}</b>${aside ? `<span>${aside}</span>` : ''}</div><div class="cb">${body}</div></section>`;
const a = (url, text) => (url.startsWith('#') ? `<a href="${url}">${esc(text)}</a>` : `<a href="${url}" target="_blank" rel="noopener">${esc(text)}</a>`);
const nowHM = () => new Date().toTimeString().slice(0, 5);
const REASON = { profile_amount: 'Above profile', profile_country: 'New country', bank_floor: 'Bank floor', bank_floor_total: '7-day total' };
const reasonShort = (c) => c.reasons.map((r) => (r === 'profile_amount' ? `Profile ${(Math.max(...c.txns.map((t) => t.amountCHF)) / c.client.expected.maxSingleCHF).toFixed(1)}\u00d7` : REASON[r])).join(' \u00b7 ');
const reasonLong = (c) => c.checks.find((k) => k.id === 'trigger').label.replace(/^Raised because: /, '');
const profileText = (cl) => `${fmt(cl.expected.maxSingleCHF)} per transfer \u00b7 ${(cl.expected.countries || []).map((x) => data.countries[x].name).join(', ')}`;
const dirLabel = (c) => (c.kind === 'cumulative' ? '7-day total' : c.txns.length > 1 ? 'In and out' : c.txns[0].dir === 'in' ? 'Incoming' : 'Outgoing');
const caseAmount = (c) => (c.kind === 'cumulative' ? c.txns.reduce((s, t) => s + t.amountCHF, 0) : Math.max(...c.txns.map((t) => t.amountCHF)));
const ccy = (t) => (t.ccy === 'CHF' ? fmt(t.amount) : `${t.ccy} ${t.amount.toLocaleString('en-GB')} (${fmt(t.amountCHF)})`);

// --- Alerts ----------------------------------------------------------------
function vAlerts() {
  const open = queue.filter((c) => !state.decided[c.id] || state.decided[c.id].status === 'pending').length;
  return `<div class="home-grid"><aside class="in"><div class="clock">Mon<br>14 Dec</div>
  <p class="sum">${open} of ${queue.length} cases open.</p>
  <p class="hint">Each case was raised because a transfer went beyond the client\u2019s own profile (amount or country), or reached the bank-wide CHF 1m floor. The code has run the checks, the copilot has drafted an assessment, and the code has checked the draft. You decide.</p></aside>
  <section class="glass card in" aria-label="Alert queue"><div class="ch"><b>Cases outside the client profile</b><span>as of 14 Dec 2026</span></div><ul class="q">${queue
    .map((c) => {
      const d = state.decided[c.id];
      const st = d ? (d.status === 'pending' ? badge('t-info', 'Awaiting second reviewer', true) : badge(R[d.route].t, R[d.route].done, true)) : badge(c.route === 'close' ? 't-out' : R[c.route].t, `Suggested: ${R[c.route].s}`);
      return `<li><a class="row" href="#alert-${c.id.toLowerCase()}"><div class="who"><span class="av">${c.client.initials}</span><div><div class="nm">${esc(c.client.name)}</div><div class="sub">${c.id} · ${esc(reasonShort(c))}</div></div></div><span class="chev" aria-hidden="true">›</span><div class="meta2"><div class="amt">${fmt(caseAmount(c))}</div><div>${riskB(c.client.risk)}</div><div>${st}</div></div></a></li>`;
    })
    .join('')}</ul></section></div>`;
}

function vAlert(id) {
  const c = queue.find((x) => x.id.toLowerCase() === id);
  if (!c) return vAlerts();
  const d = state.decided[c.id];
  const cl = c.client;
  const action = c.route === 'close' ? c.draft.text : c.route === 'ask' ? `Ask the RM: “${c.rmRequest}”` : 'Escalate to Compliance with the checks and this draft attached. The copilot does not assess whether a report is needed; Compliance decides.';
  const icon = (k) => (k.status === 'pass' ? ['ok', '✓', 'pass'] : k.status === 'info' ? ['inf', 'i', 'info'] : k.severity === 'context' ? ['ctx', '!', 'context'] : ['fl', '!', 'flag']);
  const counterparties = [...new Set(c.txns.map((t) => t.counterparty))].join(', ');
  const countriesTxt = [...new Set(c.txns.map((t) => data.countries[t.cpCountry].name))].join(', ');
  const life = d && d.status === 'done' ? lifecycleActions(d.route, c.checks, cl, c.prior) : c.lifecycle;
  const caseLog = log.entries.filter((e) => e.caseId === c.id);

  return `<a class="back in" href="#alerts">‹ All alerts</a>
  <header class="hdr in" style="margin-bottom:20px"><div class="eyebrow">${c.id} · ${fmtDate(c.date)}</div><h1>${esc(cl.name)}: ${dirLabel(c).toLowerCase()} ${fmt(caseAmount(c))}</h1>
  <div class="props"><div class="prop"><span>Counterparty</span><span>${esc(counterparties)}</span></div><div class="prop"><span>Country</span><span>${esc(countriesTxt)}</span></div><div class="prop"><span>Profile threshold</span><span>${esc(profileText(cl))}</span></div><div class="prop"><span>Raised because</span><span>${esc(reasonLong(c))}</span></div><div class="prop"><span>Relationship manager</span><span>${esc(cl.rm)}</span></div></div></header>
  <div class="dgrid"><div class="col">
   <section class="gdark ai in"><h3><span class="dot"></span>AI draft assessment <span class="sev" style="color:rgba(255,255,255,.5)">pre-generated for the demo</span></h3><p>${esc(c.draft.text)}</p>
    ${c.verified.map((v) => `<div class="cite"><b>${esc(v.title)}<span class="ver">✓ quote verified</span></b>“${esc(v.quote)}”</div>`).join('')}
    ${c.dropped.map((v) => `<div class="dropbox"><b>Dropped by the citation gate: ${esc(v.reason)}</b>Claimed source “${esc(v.title)}”: <s>“${esc(v.quote)}”</s></div>`).join('')}
    <div class="routes"><div class="rbox">Model proposed<b>${R[c.modelRoute].l}</b></div><div class="rbox">After code checks<b>${R[c.route].l}</b></div></div>
    ${c.notes.map((n) => `<div class="rnote">${esc(n)}</div>`).join('')}
    <div class="sugg"><b>Suggested action.</b> ${esc(action)}</div></section>
   <section class="glass card in"><div class="ch"><b>Your decision</b><span>The AI never closes a case</span></div><div class="cb">
    ${d && d.status === 'pending' ? `<p class="pend">Closing a higher-risk relationship needs a second reviewer. <button class="btn" data-second="${c.id}" style="margin-top:8px">Approve as second reviewer (demo)</button></p>` : ''}
    ${d && d.status === 'done' ? `<p style="margin:0 0 12px">Decided: ${badge(R[d.route].t, R[d.route].l, true)} <span class="note">${d.route === c.route ? 'same as the suggestion' : 'you overrode the suggestion'}</span></p>` : ''}
    <div class="acts">${['close', 'ask', 'esc'].map((k) => `<button class="btn${k === c.route ? ' pri' : ''}${k === 'esc' && k !== c.route ? ' esc' : ''}" data-act="${k}" data-id="${c.id}">${R[k].l}${k === 'close' && cl.risk === 'higher' ? ' (needs 2nd reviewer)' : ''}</button>`).join('')}</div></div></section>
   ${card('Client lifecycle', d && d.status === 'done' ? 'after your decision' : 'if the suggestion is followed', `<ul class="life">${life.map((x) => `<li>${esc(x)}</li>`).join('') || '<li>No change to the relationship.</li>'}</ul>`)}
  </div><div class="col">
   ${card('Transfers in this case', `${c.txns.length}`, `<ul class="txl">${c.txns.map((t) => `<li><span>${fmtDate(t.date)} · ${t.dir === 'in' ? 'from' : 'to'} ${esc(t.counterparty)}</span><b>${ccy(t)}</b><small>${esc(t.note)} · ${esc(data.countries[t.cpCountry].name)}</small></li>`).join('')}</ul>`)}
   ${card('Client context', riskB(cl.risk), `<dl class="kv"><dt>Profile</dt><dd>${esc(cl.segment)}</dd><dt>Assets with bank</dt><dd>${fmt(cl.aumCHF)}</dd><dt>Usual maximum</dt><dd>${fmt(cl.expected.maxSingleCHF)} per transfer</dd><dt>Source of wealth</dt><dd>${esc(cl.sow)}</dd><dt>Source of funds</dt><dd>${esc(cl.sof)}</dd></dl>`)}
   ${card('Rule checks', 'computed in code', `<ul class="checks">${c.checks.map((k) => { const [cls, sym, lab] = icon(k); return `<li><span class="ic ${cls}" aria-label="${lab}">${sym}</span><span>${esc(k.label)}${k.severity === 'hard' ? '<span class="sev">hard flag</span>' : k.severity === 'soft' ? '<span class="sev">needs evidence</span>' : ''}</span></li>`; }).join('')}</ul><p class="note" style="margin:12px 0 0">Floor set by code: ${R[c.floor.route].l}${c.floor.needsEvidence ? ', only with documents for every soft flag' : ''}.</p>`)}
   ${card('Audit trail', 'hash-chained', `<ol class="tl">${caseLog.map((e) => `<li class="${e.actor === 'Analyst' || e.actor === 'Second reviewer' ? 'hum' : ''}">${esc(e.event)}<small>${esc(e.actor)} · ${e.at.slice(11, 16)} · #${e.hash}</small></li>`).join('')}</ol>`)}
  </div></div>`;
}

// --- Threshold lab ---------------------------------------------------------
function vLab() {
  book ||= generateBook();
  const rows = evaluate(book, state.lab);
  const segBtn = (key, vals, f) => `<div class="seg" role="group">${vals.map((v) => `<button data-lab="${key}" data-v="${v}" aria-pressed="${state.lab[key] === v}">${f(v)}</button>`).join('')}</div>`;
  const best = rows.filter((r) => r.caught.length === 10).sort((x, y) => x.cases - y.cases)[0];
  return hdr('Threshold lab · illustration, not evidence', 'How static and dynamic rules behave, on made-up data', 'A sandbox for the mechanism behind Exhibit 1: what a single bank-wide amount catches, and what a rule relative to each client’s profile adds.') +
  `<section class="glass card answer in"><h2>${icon('warn', 18)} Read this first</h2>
   <p>I built both the synthetic book and the rules, with ten suspicious patterns planted on purpose. A test designed by the same person who proposes the answer proves nothing about real performance, so please read these numbers as an illustration of the mechanism only.</p>
   <p>What it does show: a single amount is silent on split payments and on smaller amounts that are large for the client, while it raises many routine transfers of very wealthy clients. FINMA reported both effects after its 2024 reviews (${a(URLS.finmaFindings, 'FINMA')}). Any real change would be tested on the bank’s own history and approved by Compliance.</p></section>
  <div class="ctrl in"><label>Static threshold ${segBtn('threshold', [250_000, 500_000, 1_000_000, 2_000_000, 5_000_000], (v) => (v >= 1e6 ? `${v / 1e6}m` : `${v / 1e3}k`))}</label><label>Dynamic rule: above ${segBtn('k', [2, 3, 5], (v) => `${v}×`)} the client’s usual maximum</label></div>
  ${exhibit(4, `Illustration: at ${state.lab.threshold >= 1e6 ? 'CHF ' + state.lab.threshold / 1e6 + 'm' : 'CHF ' + state.lab.threshold / 1e3 + 'k'}, the flat rule finds ${rows[0].caught.length} of 10 patterns; the tuned combination finds ${rows[4].caught.length} of 10 with ${rows[4].cases} cases`, 'Synthetic book of 300 clients over 90 days, by rule design; change the settings above. Illustration only', `<div class="two"><div><div class="note" style="margin-bottom:10px">Cases to review</div>${hbars({ rows: rows.map((r) => ({ label: r.label, value: r.cases, color: r.key === 'flat' || r.key === 'tuned' ? undefined : MUTED, tip: `${r.label}: ${r.cases} cases, ${r.noise} with no planted pattern` })), color: S2 })}</div><div><div class="note" style="margin-bottom:10px">Planted patterns caught, of 10</div>${hbars({ rows: rows.map((r) => ({ label: r.label, value: r.caught.length, color: r.key === 'flat' || r.key === 'tuned' ? undefined : MUTED, tip: `${r.label}: ${r.caught.length} of 10${r.missed.length ? ', missed ' + r.missed.join(', ') : ''}` })), max: 10, color: S2 })}</div></div>`, 'Source: seeded synthetic data (src/engine/lab.js); illustrative, not the performance of any bank')}
  ${(() => { const sr = dailySeries(book, state.lab); const f = sr.flat.reduce((x, y) => x + y, 0); const pr = sr.profile.reduce((x, y) => x + y, 0); return exhibit(5, `Illustration: the flat rule flags ${f} transfers in 90 days; the profile rule with a raised floor flags ${pr}`, 'Synthetic book, flagged transfers per day (7-day average). Area: transfer above the client\u2019s profile multiple or above a floor raised per segment. Line: single transfer at or above the static threshold', `<div class="bc-wrap">${areaChart(rolling(sr.profile), rolling(sr.flat), { h: 170, w: 900, label: 'Flagged transfers per day in the synthetic book, 7-day average' })}</div><div class="mock-leg" style="margin-top:8px"><span><i class="sw ar"></i>Profile rule with raised floor</span><span><i class="sw ln"></i>Flat static rule</span></div>`, 'Source: seeded synthetic data (src/engine/lab.js); illustration only'); })()}
  <section class="glass card in"><div class="ch"><b>${icon('flask', 18)}Rule designs compared</b><span>90 days · 300 synthetic clients</span></div><div class="scroll"><table class="tbl"><thead><tr><th>Design</th><th class="num">Cases</th><th>Planted patterns caught</th><th class="num">Cases with no planted pattern</th><th class="num">of which very wealthy clients</th></tr></thead><tbody>
  ${rows.map((r) => `<tr class="${best && r.key === best.key ? 'best' : ''}"><td data-l="Design">${esc(r.label)}</td><td class="num" data-l="Cases">${r.cases}</td><td data-l="Caught"><span class="dots" aria-hidden="true">${PLANTED.map((p) => `<i class="${r.caught.includes(p.key) ? 'on' : ''}"></i>`).join('')}</span>${r.caught.length} of 10${r.missed.length ? `<div class="note">missed ${r.missed.join(', ')}</div>` : ''}</td><td class="num" data-l="No pattern">${r.noise}</td><td class="num" data-l="Very wealthy">${r.noiseUhnw}</td></tr>`).join('')}
  </tbody></table></div></section>
  <div class="cols" style="margin-top:16px">
   ${card('Planted patterns', 'what each design should find', `<ol>${PLANTED.map((p) => `<li><b>${p.key}</b> ${esc(p.label)}</li>`).join('')}</ol>`)}
   ${card('How to read this', 'synthetic, illustrative', `<ul><li>“Cases with no planted pattern” are mostly legitimate activity the analyst still has to clear. Real books also hide patterns nobody planted, so this is not a false-positive rate.</li><li>At CHF 1m alone, most of these cases come from very wealthy clients whose large transfers are routine.</li><li>Raising the static floor per segment removes much of that noise, while the 7-day total and the dynamic rule keep the planted patterns in view.</li><li>The numbers come from a seeded generator in <code>src/engine/lab.js</code>; they show the mechanism, not the performance of any bank’s system. Any real change would be tested on the bank’s own history and approved by Compliance.</li></ul>`)}
  </div>`;
}

// --- How it works ----------------------------------------------------------
function vHow() {
  const steps = [['Alert fires', 'A transfer goes beyond the client\u2019s profile (amount or country), or a transfer or 7-day total reaches the CHF 1m floor. Alerts of one client in 7 days become one case.'], ['Checks run in code', 'Profile deviation, counterparty, country, pass-through, structuring, PEP. Each flag is hard or soft.'], ['Draft prepared', 'The model reads the client file and drafts an assessment, quoting its sources.'], ['Draft checked in code', 'Quotes not found in the file are dropped. The route can be stricter than the code floor, never looser.'], ['Analyst decides', 'Close, ask the RM or escalate. Higher-risk closes need a second reviewer. Everything is logged.']];
  return hdr('How it works', 'Rules decide what is checked. The model drafts. Code checks the model. A person decides.', 'A copilot between the alert and the analyst, so every case starts from a complete, sourced picture instead of an empty screen.') +
  `${exhibit(3, 'Every alert ends in one of two places: closed with an updated profile, or with Compliance', 'From alert to decision, and where the copilot helps', processPath(), 'Source: AMLA Art. 6 para. 2 and Art. 9; AMLO-FINMA Art. 14 and 20. Simplified: who reviews first (front office, business risk or Compliance) and the deadlines differ by bank')}
  <div class="in" style="margin-bottom:16px">${flow(steps.map((x, i) => ({ icon: icon(['bell', 'scale', 'spark', 'shield', 'users'][i], 22), title: x[0], text: x[1], accent: i === 4 })))}</div>
  ${card('Target architecture inside a bank', 'nothing leaves approved infrastructure', `<div class="arch"><div><b>Transaction monitoring</b>Existing rules engine raises the alert</div><div><b>Context service</b>Reads core banking, KYC system, RM notes and documents, read-only</div><div class="code"><b>Rules and policy</b>Checks, routing floor, four-eyes, in code and versioned</div><div class="llm"><b>Approved model</b>Bank-hosted or approved endpoint; drafts with citations in a fixed schema</div><div class="code"><b>Gates</b>Schema, citation and route checks before display</div><div><b>Case UI</b>Analyst decides; RM requests; second review</div><div><b>Audit store</b>Insert-only, hash-chained; feeds periodic review</div></div><p class="note" style="margin:12px 0 0">Details and trade-offs in docs/ARCHITECTURE.md of the repository.</p>`)}
  <div class="cols" style="margin:16px 0">
   ${card('Controls', '', '<ul><li>The AI never closes a case or decides on a report to MROS.</li><li>Every statement quotes a document of the same client; the quote is checked in code.</li><li>Amounts, dates and limits are computed in code, never by the model.</li><li>The model can only make the route stricter than the code floor.</li><li>Closing a higher-risk relationship needs a second reviewer.</li><li>Client data stays on approved infrastructure; every step is logged.</li><li>The model is swappable: it only has to return a draft in the fixed format, so an approved model can be plugged in without changing the controls.</li></ul>')}
   ${card('How to measure it', 'before any rollout', '<ul><li>Run on anonymised historical alerts and compare the route with the analyst’s actual decision.</li><li>Track citation drop rate, handling time per case and how often drafts are accepted with few edits.</li><li>Count how often a second reviewer rejects a rationale.</li><li>Report escalations the copilot would have missed separately: that number must be zero before go-live.</li></ul>')}
   ${card('Legal basis', 'Switzerland', `<ul>${law.map((l) => `<li><b>${esc(l.ref)}.</b> ${esc(l.text)}</li>`).join('')}</ul><p class="note">Sources: ${a(URLS.amloText, 'AMLO-FINMA (English, status 2019)')}, ${a(URLS.finmaAmlo, 'FINMA, Nov 2026')}. Check the current consolidated text on fedlex.admin.ch.</p>`)}
  </div>
  <div class="cols" style="margin-bottom:16px">
   ${card('More in this demo', '', `<ul><li>${a('#lab', 'Threshold lab')}: static and dynamic rules on synthetic data (illustration, not evidence).</li><li>${a('#audit', 'Audit log')}: every step of every case, hash-chained.</li></ul>`, 'layers')}
   ${card('Sources', '', `<ul class="src">${sources.map((s) => `<li>${a(s[1], s[0])}</li>`).join('')}</ul>`)}
  </div>`;
}

// --- Audit -----------------------------------------------------------------
function vAudit() {
  const v = verifyChain(log.entries);
  const ev = log.entries.slice().reverse();
  return hdr('Audit log', 'Every step is recorded, newest first', 'Each entry stores the hash of the one before it, so changing or deleting an old entry breaks the chain. In production this is an insert-only table.') +
  `<section class="glass card in"><div class="ch"><b>Events</b><span class="chain">${v.ok ? badge('t-brand', `Chain verified, ${log.entries.length} entries`, true) : badge('t-high', `Chain broken at #${v.brokenAt}`, true)} <button class="btn" data-tamper style="height:32px">Test: tamper with entry 3</button></span></div><div class="cb"><p id="tamper" class="note" style="margin:0 0 12px" aria-live="polite"></p><ol class="tl">${ev.map((e) => `<li class="${e.actor === 'Analyst' || e.actor === 'Second reviewer' ? 'hum' : ''}">${esc(e.caseId)}: ${esc(e.event)}<small>${esc(e.actor)} · ${e.at.slice(0, 10)} ${e.at.slice(11, 16)} · #${e.hash} ← #${e.prev}</small></li>`).join('')}</ol></div></section>`;
}


// --- Shared report blocks ----------------------------------------------------
function processPath() {
  const node = (n, ic, t, d, tag) => `<div class="pp-n"><div class="pp-h"><span class="pp-k">${n}</span>${icon(ic, 18)}<b>${t}</b></div><p>${d}</p><span class="pp-tag">${icon('spark', 13)} ${tag}</span></div>`;
  return `<div class="pp">
   <div class="pp-row">
    ${node(1, 'bell', 'Alert', 'A transfer goes beyond the client’s profile: the amount, the country, or both. Or it reaches the bank-wide CHF 1m floor.', 'Rules run in code')}
    ${node(2, 'search', 'Clarify', 'The analyst checks background and purpose against the profile and the client file (AMLA Art. 6 para. 2).', 'Copilot gathers the file and drafts')}
    ${node(3, 'users', 'Ask the RM', 'If the file does not explain it, the RM asks the client for documents: contract, invoice, sale agreement.', 'Copilot drafts the request')}
   </div>
   <div class="pp-split" aria-hidden="true"><i></i><i></i></div>
   <div class="pp-branches">
    <div class="pp-b ok"><b>${icon('shield', 16)} Plausible and documented</b><ol><li>Close with a written rationale that cites the documents.</li><li>Update the KYC profile (expected amount, countries, one-offs), so the same activity does not alert again.</li></ol><span class="pp-tag">${icon('spark', 13)} Copilot proposes the profile update; the RM confirms</span></div>
    <div class="pp-b bad"><b>${icon('warn', 16)} Not plausible, no answer, or doubts</b><ol><li>Escalate to Compliance with the checks and the file.</li><li>If there is a reasonable suspicion, Compliance reports to MROS (AMLA Art. 9). The client is not told.</li></ol><span class="pp-tag">${icon('spark', 13)} Copilot prepares the summary; people decide</span></div>
   </div></div>`;
}

function profileBullets() {
  const floor = DEFAULTS.bankFloorCHF;
  const rows = queue.map((c) => {
    const t = c.txns.reduce((a, b) => (b.amountCHF > a.amountCHF ? b : a));
    const oneOff = c.checks.find((k) => k.id === 'deviation')?.label.startsWith('Inside the profile');
    return { c, t, amt: t.amountCHF, thr: c.client.expected.maxSingleCHF, oneOff, profile: c.reasons.some((r) => r.startsWith('profile')), floorHit: c.reasons.some((r) => r.startsWith('bank_floor')) };
  }).sort((a, b) => b.amt - a.amt);
  const max = Math.max(...rows.map((r) => Math.max(r.amt, r.thr))) * 1.05;
  const x = (v) => (v / max) * 100;
  const yes = (b, txt, l) => `<span class="yn ${b ? 'y' : 'n'}" data-l="${l}: ">${b ? txt : 'no'}</span>`;
  return `<div class="bl-leg"><span><i class="lg-bar"></i>Largest transfer in the case</span><span><i class="lg-tick"></i>Client’s profile threshold</span><span><i class="lg-floor"></i>Bank-wide CHF 1m floor</span></div>
  <div class="bl" role="img" aria-label="Transfer amount against each client's profile threshold and the CHF 1m floor">
   <div class="bl-head"><span></span><span></span><span>Profile rule</span><span>CHF 1m rule</span></div>
   ${rows.map((r, i) => `<div class="bl-row" tabindex="0" data-tip="${esc(`${r.c.client.name}: ${fmt(r.amt)} against a profile threshold of ${fmt(r.thr)}${r.oneOff ? ' (documented one-off, inside the profile)' : ''}${r.c.reasons.includes('profile_country') ? '; country not in the profile' : ''}`)}"><span class="bl-l">${esc(r.c.client.name)}<small>${esc(r.c.client.segment)}</small></span><span class="bl-t" style="--d:${i * 70}ms"><i class="bl-floor" style="left:${x(floor)}%"></i><i class="bl-bar" style="--w:${x(r.amt)}%"></i><i class="bl-tick" style="left:${x(r.thr)}%"></i><b class="bl-v" style="left:calc(${x(Math.max(r.amt, r.thr))}% + 8px)">${fmt(r.amt).replace('CHF ', '')}</b></span>${yes(r.profile, r.c.reasons.includes('profile_country') && !r.c.reasons.includes('profile_amount') ? 'country' : r.c.reasons.includes('profile_country') ? 'amount, country' : 'amount', 'Profile rule')}${yes(r.floorHit, r.c.reasons.includes('bank_floor') ? 'yes' : '7-day total', 'CHF 1m rule')}</div>`).join('')}
  </div>`;
}


function heroFrame() {
  book ||= generateBook();
  const series = dailySeries(book);
  const count = (r) => queue.filter((c) => c.reasons.includes(r)).length;
  const routes = { close: 0, ask: 0, esc: 0 };
  for (const c of queue) routes[c.route]++;
  const top = queue.filter((c) => c.reasons.includes('profile_amount')).map((c) => ({ c, r: Math.max(...c.txns.map((t) => t.amountCHF)) / c.client.expected.maxSingleCHF })).sort((x, y) => y.r - x.r).slice(0, 5);
  const tile = (ic, n, l) => `<div class="mt"><span class="mt-i">${icon(ic, 15)}</span><b>${n}</b><span>${l}</span></div>`;
  return `<section class="hero-frame in" aria-label="Product view of the alert desk">
   <div class="mock">
    <aside class="mock-side"><div class="mock-brand">Transactions Copilot</div>
     <ul class="mock-nav"><li class="on">${icon('layers', 14)} Overview</li><li>${icon('bell', 14)} Cases</li><li>${icon('users', 14)} Client profiles</li><li>${icon('search', 14)} Research</li><li>${icon('chain', 14)} Audit log</li></ul>
     <div class="mock-sec">Needs a decision</div>
     <ul class="mock-cases">${queue.slice(0, 6).map((c) => `<li><i class="dotc ${c.route}"></i>${esc(c.client.name)}</li>`).join('')}</ul>
     <div class="mock-user">Analyst · AML desk</div>
    </aside>
    <div class="mock-main">
     <div class="mock-top"><div><div class="mock-eyebrow">Monday 14 December</div><h3>Cases outside the client profile</h3></div><span class="mock-btn">${icon('spark', 12)} Ask the copilot</span></div>
     <div class="mock-banner">${icon('spark', 13)} ${routes.ask} cases wait for documents from the RM · ${routes.esc} are with Compliance</div>
     <div class="mock-grid">
      <div class="mock-card wide"><div class="mock-kpi"><b>${queue.length}</b><span>open cases</span></div>
       ${areaChart(rolling(series.profile), rolling(series.flat), { h: 96, w: 520, label: 'Synthetic flagged transfers per day: profile rule as area, flat CHF 1m rule as line' })}
       <div class="mock-leg"><span><i class="sw ar"></i>Profile rule</span><span><i class="sw ln"></i>Flat CHF 1m rule</span><em>flagged transfers per day, synthetic book</em></div></div>
      <div class="mock-card"><div class="mock-h">Why cases were raised<small>${queue.length} fictional cases; one case can have several reasons</small></div>
       <div class="mt-grid">${tile('users', count('profile_amount'), 'Above profile')}${tile('route', count('profile_country'), 'New country')}${tile('scale', count('bank_floor'), 'CHF 1m floor')}${tile('clock', count('bank_floor_total'), '7-day total')}</div></div>
      <div class="mock-card"><div class="mock-h">Furthest above profile<small>largest transfer ÷ profile threshold</small></div>
       ${lollipops(top.map((x) => ({ label: esc(x.c.client.name), value: x.r, display: x.r.toFixed(1) + '×', tip: `${x.c.client.name}: ${x.r.toFixed(1)} times the profile threshold` })))}</div>
      <div class="mock-card wide"><div class="mock-h">Suggested route after the code checks</div>
       ${segbar([{ label: 'Close', value: routes.close, color: S1 }, { label: 'Ask RM', value: routes.ask, color: OLIVE }, { label: 'Escalate', value: routes.esc, color: PLUM }])}</div>
     </div>
    </div>
   </div></section>`;
}


// --- Overview ---------------------------------------------------------------
function vSummary() {
  const id = (cid) => (queue.find((c) => c.client.id === cid)?.id || '').toLowerCase();
  const tryIt = (cid, t, d) => `<li><a href="#alert-${id(cid)}"><b>${t}</b></a><span>${d}</span></li>`;
  return `<section class="cover in"><div class="cover-art">${mosaic()}</div>
   <div class="cover-t"><div class="kick">Working demo · accompanies the research note · December 2026</div>
   <h1>When a transfer doesn’t fit the client</h1>
   <p>This demo runs the approach from the research note on eight fictional clients. The note covers what other banks are doing; here you can open the cases and see what happens after an alert: the checks, the AI draft, the check on the draft, and your decision.</p></div></section>
  <div class="cols in" style="margin:30px 0 8px">
   ${card('Try these three cases', 'about two minutes', `<ol class="try">${tryIt('C5', 'S. Weber: the AI cites a document that does not exist', 'The code removes the quote and changes the suggestion from close to ask the RM.')}${tryIt('C8', 'Meier Textil AG: a first payment to Vietnam', 'Inside the amount limit, outside the country list. Only the profile rule notices.')}${tryIt('C7', 'J. Lindqvist: three payments just below CHF 1m', 'A single-transfer CHF 1m rule stays silent; the profile rule and the 7-day total do not.')}</ol>`)}
   ${card('What is real and what is scripted', '', `<ul><li><b>Real, running in your browser:</b> the rule checks, case grouping, the check of every AI quote against the client file, the minimum route set by code, the second reviewer for higher-risk closes, the profile updates and the hash-chained audit log.</li><li><b>Scripted:</b> the AI drafts are written in advance and no model is called.</li><li><b>Why:</b> models used in a bank must be approved, so the demo shows the control layer around the model. Connecting a model means replacing one line in the pipeline that loads the draft, as long as the model returns the same fixed format.</li></ul>`)}
  </div>
  ${heroFrame()}
  ${exhibit(1, 'A single-transfer CHF 1m rule would miss two of these cases and raise one that the profile already explains', `The ${queue.length} fictional cases in this demo: largest transfer against the client’s profile threshold, computed live by the rules`, profileBullets(), 'Source: fictional data in this demo (src/data/demo.js). Hover a row for details')}
  ${exhibit(2, 'The profile has two edges, amount and country. A flat CHF 1m rule sees neither of these alerts', 'One client’s profile: countries it deals with, and the usual maximum per transfer', `<div class="bc-wrap">${illoProfile()}</div>`, 'Source: profile of the fictional client Meier Textil AG in this demo (CHF 250k per transfer; CH, DE, AT). The CHF 600k transfer is illustrative; the CHF 180k payment to Vietnam is case ' + (queue.find((c) => c.client.id === 'C8')?.id || ''))}
  <div class="acts in" style="margin:16px 0 8px"><a class="btn pri" href="#alerts" style="text-decoration:none">${icon('arrow', 16)} Open the cases</a><a class="btn" href="#how" style="text-decoration:none">How it works</a><a class="btn" href="#audit" style="text-decoration:none">Audit log</a></div>`;
}

// --- Router ----------------------------------------------------------------
const routes = { summary: vSummary, alerts: vAlerts, lab: vLab, how: vHow, audit: vAudit };
const view = document.getElementById('view');
function render(keepScroll) {
  const h = (location.hash || '#summary').slice(1);
  let html, sec;
  if (h.startsWith('alert-')) { html = vAlert(h.slice(6)); sec = 'alerts'; } else { sec = routes[h] ? h : 'summary'; html = routes[sec](); }
  view.innerHTML = html;
  animate(view);
  const navSec = { lab: 'how' }[sec] || sec;
  for (const el of document.querySelectorAll('#nav a,#tabbar a')) {
    if (el.getAttribute('href') === '#' + navSec) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  }
  if (!keepScroll) document.getElementById('sa').scrollTop = 0;
}
view.addEventListener('click', (e) => {
  const sa = document.getElementById('sa');
  const y = sa.scrollTop;
  const act = e.target.closest('[data-act]');
  if (act) {
    const c = queue.find((x) => x.id === act.dataset.id);
    const route = act.dataset.act;
    const pending = needsSecondReviewer(c.client, route);
    state.decided[c.id] = { route, status: pending ? 'pending' : 'done' };
    log.append('Analyst', c.id, `Chose ${R[route].l}${route !== c.route ? ' (overrode the suggestion)' : ''}${pending ? '; waiting for a second reviewer' : ''}`, new Date().toISOString());
  }
  const sec = e.target.closest('[data-second]');
  if (sec) {
    const id = sec.dataset.second;
    state.decided[id].status = 'done';
    log.append('Second reviewer', id, 'Approved the close', new Date().toISOString());
  }
  const lab = e.target.closest('[data-lab]');
  if (lab) state.lab[lab.dataset.lab] = Number(lab.dataset.v);
  if (e.target.closest('[data-tamper]')) {
    const copy = log.entries.map((x) => ({ ...x }));
    if (copy[2]) copy[2].event = copy[2].event.replace(/\d/, '9');
    const r = verifyChain(copy);
    document.getElementById('tamper').textContent = r.ok ? 'Chain still verifies.' : `On a copy, one digit in entry 3 was changed. Verification now fails at entry #${r.brokenAt}. The real log is untouched.`;
    return;
  }
  if (act || sec || lab) { render(true); sa.scrollTop = y; }
});
addEventListener('hashchange', () => render(false));
installTooltip();
render(false);
