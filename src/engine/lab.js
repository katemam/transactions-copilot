// Threshold lab: a synthetic book of clients over 90 days, with ten planted
// suspicious patterns, to compare rule designs. Seeded, so every run gives
// the same numbers. The numbers illustrate the mechanism; they say nothing
// about any real bank.

export function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const SEGMENTS = [
  { key: 'affluent', label: 'Affluent', n: 140, aum: [1e6, 5e6], maxSingle: 150_000, txns: 6, median: 25_000 },
  { key: 'hnw', label: 'HNW', n: 100, aum: [5e6, 30e6], maxSingle: 600_000, txns: 8, median: 80_000 },
  { key: 'uhnw', label: 'UHNW', n: 40, aum: [30e6, 300e6], maxSingle: 5_000_000, txns: 10, median: 600_000 },
  { key: 'entre', label: 'Entrepreneur', n: 20, aum: [10e6, 80e6], maxSingle: 2_000_000, txns: 6, median: 200_000 },
];

export const PLANTED = [
  { key: 'P1', label: 'Three payments just below CHF 1m in 6 days', seg: 'hnw', pattern: 'structuring', amounts: [960_000, 975_000, 940_000] },
  { key: 'P2', label: 'Three payments just below CHF 1m in 5 days', seg: 'hnw', pattern: 'structuring', amounts: [990_000, 900_000, 950_000] },
  { key: 'P3', label: 'Two payments just below CHF 1m in 3 days', seg: 'hnw', pattern: 'structuring', amounts: [880_000, 930_000] },
  { key: 'P4', label: 'Pass-through of CHF 1.6m, affluent client', seg: 'affluent', pattern: 'passthrough', amounts: [1_600_000, 1_550_000] },
  { key: 'P5', label: 'Pass-through of CHF 1.6m, HNW client', seg: 'hnw', pattern: 'passthrough', amounts: [1_600_000, 1_550_000] },
  { key: 'P6', label: 'CHF 600k from an unknown company, affluent client', seg: 'affluent', pattern: 'single', amounts: [600_000] },
  { key: 'P7', label: 'CHF 750k from an unknown company, affluent client', seg: 'affluent', pattern: 'single', amounts: [750_000] },
  { key: 'P8', label: 'Pass-through of CHF 820k, affluent client', seg: 'affluent', pattern: 'passthrough', amounts: [820_000, 800_000] },
  { key: 'P9', label: 'CHF 2.4m from an unknown company, HNW client', seg: 'hnw', pattern: 'single', amounts: [2_400_000] },
  { key: 'P10', label: 'CHF 1.3m to an unknown company, affluent client', seg: 'affluent', pattern: 'single', amounts: [1_300_000] },
];

export function generateBook(seed = 2026) {
  const r = mulberry32(seed);
  const normal = () => Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r());
  const clients = [];
  const txns = [];
  let tid = 0;
  for (const s of SEGMENTS) {
    for (let i = 0; i < s.n; i++) {
      const id = `${s.key}-${i}`;
      clients.push({ id, seg: s.key, maxSingle: s.maxSingle });
      const n = Math.max(1, Math.round(s.txns * (0.5 + r())));
      for (let j = 0; j < n; j++) {
        let amt = s.median * Math.exp(normal());
        amt = Math.min(amt, s.maxSingle * 1.2);
        if (r() < 0.02) amt = s.maxSingle * (1.5 + 2.5 * r()); // legitimate one-off, e.g. a property purchase
        txns.push({ id: `t${tid++}`, client: id, day: Math.floor(r() * 90), dir: r() < 0.5 ? 'in' : 'out', amount: Math.round(amt / 1000) * 1000 });
      }
    }
  }
  // Plant the ten patterns on clients picked from each segment.
  const used = new Set();
  for (const p of PLANTED) {
    const pool = clients.filter((c) => c.seg === p.seg && !used.has(c.id));
    const c = pool[Math.floor(r() * pool.length)];
    used.add(c.id);
    const start = 5 + Math.floor(r() * 75);
    p.amounts.forEach((amount, k) => {
      const dir = p.pattern === 'passthrough' ? (k === 0 ? 'in' : 'out') : p.pattern === 'structuring' ? 'out' : p.key === 'P10' ? 'out' : 'in';
      txns.push({ id: `t${tid++}`, client: c.id, day: start + k * 2, dir, amount, planted: p.key });
    });
  }
  return { clients, txns };
}

