// Append-only audit log with a hash chain. Each entry stores the hash of the
// previous one, so changing or deleting an old entry breaks every later hash.
// In production this would live in the database (insert-only table, no update
// or delete grants); here it shows the idea in the browser.

export function fnv1a(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

const body = (e) => JSON.stringify([e.seq, e.at, e.actor, e.caseId, e.event, e.prev]);

export function createLog() {
  const entries = [];
  return {
    entries,
    append(actor, caseId, event, at = new Date().toISOString()) {
      const prev = entries.length ? entries[entries.length - 1].hash : '00000000';
      const e = { seq: entries.length + 1, at, actor, caseId, event, prev };
      e.hash = fnv1a(body(e));
      entries.push(Object.freeze(e));
      return e;
    },
  };
}

export function verifyChain(entries) {
  let prev = '00000000';
  for (const e of entries) {
    if (e.prev !== prev || fnv1a(body(e)) !== e.hash) return { ok: false, brokenAt: e.seq };
    prev = e.hash;
  }
  return { ok: true };
}
