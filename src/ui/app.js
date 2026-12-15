import * as data from '../data/demo.js';
import { localizeFr } from '../data/demo.fr.js';
import { law, sources, URLS } from '../data/research.js';
import { icon } from './icons.js';
import { hbars, segbar, flow, animate, installTooltip, exhibit, setExhibitWord, S1, S2, MUTED, PLUM, OLIVE } from './charts.js';
import { buildQueue } from '../engine/pipeline.js';
import { fmt, fmtDate, needsSecondReviewer, DEFAULTS } from '../engine/rules.js';
import { lifecycleActions } from '../engine/lifecycle.js';
import { createLog, verifyChain } from '../engine/audit.js';
import { generateBook, evaluate, dailySeries, rolling, PLANTED } from '../engine/lab.js';
import { areaChart, lollipops, mosaic, illoProfile } from './art.js';
import { UI } from '../i18n/ui.js';

// --- Language ----------------------------------------------------------------
// English is the default. ?lang=fr in the address, or the switch in the header,
// shows the French version. The choice is remembered in this browser.
const DATA = { en: data, fr: localizeFr(data) };
const QUEUES = { en: buildQueue(DATA.en, DEFAULTS, 'en'), fr: buildQueue(DATA.fr, DEFAULTS, 'fr') };
const pickLang = () => {
  const fromUrl = new URLSearchParams(location.search).get('lang');
  if (fromUrl === 'fr' || fromUrl === 'en') return fromUrl;
  try { const saved = localStorage.getItem('tc-lang'); if (saved === 'fr' || saved === 'en') return saved; } catch { /* storage unavailable */ }
  return 'en';
};
let lang = pickLang();
let T = UI[lang];
let D = DATA[lang];
let queue = QUEUES[lang];

// --- Audit log: one chain, each event stored in both languages ---------------
const log = createLog();
const both = (f) => ({ en: f(UI.en, QUEUES.en), fr: f(UI.fr, QUEUES.fr) });
const whyOf = (c) => c.checks.find((k) => k.id === 'trigger').label.replace(/^[^:]+:\s*/, '');
QUEUES.en.forEach((c, i) => {
  const at = (h) => `${c.date}T${h}:00Z`;
  const ev = (f) => both((t, qs) => f(t, qs[i]));
  log.append('System', c.id, ev((t, k) => t.logRaised(whyOf(k))), at('05:00'));
  log.append('Code', c.id, ev((t, k) => t.logChecks(k.checks.length, k.checks.filter((x) => x.status === 'flag').length, t.route[k.floor.route].s)), at('05:00'));
  log.append('Copilot', c.id, ev((t, k) => t.logDraft(k.draft.citations.length, t.route[k.modelRoute].l)), at('05:01'));
  log.append('Code', c.id, ev((t, k) => t.logGate(k.verified.length, k.dropped.length, k.dropped.map((d) => d.reason).join('; '))), at('05:01'));
  if (c.route !== c.modelRoute) log.append('Code', c.id, ev((t, k) => t.logRoute(t.route[k.modelRoute].l, t.route[k.route].l)), at('05:01'));
});
const evText = (e) => (typeof e.event === 'string' ? e.event : e.event[lang]);

const state = { decided: {}, lab: { threshold: 1_000_000, k: 3 } };
let book;