// Rule designs. Each returns the ids of transactions that raise an alert.
export function evaluate(book, { threshold = 1_000_000, k = 3, window = 7 } = {}) {
  const byClient = new Map(book.clients.map((c) => [c.id, c]));
  const flat = new Set(book.txns.filter((t) => t.amount >= threshold).map((t) => t.id));

  const cumulative = new Set();
  const groups = new Map();
  for (const t of book.txns) {
    const key = t.client + t.dir;
    groups.set(key, [...(groups.get(key) || []), t]);
  }
  for (const ts of groups.values()) {
    ts.sort((a, b) => a.day - b.day);
    let from = 0;
    for (let i = 0; i < ts.length; i++) {
      while (ts[i].day - ts[from].day >= window) from++;
      const win = ts.slice(from, i + 1).filter((t) => t.amount < threshold);
      if (win.length >= 2 && win.reduce((s, t) => s + t.amount, 0) >= threshold) {
        win.forEach((t) => cumulative.add(t.id));
        from = i + 1;
      }
    }
  }

  // Segment-aware static floor: the trigger is never lower than the client's
  // usual maximum, so routine large transfers of very wealthy clients stop
  // alerting, while the cumulative and dynamic rules still apply to everyone.
  const tuned = new Set(book.txns.filter((t) => t.amount >= Math.max(threshold, byClient.get(t.client).maxSingle)).map((t) => t.id));

  const dynamic = new Set(book.txns.filter((t) => t.amount > k * byClient.get(t.client).maxSingle).map((t) => t.id));

  const designs = [
    { key: 'flat', label: `Single transfer ≥ ${short(threshold)}`, ids: flat },
    { key: 'flatcum', label: `Single or 7-day total ≥ ${short(threshold)}`, ids: union(flat, cumulative) },
    { key: 'dyn', label: `Transfer > ${k}× the client’s usual maximum`, ids: dynamic },
    { key: 'all', label: 'Static and dynamic together', ids: union(flat, cumulative, dynamic) },
    { key: 'tuned', label: 'Static and dynamic, static floor raised per segment', ids: union(tuned, cumulative, dynamic) },
  ];
  return designs.map((d) => summarise(d, book, window));
}

function summarise(d, book, window) {
  const hits = book.txns.filter((t) => d.ids.has(t.id));
  // Group alerts of one client within the window into one case, as the queue does.
  const cases = [];
  for (const t of hits.sort((a, b) => a.day - b.day)) {
    const open = cases.find((c) => c.client === t.client && t.day - c.last < window);
    if (open) {
      open.txns.push(t);
      open.last = t.day;
    } else cases.push({ client: t.client, last: t.day, txns: [t] });
  }
  const caught = PLANTED.filter((p) => hits.some((t) => t.planted === p.key)).map((p) => p.key);
  const noise = cases.filter((c) => !c.txns.some((t) => t.planted));
  const seg = (id) => id.split('-')[0];
  return {
    key: d.key,
    label: d.label,
    cases: cases.length,
    caught,
    missed: PLANTED.filter((p) => !caught.includes(p.key)).map((p) => p.key),
    noise: noise.length,
    noiseUhnw: noise.filter((c) => seg(c.client) === 'uhnw').length,
  };
}

const union = (...sets) => new Set(sets.flatMap((s) => [...s]));
const short = (n) => (n >= 1e6 ? `CHF ${n / 1e6}m` : `CHF ${n / 1e3}k`);

// Daily count of alerts over the 90 days, per rule design (for the barcode chart).
export function dailySeries(book, opts = {}) {
  const { threshold = 1_000_000, k = 3 } = opts;
  const max = new Map(book.clients.map((c) => [c.id, c.maxSingle]));
  const days = (f) => {
    const out = new Array(90).fill(0);
    for (const t of book.txns) if (f(t)) out[Math.min(89, t.day)]++;
    return out;
  };
  return {
    flat: days((t) => t.amount >= threshold),
    profile: days((t) => t.amount > k * max.get(t.client) || t.amount >= Math.max(threshold, max.get(t.client))),
  };
}

// 7-day rolling mean, for a calmer chart of daily counts.
export const rolling = (xs, n = 7) => xs.map((_, i) => {
  const w = xs.slice(Math.max(0, i - n + 1), i + 1);
  return w.reduce((a, b) => a + b, 0) / w.length;
});
