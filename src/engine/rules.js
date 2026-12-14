// Deterministic rules engine. Pure functions, no model involved.
// Everything here is computed from structured data; the language model only
// reads documents and drafts text (see citations.js for how drafts are checked).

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
export function runChecks(kase, client, ledger, countries, cfg = DEFAULTS) {
  const txns = kase.txnIds.map((id) => ledger.find((t) => t.id === id));
  const focus = txns.reduce((a, b) => (b.amountCHF > a.amountCHF ? b : a));
  const totalOut = txns.filter((t) => t.dir === 'out').reduce((s, t) => s + t.amountCHF, 0);
  const p = client.expected;
  const checks = [];
  const add = (c) => checks.push(c);

  // 1. Why the case was raised
  const why = [];
  if (kase.reasons.includes('profile_amount')) why.push(`above the client’s profile threshold of ${fmt(p.maxSingleCHF)} per transfer`);
  if (kase.reasons.includes('profile_country')) why.push('a country that is not in the client’s profile');
  if (kase.reasons.includes('bank_floor')) why.push(`at or above the bank-wide floor of ${fmt(cfg.bankFloorCHF)}`);
  if (kase.reasons.includes('bank_floor_total')) why.push(`a ${cfg.windowDays}-day total of ${fmt(kase.sumCHF)}, above the bank-wide floor`);
  add({ id: 'trigger', label: 'Raised because: ' + why.join('; '), status: 'info' });

  // 2. Amount against the profile (dynamic criterion)
  const oneOff = (p.oneOffs || []).find((o) => matches(focus, o));
  const amount = kase.sumCHF || focus.amountCHF;
  const ratio = focus.amountCHF / p.maxSingleCHF;
  if (oneOff && oneOff.documentedAmountCHF && focus.amountCHF <= oneOff.documentedAmountCHF) {
    add({ id: 'deviation', label: `Inside the profile: matches a documented one-off (${oneOff.purpose})`, status: 'pass' });
  } else if (oneOff) {
    add({ id: 'deviation', label: `Matches an expected event (${oneOff.purpose}), but the amount is not documented`, status: 'flag', severity: 'soft', ask: `the amount of the ${oneOff.purpose}, for example with a certificate or statement from the paying party` });
  } else if (ratio > 1) {
    add({ id: 'deviation', label: `${ratio.toFixed(1)} times the client’s profile threshold (${fmt(p.maxSingleCHF)} per transfer)`, status: 'flag', severity: 'soft', ask: 'the purpose of the transfer and why it is larger than the client’s declared activity' });
  } else {
    add({ id: 'deviation', label: `Within the client’s profile threshold (${fmt(p.maxSingleCHF)} per transfer)`, status: 'pass' });
  }

  // 3. Country against the profile (dynamic criterion)
  const newCountries = [...new Set(txns.filter((t) => profileReasons(t, client).includes('profile_country')).map((t) => countries[t.cpCountry].name))];
  add(newCountries.length
    ? { id: 'geo', label: `Not in the client’s profile: ${newCountries.join(', ')} (profile: ${(p.countries || []).map((c) => countries[c]?.name || c).join(', ')})`, status: 'flag', severity: 'soft', ask: 'why the client now deals with this country, and whether this will continue' }
    : { id: 'geo', label: 'Counterparty country is in the client’s profile', status: 'pass' });

  // 4. Country on the bank's risk list
  const worst = txns.map((t) => countries[t.cpCountry]).reduce((a, b) => (rank(b.risk) > rank(a.risk) ? b : a));
  if (worst.risk === 'enhanced' || worst.risk === 'high') {
    add({ id: 'country', label: `${worst.name}: ${worst.risk} risk on the bank’s country list`, status: 'flag', severity: worst.risk === 'high' ? 'hard' : 'soft', ask: 'the business reason for the payment to or from this jurisdiction' });
  }

  // 5. Structuring: several transfers just below the bank-wide floor
  const band = txns.filter((t) => t.amountCHF >= cfg.bankFloorCHF * cfg.justBelowFrom && t.amountCHF < cfg.bankFloorCHF);
  if (band.length >= 2) {
    add({ id: 'structuring', label: `${band.length} transfers just below the ${fmt(cfg.bankFloorCHF)} floor within ${cfg.windowDays} days`, status: 'flag', severity: 'hard' });
  }

  // 6. Counterparty
  const own = txns.every((t) => t.counterparty === client.name);
  if (own) {
    add({ id: 'counterparty', label: 'Beneficiary is the client’s own account', status: 'pass' });
  } else {
    const fresh = txns.filter((t) => isNewCounterparty(t, client, ledger));
    add(fresh.length
      ? { id: 'counterparty', label: `New counterparty: ${[...new Set(fresh.map((t) => t.counterparty))].join(', ')}`, status: 'flag', severity: 'soft', ask: 'who the counterparty is and how the client is connected to it' }
      : { id: 'counterparty', label: (p.oneOffs || []).some((o) => txns.some((t) => t.counterparty === o.counterparty)) ? 'Counterparty named in the KYC profile' : 'Counterparty already known in the relationship', status: 'pass' });
  }

  // 7. Pass-through: outflow funded by a recent inflow from someone else
  const pt = txns
    .filter((t) => t.dir === 'out')
    .map((o) => ledger.find((i) => i.clientId === o.clientId && i.dir === 'in' && i.counterparty !== o.counterparty && days(i.date, o.date) >= 0 && days(i.date, o.date) <= cfg.passThroughDays && i.amountCHF >= o.amountCHF * cfg.passThroughShare))
    .find(Boolean);
  if (pt) {
    add({ id: 'pass_through', label: `${fmt(pt.amountCHF)} arrived from ${pt.counterparty} on ${fmtDate(pt.date)} and was paid onward within ${cfg.passThroughDays} days`, status: 'flag', severity: 'hard' });
  } else if (totalOut > 0) {
    add({ id: 'pass_through', label: `No matching inflow in the ${cfg.passThroughDays} days before the outflow`, status: 'pass' });
  }

  // 8. PEP
  if (client.pep === 'foreign') {
    add({ id: 'pep', label: 'Beneficial owner is a foreign PEP: the relationship is always higher risk', status: 'flag', severity: 'context' });
  }

  // 9. Earlier exceedances: "how many times is acceptable?"
  const prior = priorExceedances(client, ledger, kase.firstDate, cfg);
  add(prior >= 2
    ? { id: 'history', label: `${prior} earlier transfers outside this profile in the last 12 months: the profile may no longer describe the client`, status: 'flag', severity: 'context' }
    : { id: 'history', label: prior === 1 ? '1 earlier transfer outside this profile in the last 12 months' : 'No earlier transfers outside this profile in the last 12 months', status: 'info' });

  // 10. Size against assets (context only)
  add({ id: 'share', label: `${pct(amount / client.aumCHF)} of assets held with the bank`, status: 'info' });

  return checks;
}