// --- Helpers -----------------------------------------------------------------
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const TONE = { close: 't-brand', ask: 't-med', esc: 't-high' };
const badge = (t, txt, dot) => `<span class="badge ${t}${dot ? ' dotb' : ''}">${esc(txt)}</span>`;
const riskB = (r) => (r === 'higher' ? badge('t-high', T.risk.higher) : badge('t-low', T.risk.standard));
const hdr = (eb, t, d) => `<header class="hdr in">${eb ? `<div class="eyebrow">${eb}</div>` : ''}<h1>${t}</h1>${d ? `<p>${d}</p>` : ''}</header>`;
const mHide = (h) => h.replace('class="', 'class="m-hide ');
const card = (title, aside, body, ic) => `<section class="glass card in"><div class="ch"><b>${ic ? icon(ic, 18) : ''}${title}</b>${aside ? `<span>${aside}</span>` : ''}</div><div class="cb">${body}</div></section>`;
const a = (url, text) => (url.startsWith('#') ? `<a href="${url}">${esc(text)}</a>` : `<a href="${url}" target="_blank" rel="noopener">${esc(text)}</a>`);
const ratioOf = (c) => Math.max(...c.txns.map((t) => t.amountCHF)) / c.client.expected.maxSingleCHF;
const reasonShort = (c) => c.reasons.map((r) => (r === 'profile_amount' ? T.profileTimes(T.dec(ratioOf(c))) : T.reason[r])).join(' · ');
const profileText = (cl) => `${T.perTransfer(fmt(cl.expected.maxSingleCHF))} · ${(cl.expected.countries || []).map((x) => D.countries[x].name).join(', ')}`;
const dirKey = (c) => (c.kind === 'cumulative' ? 'cumulative' : c.txns.length > 1 ? 'both' : c.txns[0].dir);
const caseAmount = (c) => (c.kind === 'cumulative' ? c.txns.reduce((s, t) => s + t.amountCHF, 0) : Math.max(...c.txns.map((t) => t.amountCHF)));
const ccy = (t) => (t.ccy === 'CHF' ? fmt(t.amount) : `${t.ccy} ${T.num(t.amount)} (${fmt(t.amountCHF)})`);
const caseOf = (cid) => queue.find((c) => c.client.id === cid);

// --- Cases -------------------------------------------------------------------
function vAlerts() {
  const open = queue.filter((c) => !state.decided[c.id] || state.decided[c.id].status === 'pending').length;
  return `<div class="home-grid"><aside class="in"><div class="clock">${T.clock}</div>
  <p class="sum">${T.openOf(open, queue.length)}</p>
  <p class="hint">${T.queueHint}</p></aside>
  <section class="glass card in" aria-label="${T.queueAria}"><div class="ch"><b>${T.queueTitle}</b><span>${T.queueAside}</span></div><ul class="q">${queue
    .map((c) => {
      const d = state.decided[c.id];
      const st = d ? (d.status === 'pending' ? badge('t-info', T.awaiting, true) : badge(TONE[d.route], T.route[d.route].done, true)) : badge(c.route === 'close' ? 't-out' : TONE[c.route], T.suggested(T.route[c.route].s));
      return `<li><a class="row" href="#alert-${c.id.toLowerCase()}"><div class="who"><span class="av">${c.client.initials}</span><div><div class="nm">${esc(c.client.name)}</div><div class="sub">${c.id} · ${esc(reasonShort(c))}</div></div></div><span class="chev" aria-hidden="true">›</span><div class="meta2"><div class="amt">${fmt(caseAmount(c))}</div><div>${riskB(c.client.risk)}</div><div>${st}</div></div></a></li>`;
    })
    .join('')}</ul></section></div>`;
}

