import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as data from '../src/data/demo.js';
import { detectCases, profileReasons, routingFloor, finalRoute, needsSecondReviewer, DEFAULTS } from '../src/engine/rules.js';
import { verifyCitations } from '../src/engine/citations.js';
import { buildQueue } from '../src/engine/pipeline.js';
import { createLog, verifyChain } from '../src/engine/audit.js';

const queue = buildQueue(data);
const byName = (n) => queue.find((c) => c.client.name === n);
const check = (c, id) => c.checks.find((k) => k.id === id);

test('detects exactly the eight expected cases in the queue window', () => {
  assert.deepEqual(queue.map((c) => c.client.name).sort(), ['D. Kovac', 'E. Hartmann', 'J. Lindqvist', 'L. Haddad', 'M. Bianchi', 'Meier Textil AG', 'Northgate Holdings Ltd', 'S. Weber']);
});

test('the trigger is the client profile: a small transfer to a country outside the profile alerts', () => {
  const c = byName('Meier Textil AG');
  assert.deepEqual(c.reasons, ['profile_country']);
  assert.ok(c.txns[0].amountCHF < DEFAULTS.bankFloorCHF);
  assert.equal(check(c, 'geo').status, 'flag');
  assert.equal(c.route, 'ask');
});

test('the same amount alerts for one client and not for another', () => {
  const t = { id: 'X', clientId: 'C4', date: '2026-12-01', dir: 'out', amount: 900_000, ccy: 'CHF', amountCHF: 900_000, counterparty: 'D. Kovac', cpCountry: 'CH' };
  const kovac = data.clients.find((c) => c.id === 'C4');
  const haddad = data.clients.find((c) => c.id === 'C3');
  assert.deepEqual(profileReasons(t, kovac), []);
  assert.deepEqual(profileReasons({ ...t, clientId: 'C3' }, haddad), ['profile_amount']);
});

test('a documented one-off is inside the profile; only the bank-wide floor raises it', () => {
  const c = byName('M. Bianchi');
  assert.deepEqual(c.reasons, ['bank_floor']);
  assert.equal(c.route, 'close');
});

test('earlier exceedances are counted: how many times is too many', () => {
  assert.equal(byName('Northgate Holdings Ltd').prior, 2);
  assert.equal(check(byName('Northgate Holdings Ltd'), 'history').status, 'flag');
  assert.equal(byName('D. Kovac').prior, 1);
  assert.equal(byName('L. Haddad').prior, 0);
});

test('history before the queue window does not raise a case', () => {
  const window = data.ledger.filter((t) => t.date >= data.QUEUE_FROM);
  assert.ok(!detectCases(window, data.clients).some((c) => c.txnIds.includes('T100')));
});

test('bank-wide floor: exactly CHF 1m alerts; one franc below does not (inside the profile)', () => {
  const big = { id: 'Z', name: 'Z', expected: { maxSingleCHF: 5_000_000, countries: ['CH'] } };
  const mk = (amountCHF) => [{ id: 'X', clientId: 'Z', date: '2026-12-01', dir: 'in', amount: amountCHF, ccy: 'CHF', amountCHF, cpCountry: 'CH' }];
  assert.equal(detectCases(mk(1_000_000), [big]).length, 1);
  assert.equal(detectCases(mk(999_999), [big]).length, 0);
});

test('the threshold is applied to the CHF equivalent, not the original amount', () => {
  const t = data.ledger.find((x) => x.id === 'T101');
  assert.equal(t.ccy, 'EUR');
  assert.equal(t.amountCHF, Math.round(4_800_000 * data.FX.EUR));
});

test('split payments below CHF 1m are caught by the profile and the 7-day total, and flagged as structuring', () => {
  const c = byName('J. Lindqvist');
  assert.ok(c.reasons.includes('profile_amount') && c.reasons.includes('bank_floor_total'));
  assert.deepEqual(c.txns.map((t) => t.id).sort(), ['T700', 'T701', 'T702']);
  assert.equal(check(c, 'structuring').severity, 'hard');
  assert.equal(c.route, 'esc');
});

test('an inflow and the matching outflow of one client are grouped into one case', () => {
  const c = byName('Northgate Holdings Ltd');
  assert.deepEqual(c.txns.map((t) => t.id).sort(), ['T600', 'T601']);
  assert.equal(check(c, 'pass_through').status, 'flag');
});

test('profile deviation is computed from the client profile', () => {
  assert.match(check(byName('L. Haddad'), 'deviation').label, /^4\.5 times the client/);
  assert.equal(check(byName('M. Bianchi'), 'deviation').status, 'pass');
});

test('own-account transfer is recognised', () => {
  assert.equal(check(byName('D. Kovac'), 'counterparty').status, 'pass');
});

