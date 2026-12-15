// Deterministic rules engine. Pure functions, no model involved.
// Everything here is computed from structured data; the language model only
// reads documents and drafts text (see citations.js for how drafts are checked).
// Sentences shown to people come from ../i18n/engine.js (English or French).
import { msg } from '../i18n/engine.js';

export const DEFAULTS = {
  bankFloorCHF: 1_000_000, // bank-wide floor: any transfer this large alerts (static criterion)
  windowDays: 7, // look-back window for totals, grouping and structuring
  justBelowFrom: 0.85, // "just below the floor" band starts at 85% of the floor
  passThroughDays: 5, // in and out within this many days
  passThroughShare: 0.8, // outflow covered by at least 80% by a recent inflow
  historyDays: 365, // how far back earlier exceedances are counted
};

const DAY = 86_400_000;
const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
const inWindow = (t, end, n) => {
  const d = days(t.date, end);
  return d >= 0 && d < n;
};

// --- The client's profile threshold -----------------------------------------

// What the KYC profile leads us to expect: a largest single transfer, the
// countries the client deals with, and documented one-off events (a company
// sale, an inheritance). A transfer that fits a one-off with a documented
// amount is inside the profile.
export function profileReasons(t, client) {
  const p = client.expected;
  const oneOff = (p.oneOffs || []).find((o) => matches(t, o));
  const documented = oneOff && oneOff.documentedAmountCHF && t.amountCHF <= oneOff.documentedAmountCHF;
  const reasons = [];
  if (!documented && t.amountCHF > p.maxSingleCHF) reasons.push('profile_amount');
  if (!(p.countries || []).includes(t.cpCountry) && !(oneOff && oneOff.country === t.cpCountry)) reasons.push('profile_country');
  return reasons;
}

// --- Alert detection --------------------------------------------------------

// Two kinds of trigger, as FINMA expects static and dynamic criteria together:
//   dynamic: the transfer goes beyond the client's own profile (amount or country)
//   static:  the transfer, or a 7-day total, reaches the bank-wide floor
// Triggers of one client within the window become one case, so an inflow and
// the outflow that follows are reviewed together.
export function detectCases(ledger, clients, cfg = DEFAULTS) {
  const triggers = [];
  const byClient = groupBy(ledger, (t) => t.clientId);

  for (const [clientId, txns] of byClient) {
    const client = clients.find((c) => c.id === clientId);
    const sorted = [...txns].sort((a, b) => a.date.localeCompare(b.date));
    for (const t of sorted) {
      const reasons = profileReasons(t, client);
      if (t.amountCHF >= cfg.bankFloorCHF) reasons.push('bank_floor');
      if (reasons.length) triggers.push({ clientId, reasons, txnIds: [t.id], date: t.date });
      // 7-day total against the bank-wide floor, for transfers each below it
      if (t.amountCHF < cfg.bankFloorCHF) {
        const win = sorted.filter((x) => x.dir === t.dir && x.amountCHF < cfg.bankFloorCHF && inWindow(x, t.date, cfg.windowDays));
        const sum = win.reduce((s, x) => s + x.amountCHF, 0);
        if (win.length >= 2 && sum >= cfg.bankFloorCHF) triggers.push({ clientId, reasons: ['bank_floor_total'], txnIds: win.map((x) => x.id), date: t.date, sumCHF: sum });
      }
    }
  }

  const cases = [];
  for (const tr of triggers.sort((a, b) => a.date.localeCompare(b.date))) {
    const open = cases.find((c) => c.clientId === tr.clientId && days(c.lastDate, tr.date) < cfg.windowDays);
    if (open) {
      open.triggers.push(tr);
      open.lastDate = tr.date;
    } else cases.push({ clientId: tr.clientId, triggers: [tr], firstDate: tr.date, lastDate: tr.date });
  }
  for (const c of cases) {
    c.txnIds = [...new Set(c.triggers.flatMap((g) => g.txnIds))];
    c.reasons = [...new Set(c.triggers.flatMap((g) => g.reasons))];
    c.sumCHF = Math.max(0, ...c.triggers.map((g) => g.sumCHF || 0));
  }
  return cases;
}

// How often this client went beyond the profile before this case.
export function priorExceedances(client, ledger, before, cfg = DEFAULTS) {
  return ledger.filter((t) => t.clientId === client.id && t.date < before && days(t.date, before) <= cfg.historyDays && profileReasons(t, client).length).length;
}

// --- Checks on a case -------------------------------------------------------