function vAlert(id) {
  const c = queue.find((x) => x.id.toLowerCase() === id);
  if (!c) return vAlerts();
  const d = state.decided[c.id];
  const cl = c.client;
  const action = c.route === 'close' ? c.draft.text : c.route === 'ask' ? T.askRm(c.rmRequest) : T.escAction;
  const mark = (k) => (k.status === 'pass' ? ['ok', '✓', T.icon.pass] : k.status === 'info' ? ['inf', 'i', T.icon.info] : k.severity === 'context' ? ['ctx', '!', T.icon.context] : ['fl', '!', T.icon.flag]);
  const counterparties = [...new Set(c.txns.map((t) => t.counterparty))].join(', ');
  const countriesTxt = [...new Set(c.txns.map((t) => D.countries[t.cpCountry].name))].join(', ');
  const life = d && d.status === 'done' ? lifecycleActions(d.route, c.checks, cl, c.prior, lang) : c.lifecycle;
  const caseLog = log.entries.filter((e) => e.caseId === c.id);
  const human = (e) => e.actor === 'Analyst' || e.actor === 'Second reviewer';

  return `<a class="back in" href="#alerts">${T.back}</a>
  <header class="hdr in" style="margin-bottom:20px"><div class="eyebrow">${c.id} · ${fmtDate(c.date, lang)}</div><h1>${esc(T.caseTitle(cl.name, T.dir[dirKey(c)], fmt(caseAmount(c))))}</h1>
  <div class="props"><div class="prop"><span>${T.prop.cp}</span><span>${esc(counterparties)}</span></div><div class="prop"><span>${T.prop.country}</span><span>${esc(countriesTxt)}</span></div><div class="prop"><span>${T.prop.thr}</span><span>${esc(profileText(cl))}</span></div><div class="prop"><span>${T.prop.why}</span><span>${esc(whyOf(c))}</span></div><div class="prop"><span>${T.prop.rm}</span><span>${esc(cl.rm)}</span></div></div></header>
  <div class="dgrid"><div class="col">
   <section class="gdark ai in"><h3><span class="dot"></span>${T.aiTitle} <span class="sev" style="color:rgba(255,255,255,.5)">${T.aiNote}</span></h3><p>${esc(c.draft.text)}</p>
    ${c.verified.map((v) => `<div class="cite"><b>${esc(v.title)}<span class="ver">${T.verified}</span></b>${esc(T.quote(v.quote))}</div>`).join('')}
    ${c.dropped.map((v) => `<div class="dropbox"><b>${esc(T.dropped(v.reason))}</b>${esc(T.claimed(v.title))} <s>${esc(T.quote(v.quote))}</s></div>`).join('')}
    <div class="routes"><div class="rbox">${T.proposed}<b>${T.route[c.modelRoute].l}</b></div><div class="rbox">${T.after}<b>${T.route[c.route].l}</b></div></div>
    ${c.notes.map((n) => `<div class="rnote">${esc(n)}</div>`).join('')}
    <div class="sugg"><b>${T.suggestedAction}</b> ${esc(action)}</div></section>
   <section class="glass card in"><div class="ch"><b>${T.decision}</b><span>${T.decisionAside}</span></div><div class="cb">
    ${d && d.status === 'pending' ? `<p class="pend">${T.pending} <button class="btn" data-second="${c.id}" style="margin-top:8px">${T.approve}</button></p>` : ''}
    ${d && d.status === 'done' ? `<p style="margin:0 0 12px">${T.decided} ${badge(TONE[d.route], T.route[d.route].l, true)} <span class="note">${d.route === c.route ? T.same : T.overrode}</span></p>` : ''}
    <div class="acts">${['close', 'ask', 'esc'].map((k) => `<button class="btn${k === c.route ? ' pri' : ''}${k === 'esc' && k !== c.route ? ' esc' : ''}" data-act="${k}" data-id="${c.id}">${T.route[k].l}${k === 'close' && cl.risk === 'higher' ? T.needs2nd : ''}</button>`).join('')}</div></div></section>
   ${card(T.lifecycle, d && d.status === 'done' ? T.lcAfter : T.lcIf, `<ul class="life">${life.map((x) => `<li>${esc(x)}</li>`).join('') || `<li>${T.lcNone}</li>`}</ul>`)}
  </div><div class="col">
   ${card(T.transfers, `${c.txns.length}`, `<ul class="txl">${c.txns.map((t) => `<li><span>${fmtDate(t.date, lang)} · ${t.dir === 'in' ? T.from : T.to} ${esc(t.counterparty)}</span><b>${ccy(t)}</b><small>${esc(t.note)} · ${esc(D.countries[t.cpCountry].name)}</small></li>`).join('')}</ul>`)}
   ${card(T.context, riskB(cl.risk), `<dl class="kv"><dt>${T.kv.profile}</dt><dd>${esc(cl.segment)}</dd><dt>${T.kv.aum}</dt><dd>${fmt(cl.aumCHF)}</dd><dt>${T.kv.max}</dt><dd>${T.perTransfer(fmt(cl.expected.maxSingleCHF))}</dd><dt>${T.kv.sow}</dt><dd>${esc(cl.sow)}</dd><dt>${T.kv.sof}</dt><dd>${esc(cl.sof)}</dd></dl>`)}
   ${card(T.checks, T.checksAside, `<ul class="checks">${c.checks.map((k) => { const [cls, sym, lab] = mark(k); return `<li><span class="ic ${cls}" aria-label="${lab}">${sym}</span><span>${esc(k.label)}${k.severity === 'hard' ? `<span class="sev">${T.hard}</span>` : k.severity === 'soft' ? `<span class="sev">${T.soft}</span>` : ''}</span></li>`; }).join('')}</ul><p class="note" style="margin:12px 0 0">${T.floorNote(T.route[c.floor.route].l, c.floor.needsEvidence)}</p>`)}
   ${card(T.trail, T.trailAside, `<ol class="tl">${caseLog.map((e) => `<li class="${human(e) ? 'hum' : ''}">${esc(evText(e))}<small>${esc(T.actor[e.actor] || e.actor)} · ${e.at.slice(11, 16)} · #${e.hash}</small></li>`).join('')}</ol>`)}
  </div></div>`;
}