// --- Routing policy ---------------------------------------------------------

export const ROUTES = ['close', 'ask', 'esc'];
const NAMES = { close: 'close', ask: 'ask RM', esc: 'escalate' };
const FLAG_NAMES = { deviation: 'the size of the transfer', counterparty: 'the counterparty', country: 'the jurisdiction', geo: 'the new country' };
const order = (r) => ROUTES.indexOf(r);

// The floor is the least strict route the code allows. A model may suggest a
// stricter route, never a looser one.
export function routingFloor(checks) {
  const flags = checks.filter((c) => c.status === 'flag');
  const hard = flags.some((c) => c.severity === 'hard');
  const pepPlus = flags.some((c) => c.id === 'pep') && flags.some((c) => c.id !== 'pep' && c.severity !== 'context');
  if (hard || pepPlus) return { route: 'esc', reason: hard ? 'a hard red flag fired' : 'foreign PEP relationship with other flags' };
  const soft = flags.filter((c) => c.severity === 'soft');
  if (soft.length) return { route: 'close', needsEvidence: soft.map((c) => c.id), reason: 'close only if every soft flag is explained by a verified document' };
  return { route: 'close', reason: 'no flags' };
}

// Apply the floor and the evidence requirement to what the model proposed.
export function finalRoute(modelRoute, floor, verifiedCitations) {
  let route = order(modelRoute) < order(floor.route) ? floor.route : modelRoute;
  const notes = [];
  if (route !== modelRoute) notes.push(`Raised from ${NAMES[modelRoute]} to ${NAMES[floor.route]}, the floor set by code: ${floor.reason}.`);
  if (route === 'close' && floor.needsEvidence?.length) {
    const explained = new Set(verifiedCitations.flatMap((c) => c.mitigates || []));
    const open = floor.needsEvidence.filter((id) => !explained.has(id));
    if (open.length) {
      route = 'ask';
      notes.push(`Changed from close to ask RM: no verified document explains ${open.map((id) => FLAG_NAMES[id] || id).join(' or ')}.`);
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
export const fmtDate = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const pct = (x) => (x * 100 < 10 ? (x * 100).toFixed(1) : Math.round(x * 100)) + '%';
