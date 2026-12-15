// Wires the steps together: detect -> check -> draft -> verify -> route.
import { detectCases, runChecks, routingFloor, finalRoute, priorExceedances, DEFAULTS } from './rules.js';
import { verifyCitations } from './citations.js';
import { lifecycleActions } from './lifecycle.js';
import { msg } from '../i18n/engine.js';

export function buildQueue(data, cfg = DEFAULTS, lang = 'en') {
  const window = data.ledger.filter((t) => t.date >= data.QUEUE_FROM);
  const cases = detectCases(window, data.clients, cfg);
  return cases.map((k, i) => {
    const client = data.clients.find((c) => c.id === k.clientId);
    const checks = runChecks(k, client, data.ledger, data.countries, cfg, lang);
    const floor = routingFloor(checks, lang);
    const draft = data.drafts[client.id];
    const { verified, dropped } = verifyCitations(draft.citations, data.documents, client.id, lang);
    const { route, notes } = finalRoute(draft.modelRoute, floor, verified, lang);
    const txns = k.txnIds.map((id) => data.ledger.find((t) => t.id === id));
    let rmRequest = draft.rmRequest;
    if (route === 'ask' && !rmRequest) {
      const open = (floor.needsEvidence || []).filter((id) => !verified.some((c) => (c.mitigates || []).includes(id)));
      const asks = checks.filter((c) => open.includes(c.id)).map((c) => c.ask);
      rmRequest = msg(lang).rmRequest(asks);
    }
    const prior = priorExceedances(client, data.ledger, k.firstDate, cfg);
    return {
      id: `AL-${24117 + i * 4}`,
      client,
      txns,
      reasons: k.reasons,
      kind: k.reasons.includes('bank_floor_total') && !k.reasons.includes('bank_floor') ? 'cumulative' : 'single',
      sumCHF: k.sumCHF,
      date: k.lastDate,
      prior,
      checks,
      floor,
      draft,
      verified,
      dropped,
      modelRoute: draft.modelRoute,
      route,
      notes,
      rmRequest,
      lifecycle: lifecycleActions(route, checks, client, prior, lang),
    };
  });
}
