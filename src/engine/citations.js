// Citation gate. Every statement the model makes must point to a document of
// the same client and quote it exactly. Anything that does not verify is
// dropped before the analyst sees it, and the drop is logged.

const norm = (s) => s.replace(/\s+/g, ' ').trim().toLowerCase();

export function verifyCitations(citations, documents, clientId) {
  const verified = [];
  const dropped = [];
  for (const c of citations) {
    const doc = documents.find((d) => d.id === c.docId);
    let reason = null;
    if (!doc) reason = 'document not in the client file';
    else if (doc.clientId !== clientId) reason = 'document belongs to another client';
    else if (!c.quote || c.quote.length < 12) reason = 'quote too short to verify';
    else if (!norm(doc.text).includes(norm(c.quote))) reason = 'quote not found in the document';
    if (reason) dropped.push({ ...c, reason, title: doc?.title || c.claimedTitle || c.docId });
    else verified.push({ ...c, title: doc.title });
  }
  return { verified, dropped };
}
