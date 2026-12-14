// Client lifecycle link. An alert is also information about the relationship:
// FINMA expects transaction alerts to feed the risk view of the relationship
// and the other way round. These suggestions go to the RM and the KYC owner;
// none of them changes the profile automatically.

export function lifecycleActions(route, checks, client, prior = 0) {
  const flag = (id) => checks.some((c) => c.id === id && c.status === 'flag');
  const hard = checks.some((c) => c.status === 'flag' && c.severity === 'hard');
  const out = [];

  if (route === 'close' && flag('deviation')) {
    out.push('Record the explanation in the KYC profile (expected activity or a documented one-off), so the next similar transfer is recognised. The RM confirms.');
  }
  if (route === 'close' && !flag('deviation') && checks.some((c) => c.id === 'deviation' && c.status === 'pass' && /one-off/.test(c.label))) {
    out.push('Mark this instalment as received against the documented one-off in the KYC profile.');
  }
  if (route === 'ask') {
    out.push('Send the request to the RM with an internal deadline; the case stays open until evidence arrives.');
    if (flag('deviation') || flag('counterparty')) out.push('File the evidence in the client file (for a private client, as a source of wealth or source of funds addendum), so the profile stays current.');
  }
  if (route === 'esc') {
    out.push('Trigger an ad hoc review of the whole relationship, not only this transfer.');
    if (client.risk !== 'higher' && hard) out.push('Propose reclassification to a higher-risk relationship (Compliance decides).');
    if (client.pep) out.push('Check that the PEP relationship approval and its last review are current.');
  }
  if (route !== 'esc' && flag('geo')) out.push('If the new country is confirmed, add it to the expected countries in the profile.');
  if (prior >= 2) out.push(`${prior + 1} transfers outside the profile in 12 months: the profile no longer describes the client. Update it with evidence, or reassess the risk class, at an ad hoc review.`);
  else if (prior === 1) out.push('Second transfer outside the profile in 12 months: check whether the profile needs updating.');
  return out;
}