test('the model can never make the route looser than the code floor', () => {
  for (const c of queue) {
    const order = ['close', 'ask', 'esc'];
    assert.ok(order.indexOf(c.route) >= order.indexOf(c.floor.route), `${c.client.name}: ${c.route} below floor ${c.floor.route}`);
  }
  const floor = { route: 'esc', reason: 'test' };
  assert.equal(finalRoute('close', floor, []).route, 'esc');
});

test('a close needs a verified document for every soft flag', () => {
  for (const c of queue.filter((x) => x.route === 'close')) {
    const explained = new Set(c.verified.flatMap((v) => v.mitigates || []));
    for (const id of c.floor.needsEvidence || []) assert.ok(explained.has(id), `${c.client.name}: ${id} unexplained`);
  }
});

test('citation gate drops an invented document and the case is downgraded', () => {
  const c = byName('S. Weber');
  assert.equal(c.dropped.length, 1);
  assert.equal(c.dropped[0].reason, 'document not in the client file');
  assert.equal(c.modelRoute, 'close');
  assert.equal(c.route, 'ask');
  assert.match(c.rmRequest, /amount of the inheritance/);
});

test('citation gate rejects altered quotes and documents of other clients', () => {
  const docs = data.documents;
  const r1 = verifyCitations([{ docId: 'D202', quote: 'Purchase price: CHF 2,500,000' }], docs, 'C2');
  assert.equal(r1.dropped[0].reason, 'quote not found in the document');
  const r2 = verifyCitations([{ docId: 'D101', quote: 'paid in three instalments of EUR 4,800,000' }], docs, 'C2');
  assert.equal(r2.dropped[0].reason, 'document belongs to another client');
  const r3 = verifyCitations([{ docId: 'D202', quote: 'purchase  price:\nCHF 2,150,000' }], docs, 'C2');
  assert.equal(r3.verified.length, 1, 'whitespace and case differences are tolerated');
});

test('every expected route matches the design of the demo', () => {
  const routes = Object.fromEntries(queue.map((c) => [c.client.name, c.route]));
  assert.deepEqual(routes, {
    'Northgate Holdings Ltd': 'esc', 'J. Lindqvist': 'esc', 'M. Bianchi': 'close', 'E. Hartmann': 'close',
    'L. Haddad': 'ask', 'D. Kovac': 'close', 'S. Weber': 'ask', 'Meier Textil AG': 'ask',
  });
});

test('closing a higher-risk relationship needs a second reviewer', () => {
  const nh = byName('Northgate Holdings Ltd').client;
  assert.equal(needsSecondReviewer(nh, 'close'), true);
  assert.equal(needsSecondReviewer(nh, 'esc'), false);
  assert.equal(needsSecondReviewer(byName('D. Kovac').client, 'close'), false);
});

test('a foreign PEP relationship with another flag is escalated', () => {
  const checks = [{ id: 'pep', status: 'flag', severity: 'context' }, { id: 'counterparty', status: 'flag', severity: 'soft' }];
  assert.equal(routingFloor(checks).route, 'esc');
});

test('audit chain detects a changed entry', () => {
  const log = createLog();
  log.append('System', 'A', 'one', '2026-12-14T05:00:00Z');
  log.append('Analyst', 'A', 'two', '2026-12-14T05:01:00Z');
  log.append('Analyst', 'A', 'three', '2026-12-14T05:02:00Z');
  assert.deepEqual(verifyChain(log.entries), { ok: true });
  const copy = log.entries.map((e) => ({ ...e }));
  copy[1].event = 'TWO';
  assert.deepEqual(verifyChain(copy), { ok: false, brokenAt: 2 });
  assert.throws(() => { log.entries[0].event = 'x'; }, TypeError, 'entries are frozen');
});

test('the bank-wide floor comes from one config', () => {
  assert.equal(DEFAULTS.bankFloorCHF, 1_000_000);
  const higher = buildQueue(data, { ...DEFAULTS, bankFloorCHF: 10_000_000 });
  assert.ok(!higher.some((c) => c.client.name === 'M. Bianchi'), 'Bianchi was raised only by the floor');
  assert.ok(higher.some((c) => c.client.name === 'L. Haddad'), 'profile triggers do not depend on the floor');
});

test('the French version gives the same routes, flags and citation results as the English one', async () => {
  const { localizeFr } = await import('../src/data/demo.fr.js');
  const en = buildQueue(data);
  const fr = buildQueue(localizeFr(data), undefined, 'fr');
  assert.equal(fr.length, en.length);
  en.forEach((c, i) => {
    const f = fr[i];
    assert.equal(f.id, c.id);
    assert.equal(f.route, c.route, c.client.name);
    assert.equal(f.verified.length, c.verified.length, `${c.client.name}: every French quote must be found in its French document`);
    assert.equal(f.dropped.length, c.dropped.length, c.client.name);
    assert.deepEqual(f.checks.map((k) => [k.id, k.status, k.severity]), c.checks.map((k) => [k.id, k.status, k.severity]), c.client.name);
    assert.equal(f.lifecycle.length, c.lifecycle.length, c.client.name);
  });
});