// status: 'pass' | 'flag' | 'info'
// severity (flags only): 'soft' can be explained by evidence; 'hard' sets a
// floor of escalation; 'context' informs the reviewer without changing the floor
export function runChecks(kase, client, ledger, countries, cfg = DEFAULTS, lang = 'en') {
  const M = msg(lang);
  const fmtL = (n) => fmt(n, lang);
  const txns = kase.txnIds.map((id) => ledger.find((t) => t.id === id));
  const focus = txns.reduce((a, b) => (b.amountCHF > a.amountCHF ? b : a));
  const totalOut = txns.filter((t) => t.dir === 'out').reduce((s, t) => s + t.amountCHF, 0);
  const p = client.expected;
  const checks = [];
  const add = (c) => checks.push(c);

  // 1. Why the case was raised
  const why = [];
  if (kase.reasons.includes('profile_amount')) why.push(M.whyAmount(fmtL(p.maxSingleCHF)));
  if (kase.reasons.includes('profile_country')) why.push(M.whyCountry);
  if (kase.reasons.includes('bank_floor')) why.push(M.whyFloor(fmtL(cfg.bankFloorCHF)));
  if (kase.reasons.includes('bank_floor_total')) why.push(M.whyTotal(cfg.windowDays, fmtL(kase.sumCHF)));
  add({ id: 'trigger', label: M.raisedBecause(why), status: 'info' });

  // 2. Amount against the profile (dynamic criterion)
  const oneOff = (p.oneOffs || []).find((o) => matches(focus, o));
  const amount = kase.sumCHF || focus.amountCHF;
  const ratio = focus.amountCHF / p.maxSingleCHF;
  if (oneOff && oneOff.documentedAmountCHF && focus.amountCHF <= oneOff.documentedAmountCHF) {
    add({ id: 'deviation', label: M.insideOneOff(oneOff.purpose), status: 'pass', oneOff: true });
  } else if (oneOff) {
    add({ id: 'deviation', label: M.oneOffUndocumented(oneOff.purpose), status: 'flag', severity: 'soft', ask: M.askOneOffAmount(oneOff.purpose) });
  } else if (ratio > 1) {
    add({ id: 'deviation', label: M.timesThreshold(lang === 'fr' ? ratio.toFixed(1).replace('.', ',') : ratio.toFixed(1), fmtL(p.maxSingleCHF)), status: 'flag', severity: 'soft', ask: M.askPurpose });
  } else {
    add({ id: 'deviation', label: M.withinThreshold(fmtL(p.maxSingleCHF)), status: 'pass' });
  }

  // 3. Country against the profile (dynamic criterion)
  const newCountries = [...new Set(txns.filter((t) => profileReasons(t, client).includes('profile_country')).map((t) => countries[t.cpCountry].name))];
  add(newCountries.length
    ? { id: 'geo', label: M.countryNotInProfile(newCountries.join(', '), (p.countries || []).map((c) => countries[c]?.name || c).join(', ')), status: 'flag', severity: 'soft', ask: M.askCountry }
    : { id: 'geo', label: M.countryInProfile, status: 'pass' });

  // 4. Country on the bank's risk list
  const worst = txns.map((t) => countries[t.cpCountry]).reduce((a, b) => (rank(b.risk) > rank(a.risk) ? b : a));
  if (worst.risk === 'enhanced' || worst.risk === 'high') {
    add({ id: 'country', label: M.countryRisk(worst.name, M.risk[worst.risk]), status: 'flag', severity: worst.risk === 'high' ? 'hard' : 'soft', ask: M.askJurisdiction });
  }

  // 5. Structuring: several transfers just below the bank-wide floor
  const band = txns.filter((t) => t.amountCHF >= cfg.bankFloorCHF * cfg.justBelowFrom && t.amountCHF < cfg.bankFloorCHF);
  if (band.length >= 2) {
    add({ id: 'structuring', label: M.structuring(band.length, fmtL(cfg.bankFloorCHF), cfg.windowDays), status: 'flag', severity: 'hard' });
  }

  // 6. Counterparty
  const own = txns.every((t) => t.counterparty === client.name);
  if (own) {
    add({ id: 'counterparty', label: M.ownAccount, status: 'pass' });
  } else {
    const fresh = txns.filter((t) => isNewCounterparty(t, client, ledger));
    add(fresh.length
      ? { id: 'counterparty', label: M.newCounterparty([...new Set(fresh.map((t) => t.counterparty))].join(', ')), status: 'flag', severity: 'soft', ask: M.askCounterparty }
      : { id: 'counterparty', label: (p.oneOffs || []).some((o) => txns.some((t) => t.counterparty === o.counterparty)) ? M.counterpartyInKyc : M.counterpartyKnown, status: 'pass' });
  }

  // 7. Pass-through: outflow funded by a recent inflow from someone else
  const pt = txns
    .filter((t) => t.dir === 'out')
    .map((o) => ledger.find((i) => i.clientId === o.clientId && i.dir === 'in' && i.counterparty !== o.counterparty && days(i.date, o.date) >= 0 && days(i.date, o.date) <= cfg.passThroughDays && i.amountCHF >= o.amountCHF * cfg.passThroughShare))
    .find(Boolean);
  if (pt) {
    add({ id: 'pass_through', label: M.passThrough(fmtL(pt.amountCHF), pt.counterparty, fmtDate(pt.date, lang), cfg.passThroughDays), status: 'flag', severity: 'hard' });
  } else if (totalOut > 0) {
    add({ id: 'pass_through', label: M.noPassThrough(cfg.passThroughDays), status: 'pass' });
  }

  // 8. PEP
  if (client.pep === 'foreign') {
    add({ id: 'pep', label: M.pep, status: 'flag', severity: 'context' });
  }

  // 9. Earlier exceedances: "how many times is acceptable?"
  const prior = priorExceedances(client, ledger, kase.firstDate, cfg);
  add(prior >= 2
    ? { id: 'history', label: M.historyMany(prior), status: 'flag', severity: 'context' }
    : { id: 'history', label: prior === 1 ? M.historyOne : M.historyNone, status: 'info' });

  // 10. Size against assets (context only)
  add({ id: 'share', label: M.share(pct(amount / client.aumCHF, lang)), status: 'info' });

  return checks;
}