// --- Threshold lab -----------------------------------------------------------
function vLab() {
  book ||= generateBook();
  const rows = evaluate(book, state.lab).map((r) => ({ ...r, label: designLabel(r.key) }));
  const segBtn = (key, vals, f) => `<div class="seg" role="group">${vals.map((v) => `<button data-lab="${key}" data-v="${v}" aria-pressed="${state.lab[key] === v}">${f(v)}</button>`).join('')}</div>`;
  const best = rows.filter((r) => r.caught.length === 10).sort((x, y) => x.cases - y.cases)[0];
  const sr = dailySeries(book, state.lab);
  const flatN = sr.flat.reduce((x, y) => x + y, 0);
  const profN = sr.profile.reduce((x, y) => x + y, 0);
  return hdr(T.labEyebrow, T.labTitle, T.labIntro) +
  `<section class="glass card answer in"><h2>${icon('warn', 18)} ${T.labRead}</h2><p>${T.labP1}</p><p>${T.labP2(a(URLS.finmaFindings, 'FINMA'))}</p></section>
  <div class="ctrl in"><label>${T.labStatic} ${segBtn('threshold', [250_000, 500_000, 1_000_000, 2_000_000, 5_000_000], T.short)}</label><label>${T.labDyn(segBtn('k', [2, 3, 5], (v) => `${v}×`))}</label></div>
  ${exhibit(4, T.ex4Title(T.chf(state.lab.threshold), rows[0].caught.length, rows[4].caught.length, rows[4].cases), T.ex4Sub, `<div class="two"><div><div class="note" style="margin-bottom:10px">${T.casesToReview}</div>${hbars({ rows: rows.map((r) => ({ label: r.label, value: r.cases, color: r.key === 'flat' || r.key === 'tuned' ? undefined : MUTED, tip: T.tipCases(r.label, r.cases, r.noise) })), color: S2 })}</div><div><div class="note" style="margin-bottom:10px">${T.caughtOf10}</div>${hbars({ rows: rows.map((r) => ({ label: r.label, value: r.caught.length, color: r.key === 'flat' || r.key === 'tuned' ? undefined : MUTED, tip: T.tipCaught(r.label, r.caught.length, r.missed.join(', ')) })), max: 10, color: S2 })}</div></div>`, T.ex4Src)}
  ${mHide(exhibit(5, T.ex5Title(flatN, profN), T.ex5Sub, `<div class="bc-wrap">${areaChart(rolling(sr.profile), rolling(sr.flat), { h: 170, w: 900, label: T.ex5Aria })}</div><div class="mock-leg" style="margin-top:8px"><span><i class="sw ar"></i>${T.legProfile}</span><span><i class="sw ln"></i>${T.legFlat}</span></div>`, T.ex5Src))}
  <section class="glass card in m-hide"><div class="ch"><b>${icon('flask', 18)}${T.designs}</b><span>${T.designsAside}</span></div><div class="scroll"><table class="tbl"><thead><tr><th>${T.th.design}</th><th class="num">${T.th.cases}</th><th>${T.th.caught}</th><th class="num">${T.th.noise}</th><th class="num">${T.th.uhnw}</th></tr></thead><tbody>
  ${rows.map((r) => `<tr class="${best && r.key === best.key ? 'best' : ''}"><td data-l="${T.th.design}">${esc(r.label)}</td><td class="num" data-l="${T.th.cases}">${r.cases}</td><td data-l="${T.th.caught}"><span class="dots" aria-hidden="true">${PLANTED.map((p) => `<i class="${r.caught.includes(p.key) ? 'on' : ''}"></i>`).join('')}</span>${T.ofTen(r.caught.length)}${r.missed.length ? `<div class="note">${T.missed(r.missed.join(', '))}</div>` : ''}</td><td class="num" data-l="${T.th.noise}">${r.noise}</td><td class="num" data-l="${T.th.uhnw}">${r.noiseUhnw}</td></tr>`).join('')}
  </tbody></table></div></section>
  <div class="cols" style="margin-top:16px">
   ${mHide(card(T.planted, T.plantedAside, `<ol>${PLANTED.map((p) => `<li><b>${p.key}</b> ${esc(T.plantedLabel[p.key] || p.label)}</li>`).join('')}</ol>`))}
   ${card(T.howRead, T.howReadAside, `<ul>${T.howReadList.map((x) => `<li>${x}</li>`).join('')}</ul>`)}
  </div>`;
}
function designLabel(key) {
  const t = T.chf(state.lab.threshold);
  return { flat: T.design.flat(t), flatcum: T.design.flatcum(t), dyn: T.design.dyn(state.lab.k), all: T.design.all, tuned: T.design.tuned }[key];
}

