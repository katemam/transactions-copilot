// Citation gate. Every statement the model makes must point to a document of
// the same client and quote it exactly. Anything that does not verify is
// dropped before the analyst sees it, and the drop is logged.

import { msg } from '../i18n/engine.js';

const norm = (s) => s.replace(/\s+/g, ' ').trim().toLowerCase();

export function verifyCitations(citations, documents, clientId, lang = 'en') {
  const M = msg(lang);
  const verified = [];
  const dropped = [];
  for (const c of citations) {
    const doc = documents.find((d) => d.id === c.docId);
    let reason = null;
    if (!doc) reason = M.dropNoDoc;
    else if (doc.clientId !== clientId) reason = M.dropOtherClient;
    else if (!c.quote || c.quote.length < 12) reason = M.dropShort;
    else if (!norm(doc.text).includes(norm(c.quote))) reason = M.dropNotFound;
    if (reason) dropped.push({ ...c, reason, title: doc?.title || c.claimedTitle || c.docId });
    else verified.push({ ...c, title: doc.title });
  }
  return { verified, dropped };
}
