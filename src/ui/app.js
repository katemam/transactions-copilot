import * as data from '../data/demo.js';
import { banks, vendors, lessons, law, approaches, sources, URLS, milestones, KINDS, evidence } from '../data/research.js';
import { icon } from './icons.js';
import { hbars, segbar, timeline, flow, animate, installTooltip, exhibit, S1, S2, MUTED, PLUM, OLIVE } from './charts.js';
import { buildQueue } from '../engine/pipeline.js';
import { fmt, fmtDate, pct, needsSecondReviewer, DEFAULTS } from '../engine/rules.js';
import { lifecycleActions } from '../engine/lifecycle.js';
import { createLog, verifyChain } from '../engine/audit.js';
import { generateBook, evaluate, dailySeries, rolling, PLANTED } from '../engine/lab.js';
import { areaChart, lollipops, illoProfile, illoPath, band, mosaic } from './art.js';
import { LOGOS } from '../data/logos.js';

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

const LOGO_KEY = { 'PostFinance': 'postfinance', 'Zürcher Kantonalbank': 'zkb', 'Swissquote': 'swissquote', 'Standard Chartered': 'sc', 'Danske Bank': 'danske', 'Amalgamated Bank (FIS)': 'amalgamated' };
const bankLogo = (name) => {
  if (name === 'HSBC') return `<span class="wm"><span class="wm-i" aria-hidden="true">${LOGOS.hsbcMark}</span>HSBC</span>`;
  const k = LOGO_KEY[name];
  return k ? `<img class="blogo${k === 'danske' ? ' wide' : ''}" src="${LOGOS[k]}" alt="${esc(name)}">` : `<span class="wm">${esc(name)}</span>`;
};
const bankCell = (b) => `${bankLogo(b[0])}<small class="bname">${a(b[1], b[0])} · ${esc(b[2])}</small>`;
const C = { navy: '#003b5c', steel: '#41748d', sky: '#b9d3dc', lime: '#d4ec8e', olive: '#a9c47f', green: '#007a53', ink: '#001e2e' };
const squares = (total, on, cols, size, gap, cOn, cOff) => { let o = ''; for (let i = 0; i < total; i++) o += `<rect x="${(i % cols) * (size + gap)}" y="${Math.floor(i / cols) * (size + gap)}" width="${size}" height="${size}" fill="${i < on ? cOn : cOff}"/>`; const rows = Math.ceil(total / cols); return `<svg width="${cols * (size + gap) - gap}" height="${rows * (size + gap) - gap}" aria-hidden="true">${o}</svg>`; };
const dotRing = (total, on, R = 52) => { let o = ''; for (let ring = 0; ring < 3; ring++) { const r = R - ring * 10, k = Math.round(total / 3); for (let i = 0; i < k; i++) { const t = -Math.PI / 2 + (i / k) * Math.PI * 2; o += `<circle cx="${R + 6 + Math.cos(t) * r}" cy="${R + 6 + Math.sin(t) * r}" r="3.2" fill="${i / k < on / total ? C.navy : C.sky}"/>`; } } return `<svg width="${2 * R + 12}" height="${2 * R + 12}" aria-hidden="true">${o}</svg>`; };
const outsideDot = () => `<svg width="150" height="112" aria-hidden="true"><circle cx="62" cy="56" r="52" fill="${C.navy}"/><circle cx="62" cy="56" r="34" fill="${C.steel}"/><circle cx="128" cy="22" r="14" fill="${C.lime}" stroke="${C.ink}"/><line x1="114" y1="30" x2="96" y2="40" stroke="${C.ink}" stroke-dasharray="3 3"/></svg>`;
const numC = (k, col) => `<div class="nc"><i></i><span style="border-color:${col}">${k}</span><i></i></div>`;
const shift = (k, col, title, text, stat, big, gfx) => `<div class="shf">${numC(k, col)}<h3>${title}</h3><p>${text}</p><div class="shf-st">${stat}</div><div class="shf-big">${big}</div><div class="shf-g">${gfx}</div></div>`;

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
  ${exhibit(7, `Illustration: at ${state.lab.threshold >= 1e6 ? 'CHF ' + state.lab.threshold / 1e6 + 'm' : 'CHF ' + state.lab.threshold / 1e3 + 'k'}, the flat rule finds ${rows[0].caught.length} of 10 patterns; the tuned combination finds ${rows[4].caught.length} of 10 with ${rows[4].cases} cases`, 'Synthetic book of 300 clients over 90 days, by rule design; change the settings above. Illustration only', `<div class="two"><div><div class="note" style="margin-bottom:10px">Cases to review</div>${hbars({ rows: rows.map((r) => ({ label: r.label, value: r.cases, color: r.key === 'flat' || r.key === 'tuned' ? undefined : MUTED, tip: `${r.label}: ${r.cases} cases, ${r.noise} with no planted pattern` })), color: S2 })}</div><div><div class="note" style="margin-bottom:10px">Planted patterns caught, of 10</div>${hbars({ rows: rows.map((r) => ({ label: r.label, value: r.caught.length, color: r.key === 'flat' || r.key === 'tuned' ? undefined : MUTED, tip: `${r.label}: ${r.caught.length} of 10${r.missed.length ? ', missed ' + r.missed.join(', ') : ''}` })), max: 10, color: S2 })}</div></div>`, 'Source: seeded synthetic data (src/engine/lab.js); illustrative, not the performance of any bank')}
  ${(() => { const sr = dailySeries(book, state.lab); const f = sr.flat.reduce((x, y) => x + y, 0); const pr = sr.profile.reduce((x, y) => x + y, 0); return exhibit(8, `Illustration: the flat rule flags ${f} transfers in 90 days; the profile rule with a raised floor flags ${pr}`, 'Synthetic book, flagged transfers per day (7-day average). Area: transfer above the client\u2019s profile multiple or above a floor raised per segment. Line: single transfer at or above the static threshold', `<div class="bc-wrap">${areaChart(rolling(sr.profile), rolling(sr.flat), { h: 170, w: 900, label: 'Flagged transfers per day in the synthetic book, 7-day average' })}</div><div class="mock-leg" style="margin-top:8px"><span><i class="sw ar"></i>Profile rule with raised floor</span><span><i class="sw ln"></i>Flat static rule</span></div>`, 'Source: seeded synthetic data (src/engine/lab.js); illustration only'); })()}
  <section class="glass card in"><div class="ch"><b>${icon('flask', 18)}Rule designs compared</b><span>90 days · 300 synthetic clients</span></div><div class="scroll"><table class="tbl"><thead><tr><th>Design</th><th class="num">Cases</th><th>Planted patterns caught</th><th class="num">Cases with no planted pattern</th><th class="num">of which very wealthy clients</th></tr></thead><tbody>
  ${rows.map((r) => `<tr class="${best && r.key === best.key ? 'best' : ''}"><td data-l="Design">${esc(r.label)}</td><td class="num" data-l="Cases">${r.cases}</td><td data-l="Caught"><span class="dots" aria-hidden="true">${PLANTED.map((p) => `<i class="${r.caught.includes(p.key) ? 'on' : ''}"></i>`).join('')}</span>${r.caught.length} of 10${r.missed.length ? `<div class="note">missed ${r.missed.join(', ')}</div>` : ''}</td><td class="num" data-l="No pattern">${r.noise}</td><td class="num" data-l="Very wealthy">${r.noiseUhnw}</td></tr>`).join('')}
  </tbody></table></div></section>
  <div class="cols" style="margin-top:16px">
   ${card('Planted patterns', 'what each design should find', `<ol>${PLANTED.map((p) => `<li><b>${p.key}</b> ${esc(p.label)}</li>`).join('')}</ol>`)}
   ${card('How to read this', 'synthetic, illustrative', `<ul><li>“Cases with no planted pattern” are mostly legitimate activity the analyst still has to clear. Real books also hide patterns nobody planted, so this is not a false-positive rate.</li><li>At CHF 1m alone, most of these cases come from very wealthy clients whose large transfers are routine.</li><li>Raising the static floor per segment removes much of that noise, while the 7-day total and the dynamic rule keep the planted patterns in view.</li><li>The numbers come from a seeded generator in <code>src/engine/lab.js</code>; they show the mechanism, not the performance of any bank’s system. Any real change would be tested on the bank’s own history and approved by Compliance.</li></ul>`)}
  </div>`;
}

// --- Research --------------------------------------------------------------
function vResearch() {
  return hdr('Research · public sources, re-checked 14 Dec 2026', 'Most banks keep the rules and add AI on top', 'The clearest measured results come from HSBC and DBS. For the newest wave, AI that prepares the investigation, published figures are still vendor claims or projections. Swiss private banks rarely publish their own figures.') +
  `<div class="figs"><div class="glass card fig in"><div class="n">60%</div><p>fewer alerts at HSBC in the UK and Hong Kong with Google Cloud AML AI, while finding 2 to 4 times more suspicious activity than its previous rules-based system (bank-reported). ${a(URLS.hsbc, 'Google Cloud')}</p></div>
  <div class="glass card fig in"><div class="n">About 1/3</div><p>more cases resolved by DBS analysts in the same time, with a model scoring every rule-based alert. ${a(URLS.dbs, 'MIT Press')}</p></div>
  <div class="glass card fig in"><div class="n">Up to 98%</div><p>of rule-based alerts at DBS were false positives; an alert could take two hours or more. ${a(URLS.dbs, 'MIT Press')}</p></div>
  <div class="glass card fig proj in"><div class="n">Over 90%</div><p>less first-level review time projected by Amalgamated Bank with the FIS agent built with support from Anthropic. A projection. ${a(URLS.fis, 'FIS')}</p></div></div>
  ${exhibit(4, 'Against its previous rules-based system, HSBC reports 60% fewer alerts and 2 to 4 times more suspicious activity found', 'Index, previous rules-based system = 100', `${hbars({ rows: [{ label: 'Alerts, before', value: 100, color: MUTED }, { label: 'Alerts, after', value: 40, tip: 'Alerts after go-live: 60% fewer than before' }], max: 400, color: S2 })}<div style="height:14px"></div>${hbars({ rows: [{ label: 'Suspicious activity found, before', value: 100, color: MUTED }, { label: 'Suspicious activity found, after', from: 200, value: 400, display: '200 to 400', tip: 'Suspicious activity found after go-live: 2 to 4 times as much (range shown)' }], max: 400 })}`, `Source: ${a(URLS.hsbc, 'Google Cloud blog, November 2023')}; bank-reported; 12 months after go-live against the 12 months before, UK and Hong Kong`)}
  ${exhibit(5, 'Only four of twelve published examples report a measured result; the rest are vendor claims, projections or give no figures', 'Banks and products in this research, by strength of evidence', hbars({ rows: evidence.map((e, i) => ({ label: e.label, value: e.items.length, color: i < 2 ? undefined : MUTED, tip: `${e.label}: ${e.items.join(', ')}` })), max: 5 }), `Source: ${a('#research', 'sources in the table below')}; classification is my own. Hover a bar to see the names`)}
  ${exhibit(6, 'Adoption moved from screening and fraud models to agents that prepare investigations, while supervisors raised the bar', 'Milestones, 2018 to 2027', timeline(milestones, KINDS), 'Source: bank, vendor and FINMA publications listed under How it works')}
  <section class="glass card in"><div class="ch"><b>${icon('bank', 18)}What banks have done</b><span>Swiss banks first</span></div><div class="scroll"><table class="tbl"><thead><tr><th>Bank</th><th>What they did</th><th>Approach</th><th>Reported result</th><th>Source of claim</th></tr></thead><tbody>${banks.map((b) => `<tr><td data-l="Bank">${bankCell(b)}</td><td data-l="What">${esc(b[3])}</td><td data-l="Approach">${esc(b[4])}</td><td data-l="Result">${esc(b[5])}</td><td data-l="Claimed by">${esc(b[6])}</td></tr>`).join('')}</tbody></table></div></section>
  <section class="glass card in" style="margin-top:16px"><div class="ch"><b>Products that already exist</b><span>build or buy</span></div><div class="scroll"><table class="tbl"><thead><tr><th>Product</th><th>What it does</th><th>Evidence</th></tr></thead><tbody>${vendors.map((v) => `<tr><td data-l="Product">${a(v[1], v[0])}</td><td data-l="Does">${esc(v[2])}</td><td data-l="Evidence">${esc(v[3])}</td></tr>`).join('')}</tbody></table></div><div class="cb note">Vendor figures are the vendor’s own. Whichever product is chosen, the same three controls are needed: citations checked in code, a routing floor set by rules, and an evaluation on the bank’s own historical alerts.</div></section>
  <div class="cols" style="margin-top:16px">${lessons.map((l) => card(a(l.url, l.title), '', `<ul>${l.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>`)).join('')}</div>
  <p class="note in" style="margin:16px 0 0;color:rgba(22,32,27,.75)">How these approaches fit transactions outside the profile: ${a('#approaches', 'Approaches')}.</p>`;
}

function vApproaches() {
  return hdr('Approaches', 'Combine them: profile triggers, a ranked queue, a copilot that prepares the case', 'All of these keep the rules and leave the decision with a person. Fit ratings are my assessment for transactions outside the client profile.') +
  `<section class="glass card in">${approaches.map((x, i) => `<div class="ap"><div><h3>${icon(['spark', 'target', 'scale', 'users', 'chain', 'layers'][i], 18)} ${esc(x[0])}</h3><div class="bar apbar" role="img" aria-label="Fit ${x[2]} of 100" tabindex="0" data-tip="Fit ${x[2]} of 100 (my assessment)"><i style="--w:${x[2]}%"></i></div><span class="note">Fit for transactions outside the profile</span></div><div><p>${esc(x[1])}</p><p class="note" style="font-size:13.5px">${esc(x[3])}</p></div></div>`).join('')}</section>`;
}

// --- How it works ----------------------------------------------------------
function vHow() {
  const steps = [['Alert fires', 'A transfer goes beyond the client\u2019s profile (amount or country), or a transfer or 7-day total reaches the CHF 1m floor. Alerts of one client in 7 days become one case.'], ['Checks run in code', 'Profile deviation, counterparty, country, pass-through, structuring, PEP. Each flag is hard or soft.'], ['Draft prepared', 'The model reads the client file and drafts an assessment, quoting its sources.'], ['Draft checked in code', 'Quotes not found in the file are dropped. The route can be stricter than the code floor, never looser.'], ['Analyst decides', 'Close, ask the RM or escalate. Higher-risk closes need a second reviewer. Everything is logged.']];
  return hdr('How it works', 'Rules decide what is checked. The model drafts. Code checks the model. A person decides.', 'A copilot between the alert and the analyst, so every case starts from a complete, sourced picture instead of an empty screen.') +
  `${exhibit(2, 'Every alert ends in one of two places: closed with an updated profile, or with Compliance', 'From alert to decision, and where the copilot helps', processPath(), 'Source: AMLA Art. 6 para. 2 and Art. 9; AMLO-FINMA Art. 14 and 20. Simplified: who reviews first (front office, business risk or Compliance) and the deadlines differ by bank')}
  <div class="in" style="margin-bottom:16px">${flow(steps.map((x, i) => ({ icon: icon(['bell', 'scale', 'spark', 'shield', 'users'][i], 22), title: x[0], text: x[1], accent: i === 4 })))}</div>
  ${card('Target architecture inside a bank', 'nothing leaves approved infrastructure', `<div class="arch"><div><b>Transaction monitoring</b>Existing rules engine raises the alert</div><div><b>Context service</b>Reads core banking, KYC system, RM notes and documents, read-only</div><div class="code"><b>Rules and policy</b>Checks, routing floor, four-eyes, in code and versioned</div><div class="llm"><b>Approved model</b>Bank-hosted or approved endpoint; drafts with citations in a fixed schema</div><div class="code"><b>Gates</b>Schema, citation and route checks before display</div><div><b>Case UI</b>Analyst decides; RM requests; second review</div><div><b>Audit store</b>Insert-only, hash-chained; feeds periodic review</div></div><p class="note" style="margin:12px 0 0">Details and trade-offs in docs/ARCHITECTURE.md of the repository.</p>`)}
  <div class="cols" style="margin:16px 0">
   ${card('Controls', '', '<ul><li>The AI never closes a case or decides on a report to MROS.</li><li>Every statement quotes a document of the same client; the quote is checked in code.</li><li>Amounts, dates and limits are computed in code, never by the model.</li><li>The model can only make the route stricter than the code floor.</li><li>Closing a higher-risk relationship needs a second reviewer.</li><li>Client data stays on approved infrastructure; every step is logged.</li></ul>')}
   ${card('How to measure it', 'before any rollout', '<ul><li>Run on anonymised historical alerts and compare the route with the analyst’s actual decision.</li><li>Track citation drop rate, handling time per case and how often drafts are accepted with few edits.</li><li>Count how often a second reviewer rejects a rationale.</li><li>Report escalations the copilot would have missed separately: that number must be zero before go-live.</li></ul>')}
   ${card('Legal basis', 'Switzerland', `<ul>${law.map((l) => `<li><b>${esc(l.ref)}.</b> ${esc(l.text)}</li>`).join('')}</ul><p class="note">Sources: ${a(URLS.amloText, 'AMLO-FINMA (English, status 2019)')}, ${a(URLS.finmaAmlo, 'FINMA, Nov 2026')}. Check the current consolidated text on fedlex.admin.ch.</p>`)}
  </div>
  <div class="cols" style="margin-bottom:16px">
   ${card('Open questions for the team', '', '<ol><li>Is the threshold set per client from the profile, with a bank-wide amount such as CHF 1m as a backstop? How are tolerance bands set?</li><li>Do RMs record expected large transfers in advance, so alerts can be matched to them?</li><li>How many threshold alerts a month, and how long does one take?</li><li>What share closes without escalation?</li><li>Which systems does the analyst open for one alert?</li><li>Is there a template for the rationale, and who reviews it?</li><li>Are anonymised historical alerts available for testing?</li><li>Which models and infrastructure are approved?</li></ol>')}
   ${card('More in this demo', '', `<ul><li>${a('#lab', 'Threshold lab')}: static and dynamic rules on synthetic data (illustration, not evidence).</li><li>${a('#approaches', 'Approaches')}: options and how well each fits.</li><li>${a('#audit', 'Audit log')}: every step of every case, hash-chained.</li></ul>`, 'layers')}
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