// --- How it works ------------------------------------------------------------
function vHow() {
  const lawRows = T.law || law.map((l) => [l.ref, l.text]);
  return hdr(T.howEyebrow, T.howTitle, T.howIntro) +
  `${exhibit(3, T.ex3Title, T.ex3Sub, processPath(), T.ex3Src)}
  <div class="in m-hide" style="margin-bottom:16px">${flow(T.steps.map((x, i) => ({ icon: icon(['bell', 'scale', 'spark', 'shield', 'users'][i], 22), title: x[0], text: x[1], accent: i === 4 })))}</div>
  ${mHide(card(T.arch, T.archAside, `<div class="arch">${T.archItems.map(([b, t], i) => `<div class="${i === 2 || i === 4 ? 'code' : i === 3 ? 'llm' : ''}"><b>${b}</b>${t}</div>`).join('')}</div><p class="note" style="margin:12px 0 0">${T.archNote}</p>`))}
  <div class="cols" style="margin:16px 0">
   ${card(T.controls, '', `<ul>${T.controlsList.map((x) => `<li>${x}</li>`).join('')}</ul>`)}
   ${card(T.measure, T.measureAside, `<ul>${T.measureList.map((x) => `<li>${x}</li>`).join('')}</ul>`)}
   ${card(T.legal, T.legalAside, `<ul>${lawRows.map(([r, t]) => `<li><b>${esc(r)}.</b> ${esc(t)}</li>`).join('')}</ul><p class="note">${T.legalNote(a(URLS.amloText, T.amloLink), a(URLS.finmaAmlo, T.finmaLink))}</p>`)}
  </div>
  <div class="cols" style="margin-bottom:16px">
   ${card(T.more, '', `<ul><li>${T.moreLab(a('#lab', T.labLink))}</li><li>${T.moreAudit(a('#audit', T.auditLink))}</li></ul>`, 'layers')}
   ${card(T.sources, '', `<ul class="src">${sources.filter((s) => /FINMA|AMLO|Wolfsberg/.test(s[0])).map((s) => `<li>${a(s[1], s[0])}</li>`).join('')}</ul><p class="note" style="margin:10px 0 0">${T.sourcesNote}</p>`)}
  </div>`;
}

