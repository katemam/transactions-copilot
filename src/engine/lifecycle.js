// Client lifecycle link. An alert is also information about the relationship:
// FINMA expects transaction alerts to feed the risk view of the relationship
// and the other way round. These suggestions go to the RM and the KYC owner;
// none of them changes the profile automatically.

import { msg } from '../i18n/engine.js';

export function lifecycleActions(route, checks, client, prior = 0, lang = 'en') {
  const M = msg(lang);
  const flag = (id) => checks.some((c) => c.id === id && c.status === 'flag');
  const hard = checks.some((c) => c.status === 'flag' && c.severity === 'hard');
  const out = [];

  if (route === 'close' && flag('deviation')) {
    out.push(M.lcRecord);
  }
  if (route === 'close' && !flag('deviation') && checks.some((c) => c.id === 'deviation' && c.status === 'pass' && c.oneOff)) {
    out.push(M.lcInstalment);
  }
  if (route === 'ask') {
    out.push(M.lcSendRm);
    if (flag('deviation') || flag('counterparty')) out.push(M.lcFile);
  }
  if (route === 'esc') {
    out.push(M.lcReview);
    if (client.risk !== 'higher' && hard) out.push(M.lcReclass);
    if (client.pep) out.push(M.lcPep);
  }
  if (route !== 'esc' && flag('geo')) out.push(M.lcCountry);
  if (prior >= 2) out.push(M.lcMany(prior + 1));
  else if (prior === 1) out.push(M.lcSecond);
  return out;
}