// --- Routing policy ---------------------------------------------------------

export const ROUTES = ['close', 'ask', 'esc'];
const order = (r) => ROUTES.indexOf(r);

// The floor is the least strict route the code allows. A model may suggest a
// stricter route, never a looser one.
export function routingFloor(checks, lang = 'en') {
  const M = msg(lang);
  const flags = checks.filter((c) => c.status === 'flag');
  const hard = flags.some((c) => c.severity === 'hard');
  const pepPlus = flags.some((c) => c.id === 'pep') && flags.some((c) => c.id !== 'pep' && c.severity !== 'context');
  if (hard || pepPlus) return { route: 'esc', reason: hard ? M.floorHard : M.floorPep };
  const soft = flags.filter((c) => c.severity === 'soft');
  if (soft.length) return { route: 'close', needsEvidence: soft.map((c) => c.id), reason: M.floorSoft };
  return { route: 'close', reason: M.floorNone };
}

// Apply the floor and the evidence requirement to what the model proposed.
export function finalRoute(modelRoute, floor, verifiedCitations, lang = 'en') {
  const M = msg(lang);
  let route = order(modelRoute) < order(floor.route) ? floor.route : modelRoute;
  const notes = [];
  if (route !== modelRoute) notes.push(M.raisedTo(M.routeName[modelRoute], M.routeName[floor.route], floor.reason));
  if (route === 'close' && floor.needsEvidence?.length) {
    const explained = new Set(verifiedCitations.flatMap((c) => c.mitigates || []));
    const open = floor.needsEvidence.filter((id) => !explained.has(id));
    if (open.length) {
      route = 'ask';
      notes.push(M.changedToAsk(open.map((id) => M.flagName[id] || id).join(M.or)));
    }
  }
  return { route, notes };
}

// A higher-risk relationship needs a second reviewer to close.
export const needsSecondReviewer = (client, decision) => decision === 'close' && client.risk === 'higher';

// --- helpers ----------------------------------------------------------------

function isNewCounterparty(t, client, ledger) {
  if ((client.knownCounterparties || []).includes(t.counterparty)) return false;
  if ((client.expected.oneOffs || []).some((o) => o.counterparty === t.counterparty)) return false;
  return !ledger.some((x) => x.clientId === t.clientId && x.counterparty === t.counterparty && x.date < t.date);
}
function matches(t, oneOff) {
  return oneOff.dir === t.dir && (!oneOff.counterparty || oneOff.counterparty === t.counterparty);
}
const rank = (r) => ({ unrated: 0, standard: 0, enhanced: 1, high: 2 })[r];
function groupBy(xs, f) {
  const m = new Map();
  for (const x of xs) m.set(f(x), [...(m.get(f(x)) || []), x]);
  return m;
}
export const fmt = (n) => 'CHF ' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '’');
export const fmtDate = (d, lang = 'en') => new Date(d + 'T12:00:00Z').toLocaleDateString(lang === 'fr' ? 'fr-CH' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const pct = (x, lang = 'en') => {
  const v = x * 100 < 10 ? (x * 100).toFixed(1) : String(Math.round(x * 100));
  return lang === 'fr' ? v.replace('.', ',') + '\u00a0%' : v + '%';
};