function sectSplit(small, title, text, illo) {
  return `${band()}<div class="split in"><div><h2 class="sect" style="margin-top:0"><small>${small}</small>${title}</h2><p class="split-p">${text}</p></div><figure class="artcard">${illo}</figure></div>`;
}

// --- Executive summary -----------------------------------------------------
function vSummary() {
  const bankRows = [banks[4], banks[5], banks[0], banks[6], banks[1]];
  const step = (n, ic, t, d) => `<li><span class="num">${n}</span><div><b>${icon(ic, 16)} ${t}</b><p>${d}</p></div></li>`;
  const missed = queue.filter((c) => !c.reasons.includes('bank_floor')).length;
  return `<section class="cover in"><div class="cover-art">${mosaic()}</div>
   <div class="cover-t"><div class="kick">Research note and working demo · December 2026</div>
   <h1>When a transfer doesn’t fit the client</h1>
   <p>What should happen when a transfer goes beyond what the client’s profile leads us to expect, for example CHF 1m against a declared CHF 400k a year? What if the payment goes to a country the client never dealt with, such as Vietnam? And what have other banks done with AI here?</p></div></section>
  <section class="four in"><h2 class="big-h">The <span class="hl">four</span> things to know</h2>
   <div class="pillh">The trigger</div>
   <div class="g2">${shift(1, C.navy, 'The threshold is the client’s own', 'The KYC profile says what is normal for each client. A transfer outside that range deserves a look. A flat amount like CHF 1m stays as a safety net.', `Of the ${queue.length} fictional cases, ${missed} would pass a single-transfer CHF 1m rule without an alert`, `${missed} of ${queue.length}`, squares(queue.length, missed, 4, 22, 6, C.green, C.sky))}
   ${shift(2, C.navy, 'A new country asks the same question', 'Not “is this country bad?” but “does it fit this client?”. If the client confirms it, the country goes into the profile.', 'A payment to Vietnam that sits inside the amount limit but outside the country list', 'CHF 180k', outsideDot())}</div>
   <div class="pillh l">The response</div>
   <div class="g2">${shift(3, C.olive, 'Most alerts turn out to be fine', 'Clarify the background and purpose. Explained and documented: close and update the profile. Not plausible: Compliance, and MROS if there is a reasonable suspicion.', `Share of alerts at DBS that were false positives before it added machine learning (${a(URLS.dbs, 'MIT Press')})`, 'up to 98%', squares(100, 98, 20, 7, 2, C.navy, C.lime))}
   ${shift(4, C.olive, 'AI earns its place in the slow part', 'Banks keep their rules and add AI on top: to rank alerts, or to prepare the investigation. Gathering context and writing the rationale is where time goes.', `Fewer alerts at HSBC after moving to an AI model, with 2 to 4 times more suspicious activity found (bank-reported, ${a(URLS.hsbc, 'Google Cloud')})`, '60%', dotRing(90, 54))}</div>
  </section>
  <div class="quote in">The question is never only “is this amount high?” It is “does this make sense <span class="hl">for this client</span>?”</div>
  ${band()}
  ${heroFrame()}

  ${sectSplit('1 · The CHF 1m threshold', 'What is unusual depends on who the client is', 'The KYC profile says what to expect from each client: how much per transfer, which countries, which one-off events. A case starts when a transfer leaves that envelope. A bank-wide amount such as CHF 1m stays as a backstop.', illoProfile())}
  ${exhibit(1, 'The client’s profile, not one amount, decides what is unusual: a single-transfer CHF 1m rule would miss two of these cases and raise one the profile already explains', `The ${queue.length} fictional cases in this demo: largest transfer against the client’s profile threshold`, profileBullets(), 'Source: fictional data in this demo (src/data/demo.js). Hover a row for details')}
  <div class="cols" style="margin-bottom:16px">
   ${card('Reading the exhibit', '', `<ul><li><b>J. Lindqvist</b> paid CHF 960k to 975k three times. Each is below CHF 1m, so a flat rule stays silent; each is almost 4 times his profile.</li><li><b>M. Bianchi</b> received CHF 4.5m, far above CHF 1m, but it is the second instalment of a documented company sale. The profile expects it.</li><li>FINMA’s 2024 reviews found that some banks lacked this mix of static and dynamic criteria, which led both to missed cases and to many false alarms.</li></ul>`, 'search')}
   ${card('A payment to a new country', 'for example Vietnam', `<ul><li><b>Meier Textil AG</b> paid only CHF 180k, but to Vietnam, a country its profile does not list. Only a profile rule notices.</li><li>Check purpose and counterparty against the profile, the bank’s country risk list and sanctions screening (a separate control).</li><li>If the client confirms a new supplier, add the country to the profile so the next payment does not alert. ${a('#alert-' + (queue.find((c) => c.client.id === 'C8')?.id || '').toLowerCase(), 'See the case')}</li></ul>`, 'route')}
  </div>

  ${sectSplit('2 · After the alert', 'What the bank does once an alert is raised', 'An alert is a question to answer. The bank clarifies the background and purpose, asks the RM for documents if needed, and ends in one of two places: closed with an updated profile, or with Compliance.', illoPath())}
  ${exhibit(2, 'Every alert ends in one of two places: closed with an updated profile, or with Compliance', 'From alert to decision, and where the copilot helps', processPath(), 'Source: AMLA Art. 6 para. 2 and Art. 9; AMLO-FINMA Art. 14 and 20. Simplified: who reviews first (front office, business risk or Compliance) and the deadlines differ by bank')}
  ${card('How many times is acceptable?', 'no fixed number in law', `<ul><li>Each transfer outside the profile needs its own plausible, documented explanation.</li><li>A second exceedance within 12 months is a signal to check whether the profile is out of date. Repeated ones call for a profile update with evidence, or a review of the risk class.</li><li>The demo counts earlier exceedances for every case (Northgate Holdings: 2 in 12 months).</li></ul>`, 'clock')}

  ${band()}
  <h2 class="sect in"><small>3 · Other banks</small>Most banks keep the rules and add AI on top</h2>
  ${exhibit(3, 'The clearest measured results come from HSBC and DBS; for the newest wave, AI that prepares the investigation, published figures are still vendor claims or projections', 'Selected banks; the full list, vendors and sources are under Banks', `<div class="scroll"><table class="tbl"><thead><tr><th>Bank</th><th>What they did</th><th>Reported result</th><th>Claimed by</th></tr></thead><tbody>${bankRows.map((b) => `<tr><td data-l="Bank">${bankCell(b)}</td><td data-l="What">${esc(b[3])}</td><td data-l="Result">${esc(b[5])}</td><td data-l="Claimed by">${esc(b[6])}</td></tr>`).join('')}</tbody></table></div>`, `Source: public bank, vendor and law firm publications, re-checked 14 Dec 2026; ${a('#research', 'all sources')}`)}

  ${card('What I would propose', 'three steps', `<ol class="recs">
    ${step(1, 'users', 'Make the profile the trigger', 'Amount, countries and counterparties from each client’s profile, a 7-day total, and CHF 1m as a backstop. Calibrated by Compliance on the bank’s own history.')}
    ${step(2, 'shield', 'Add a copilot with hard controls', 'It drafts the rationale and the RM request, quoting the client file. Code checks every quote and sets the minimum route; people decide.')}
    ${step(3, 'route', 'Test it in shadow mode first', 'Run it on anonymised past alerts and compare with what analysts decided. Escalations it would have missed must be zero.')}
   </ol>`, 'target')}
  <div class="acts in" style="margin:16px 0 8px"><a class="btn pri" href="#alerts" style="text-decoration:none">${icon('arrow', 16)} Open the cases</a><a class="btn" href="#research" style="text-decoration:none">Banks in detail</a><a class="btn" href="#how" style="text-decoration:none">How it works</a></div>`;
}

// --- Router ----------------------------------------------------------------
const routes = { summary: vSummary, alerts: vAlerts, lab: vLab, research: vResearch, approaches: vApproaches, how: vHow, audit: vAudit };
const view = document.getElementById('view');
function render(keepScroll) {
  const h = (location.hash || '#summary').slice(1);
  let html, sec;
  if (h.startsWith('alert-')) { html = vAlert(h.slice(6)); sec = 'alerts'; } else { sec = routes[h] ? h : 'summary'; html = routes[sec](); }
  view.innerHTML = html;
  animate(view);
  const navSec = { lab: 'how', audit: 'how', approaches: 'research' }[sec] || sec;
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
