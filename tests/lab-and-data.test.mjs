import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import * as data from '../src/data/demo.js';
import * as research from '../src/data/research.js';
import { generateBook, evaluate, PLANTED } from '../src/engine/lab.js';

test('lab is deterministic for a given seed', () => {
  assert.deepEqual(evaluate(generateBook(7)), evaluate(generateBook(7)));
});

test('lab: a flat CHF 1m rule misses split payments and smaller mismatches', () => {
  const flat = evaluate(generateBook()).find((r) => r.key === 'flat');
  for (const k of ['P1', 'P2', 'P3', 'P6', 'P7', 'P8']) assert.ok(flat.missed.includes(k), k);
});

test('lab: static and dynamic together catch every planted pattern', () => {
  const rows = evaluate(generateBook());
  assert.equal(rows.find((r) => r.key === 'all').caught.length, PLANTED.length);
  assert.equal(rows.find((r) => r.key === 'tuned').caught.length, PLANTED.length);
});

test('lab: raising the static floor per segment cuts cases without losing patterns', () => {
  const rows = evaluate(generateBook());
  assert.ok(rows.find((r) => r.key === 'tuned').cases < rows.find((r) => r.key === 'all').cases);
});

test('demo data is internally consistent', () => {
  const ids = new Set(data.clients.map((c) => c.id));
  for (const t of data.ledger) {
    assert.ok(ids.has(t.clientId), t.id);
    assert.ok(data.countries[t.cpCountry], `${t.id} country`);
    assert.equal(t.amountCHF, Math.round(t.amount * data.FX[t.ccy]), `${t.id} FX`);
  }
  for (const d of data.documents) assert.ok(ids.has(d.clientId), d.id);
  for (const id of Object.keys(data.drafts)) assert.ok(ids.has(id), id);
  // Sale price in the agreement equals three instalments
  assert.match(data.documents.find((d) => d.id === 'D101').text, /EUR 14,400,000 shall be paid in three instalments of EUR 4,800,000/);
  assert.equal(14_400_000, 3 * 4_800_000);
  // Haddad: 4.5 times the usual maximum
  const t = data.ledger.find((x) => x.id === 'T300');
  assert.equal(t.amountCHF / data.clients.find((c) => c.id === 'C3').expected.maxSingleCHF, 4.5);
});

test('every research row has an https source', () => {
  for (const b of research.banks) assert.match(b[1], /^https:\/\//, b[0]);
  for (const v of research.vendors) assert.match(v[1], /^https:\/\//, v[0]);
  for (const s of research.sources) assert.match(s[1], /^https:\/\//, s[0]);
});

test('projections and consultancy cases are labelled as such', () => {
  const amalgamated = research.banks.find((b) => b[0].startsWith('Amalgamated'));
  assert.match(amalgamated[6], /Projection/);
  for (const b of research.banks.filter((x) => /unnamed/.test(x[0]))) assert.equal(b[6], 'Consultancy', b[0]);
});

// House style: no em dashes anywhere in the repository text.
test('no em dash in source or docs', () => {
  const walk = (dir) => readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (['node_modules', '.git', 'dist'].includes(f)) return [];
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
  for (const f of walk('.').filter((f) => /\.(js|mjs|md|html|css|json)$/.test(f))) {
    assert.ok(!readFileSync(f, 'utf8').includes(String.fromCharCode(0x2014)), f);
  }
});