// --- Audit -------------------------------------------------------------------
function vAudit() {
  const v = verifyChain(log.entries);
  const ev = log.entries.slice().reverse();
  const human = (e) => e.actor === 'Analyst' || e.actor === 'Second reviewer';
  return hdr(T.auditEyebrow, T.auditTitle, T.auditIntro) +
  `<section class="glass card in"><div class="ch"><b>${T.events}</b><span class="chain">${v.ok ? badge('t-brand', T.chainOk(log.entries.length), true) : badge('t-high', T.chainBroken(v.brokenAt), true)} <button class="btn" data-tamper style="height:32px">${T.tamperBtn}</button></span></div><div class="cb"><p id="tamper" class="note" style="margin:0 0 12px" aria-live="polite"></p><ol class="tl">${ev.map((e) => `<li class="${human(e) ? 'hum' : ''}">${esc(e.caseId)}: ${esc(evText(e))}<small>${esc(T.actor[e.actor] || e.actor)} · ${e.at.slice(0, 10)} ${e.at.slice(11, 16)} · #${e.hash} ← #${e.prev}</small></li>`).join('')}</ol></div></section>`;
}

// --- Shared blocks -----------------------------------------------------------
function processPath() {
  const P = T.pp;
  const node = (n, ic, t, d, tag) => `<div class="pp-n"><div class="pp-h"><span class="pp-k">${n}</span>${icon(ic, 18)}<b>${t}</b></div><p>${d}</p><span class="pp-tag">${icon('spark', 13)} ${tag}</span></div>`;
  return `<div class="pp">
   <div class="pp-row">${node(1, 'bell', P.alert, P.alertT, P.alertTag)}${node(2, 'search', P.clarify, P.clarifyT, P.clarifyTag)}${node(3, 'users', P.ask, P.askT, P.askTag)}</div>
   <div class="pp-split" aria-hidden="true"><i></i><i></i></div>
   <div class="pp-branches">
    <div class="pp-b ok"><b>${icon('shield', 16)} ${P.ok}</b><ol><li>${P.ok1}</li><li>${P.ok2}</li></ol><span class="pp-tag">${icon('spark', 13)} ${P.okTag}</span></div>
    <div class="pp-b bad"><b>${icon('warn', 16)} ${P.bad}</b><ol><li>${P.bad1}</li><li>${P.bad2}</li></ol><span class="pp-tag">${icon('spark', 13)} ${P.badTag}</span></div>
   </div></div>`;
}

function profileBullets() {
  const B = T.bl;
  const floor = DEFAULTS.bankFloorCHF;
  const rows = queue.map((c) => {
    const t = c.txns.reduce((x, y) => (y.amountCHF > x.amountCHF ? y : x));
    const oneOff = !!c.checks.find((k) => k.id === 'deviation')?.oneOff;
    return { c, amt: t.amountCHF, thr: c.client.expected.maxSingleCHF, oneOff, profile: c.reasons.some((r) => r.startsWith('profile')), floorHit: c.reasons.some((r) => r.startsWith('bank_floor')) };
  }).sort((x, y) => y.amt - x.amt);
  const max = Math.max(...rows.map((r) => Math.max(r.amt, r.thr))) * 1.05;
  const x = (v) => (v / max) * 100;
  const yes = (b, txt, l) => `<span class="yn ${b ? 'y' : 'n'}" data-l="${l}: ">${b ? txt : B.no}</span>`;
  const profWord = (c) => (c.reasons.includes('profile_country') && !c.reasons.includes('profile_amount') ? B.country : c.reasons.includes('profile_country') ? B.both : B.amount);
  return `<div class="bl-leg"><span><i class="lg-bar"></i>${B.legBar}</span><span><i class="lg-tick"></i>${B.legTick}</span><span><i class="lg-floor"></i>${B.legFloor}</span></div>
  <div class="bl" role="img" aria-label="${B.aria}">
   <div class="bl-head"><span></span><span></span><span>${B.profileRule}</span><span>${B.floorRule}</span></div>
   ${rows.map((r, i) => `<div class="bl-row" tabindex="0" data-tip="${esc(B.tip(r.c.client.name, fmt(r.amt), fmt(r.thr), r.oneOff, r.c.reasons.includes('profile_country')))}"><span class="bl-l">${esc(r.c.client.name)}<small>${esc(r.c.client.segment)}</small></span><span class="bl-t" style="--d:${i * 70}ms"><i class="bl-floor" style="left:${x(floor)}%"></i><i class="bl-bar" style="--w:${x(r.amt)}%"></i><i class="bl-tick" style="left:${x(r.thr)}%"></i><b class="bl-v" style="left:calc(${x(Math.max(r.amt, r.thr))}% + 8px)">${fmt(r.amt).replace('CHF ', '')}</b></span>${yes(r.profile, profWord(r.c), B.profileRule)}${yes(r.floorHit, r.c.reasons.includes('bank_floor') ? B.yes : B.total, B.floorRule)}</div>`).join('')}
  </div>`;
}

function heroFrame() {
  const M = T.mock;
  book ||= generateBook();
  const series = dailySeries(book);
  const count = (r) => queue.filter((c) => c.reasons.includes(r)).length;
  const routes = { close: 0, ask: 0, esc: 0 };
  for (const c of queue) routes[c.route]++;
  const top = queue.filter((c) => c.reasons.includes('profile_amount')).map((c) => ({ c, r: ratioOf(c) })).sort((x, y) => y.r - x.r).slice(0, 5);
  const tile = (ic, n, l) => `<div class="mt"><span class="mt-i">${icon(ic, 15)}</span><b>${n}</b><span>${l}</span></div>`;
  return `<section class="hero-frame in m-hide" aria-label="${M.aria}">
   <div class="mock">
    <aside class="mock-side"><div class="mock-brand">Transactions Copilot</div>
     <ul class="mock-nav">${['layers', 'bell', 'users', 'search', 'chain'].map((ic, i) => `<li${i === 0 ? ' class="on"' : ''}>${icon(ic, 14)} ${M.nav[i]}</li>`).join('')}</ul>
     <div class="mock-sec">${M.needs}</div>
     <ul class="mock-cases">${queue.slice(0, 6).map((c) => `<li><i class="dotc ${c.route}"></i>${esc(c.client.name)}</li>`).join('')}</ul>
     <div class="mock-user">${M.user}</div>
    </aside>
    <div class="mock-main">
     <div class="mock-top"><div><div class="mock-eyebrow">${M.date}</div><h3>${M.title}</h3></div><span class="mock-btn">${icon('spark', 12)} ${M.ask}</span></div>
     <div class="mock-banner">${icon('spark', 13)} ${M.banner(routes.ask, routes.esc)}</div>
     <div class="mock-grid">
      <div class="mock-card wide"><div class="mock-kpi"><b>${queue.length}</b><span>${M.open}</span></div>
       ${areaChart(rolling(series.profile), rolling(series.flat), { h: 96, w: 520, label: M.chartAria })}
       <div class="mock-leg"><span><i class="sw ar"></i>${M.profileRule}</span><span><i class="sw ln"></i>${M.flatRule}</span><em>${M.perDay}</em></div></div>
      <div class="mock-card"><div class="mock-h">${M.why}<small>${M.whySub(queue.length)}</small></div>
       <div class="mt-grid">${tile('users', count('profile_amount'), T.reason.profile_amount)}${tile('route', count('profile_country'), T.reason.profile_country)}${tile('scale', count('bank_floor'), T.reason.bank_floor)}${tile('clock', count('bank_floor_total'), T.reason.bank_floor_total)}</div></div>
      <div class="mock-card"><div class="mock-h">${M.furthest}<small>${M.furthestSub}</small></div>
       ${lollipops(top.map((x) => ({ label: esc(x.c.client.name), value: x.r, display: T.dec(x.r) + '×', tip: M.timesTip(x.c.client.name, T.dec(x.r)) })))}</div>
      <div class="mock-card wide"><div class="mock-h">${M.routes}</div>
       ${segbar([{ label: T.route.close.s, value: routes.close, color: S1 }, { label: T.route.ask.s, value: routes.ask, color: OLIVE }, { label: T.route.esc.s, value: routes.esc, color: PLUM }])}</div>
     </div>
    </div>
   </div></section>`;
}

// --- Overview ----------------------------------------------------------------
function vSummary() {
  const caseId = (cid) => (caseOf(cid)?.id || '').toLowerCase();
  const tryIt = ([cid, t, d]) => `<li><a href="#alert-${caseId(cid)}"><b>${esc(t)}</b></a><span>${esc(d)}</span></li>`;
  return `<section class="cover in"><div class="cover-art">${mosaic()}</div>
   <div class="cover-t"><div class="kick">${T.kick}</div><h1>${T.h1}</h1><p>${T.intro}</p></div></section>
  <div class="cols in" style="margin:30px 0 8px">
   ${card(T.tryTitle, T.tryAside, `<ol class="try">${T.try.map(tryIt).join('')}</ol>`)}
   ${card(T.realTitle, '', `<ul>${T.real.map(([b, t]) => `<li><b>${b}</b> ${t}</li>`).join('')}</ul>`)}
  </div>
  ${heroFrame()}
  ${exhibit(1, T.ex1Title, T.ex1Sub(queue.length), profileBullets(), T.ex1Src)}
  ${mHide(exhibit(2, T.ex2Title, T.ex2Sub, `<div class="bc-wrap">${illoProfile(T.illo)}</div>`, T.ex2Src(caseOf('C8')?.id || '')))}
  <div class="acts in" style="margin:16px 0 8px"><a class="btn pri" href="#alerts" style="text-decoration:none">${icon('arrow', 16)} ${T.openCases}</a><a class="btn" href="#how" style="text-decoration:none">${T.nav.how}</a><a class="btn" href="#audit" style="text-decoration:none">${T.nav.audit}</a></div>`;
}

// --- Static page text and the language switch --------------------------------
function applyChrome() {
  document.documentElement.lang = T.htmlLang;
  document.title = T.title;
  setExhibitWord(T.exhibit);
  for (const el of document.querySelectorAll('#nav a')) el.textContent = T.nav[el.getAttribute('href').slice(1)];
  for (const el of document.querySelectorAll('#tabbar a')) el.textContent = T.tab[el.getAttribute('href').slice(1)];
  const env = document.querySelector('.env');
  if (env) env.textContent = T.env;
  const foot = document.querySelector('footer');
  if (foot) foot.textContent = T.footer;
  const sw = document.getElementById('lang');
  if (sw) {
    sw.setAttribute('aria-label', T.langLabel);
    for (const b of sw.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  }
}
function setLang(next) {
  if (next === lang || !UI[next]) return;
  lang = next; T = UI[lang]; D = DATA[lang]; queue = QUEUES[lang];
  try { localStorage.setItem('tc-lang', lang); } catch { /* storage unavailable */ }
  const url = new URL(location.href);
  if (lang === 'en') url.searchParams.delete('lang'); else url.searchParams.set('lang', lang);
  history.replaceState(null, '', url);
  applyChrome();
  render(true);
}

// --- Router ------------------------------------------------------------------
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
    const id = act.dataset.id;
    const route = act.dataset.act;
    const c = queue.find((x) => x.id === id);
    const pending = needsSecondReviewer(c.client, route);
    state.decided[id] = { route, status: pending ? 'pending' : 'done' };
    log.append('Analyst', id, both((t) => t.logChose(t.route[route].l, route !== c.route, pending)), new Date().toISOString());
  }
  const sec = e.target.closest('[data-second]');
  if (sec) {
    const id = sec.dataset.second;
    state.decided[id].status = 'done';
    log.append('Second reviewer', id, both((t) => t.logApproved), new Date().toISOString());
  }
  const lab = e.target.closest('[data-lab]');
  if (lab) state.lab[lab.dataset.lab] = Number(lab.dataset.v);
  if (e.target.closest('[data-tamper]')) {
    const copy = log.entries.map((x) => ({ ...x }));
    if (copy[2]) copy[2].event = { ...copy[2].event, en: copy[2].event.en.replace(/\d/, '9') };
    const r = verifyChain(copy);
    document.getElementById('tamper').textContent = r.ok ? T.tamperOk : T.tamperBroken(r.brokenAt);
    return;
  }
  if (act || sec || lab) { render(true); sa.scrollTop = y; }
});
document.getElementById('lang')?.addEventListener('click', (e) => {
  const b = e.target.closest('[data-lang]');
  if (b) setLang(b.dataset.lang);
});
addEventListener('hashchange', () => render(false));
installTooltip();
applyChrome();
render(false);
