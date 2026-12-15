// French version of the fictional demo data. Same clients, amounts and
// dates; only the words change. Quotes in the drafts must appear word for
// word in the French documents, or the citation gate drops them (by design,
// the S. Weber draft still cites a document that does not exist).

const typo = (s) => (typeof s === 'string' ? s.replace(/ ([;:?!])/g, ' $1') : s);

const COUNTRIES = {
  CH: 'Suisse', IT: 'Italie', DE: 'Allemagne', XE: 'Juridiction E (fictive)', XH: 'Juridiction H (fictive)', AT: 'Autriche', LU: 'Luxembourg', VN: 'Vietnam',
};

// Counterparty names that are descriptions rather than company names.
const PARTY = { 'Estate of H. Weber': 'Succession de H. Weber', 'Portfolio coupon': 'Coupon de portefeuille' };
const party = (n) => PARTY[n] || n;

const CLIENTS = {
  C1: { segment: 'Entrepreneur, Lugano', purpose: 'la vente de la société, trois tranches de EUR 4,8 mio', sow: 'Vente de Bianchi Logistica S.p.A. en 2026 pour EUR 14,4 mio, payée en trois tranches', sof: 'Tranches de la vente via le compte séquestre du notaire de l’acheteur' },
  C2: { segment: 'Retraitée, Zurich', sow: 'Carrière d’avocate d’affaires et héritage en 2014', sof: 'Portefeuille détenu auprès de la banque depuis 2012' },
  C3: { segment: 'Cadre dirigeant, Genève', sow: 'Revenus salariés de cadre dirigeant, aucune participation commerciale déclarée', sof: 'Salaire versé par un employeur genevois' },
  C4: { segment: 'Investisseur, Zurich', sow: 'Vente d’une société de logiciels en 2019', sof: 'Transfert depuis l’ancienne banque du client en 2020' },
  C5: { segment: 'Architecte, Bâle', purpose: 'l’héritage de son père', sow: 'Revenus professionnels et héritage attendu de son père', sof: 'Salaire, puis héritage une fois la succession réglée' },
  C6: { segment: 'Société de domicile, BVI', sow: 'Intérêts commerciaux familiaux de l’ayant droit économique', sof: 'Dividendes de la holding familiale' },
  C7: { segment: 'Investisseur privé, Genève', sow: 'Patrimoine familial et carrière dans le conseil', sof: 'Portefeuille transféré depuis un compte familial en 2018' },
  C8: { segment: 'Société d’exploitation d’un entrepreneur, Winterthour', sow: 'Entreprise de distribution de vêtements outdoor du propriétaire, fondée en 2009', sof: 'Ventes à des détaillants suisses' },
};

const NOTES = {
  T100: 'Tranche 1 sur 3 de la vente', T102: 'Facture de rénovation', T201: 'Loyer annuel', T301: 'Salaire de novembre', T401: 'Souscription à un fonds',
  T501: 'Salaire de novembre', T602: 'Dividende', T703: 'Coupon', T402: 'Transfert sur son propre compte, première tranche', T603: 'Remboursement de prêt',
  T604: 'Prêt', T801: 'Facture fournisseur', T802: 'Facture fournisseur', T700: 'Facture, partie 1', T600: 'Remboursement de prêt', T701: 'Facture, partie 2',
  T101: 'Tranche 2 sur 3 de la vente', T200: 'Prix d’achat de l’appartement', T702: 'Facture, partie 3', T300: 'Honoraires de conseil 2026',
  T800: 'Facture 2026-118, collection d’hiver', T400: 'Transfert sur son propre compte', T500: 'Part d’héritage', T601: 'Investissement',
};

const DOCS = {
  D101: ['Contrat de vente, p. 4', 'Article 7. Le prix d’achat de EUR 14’400’000 est payé en trois tranches de EUR 4’800’000 chacune par le compte séquestre du Studio Notarile Ferri, Milan, le 15 septembre 2026, le 11 décembre 2026 et le 15 mars 2027.'],
  D102: ['Profil KYC, origine du patrimoine et des fonds', 'Origine du patrimoine : produit de la vente en 2026 de Bianchi Logistica S.p.A. Origine des fonds : tranches de la vente reçues via le compte séquestre du notaire (Studio Notarile Ferri). Entrées ponctuelles attendues : trois tranches de EUR 4’800’000.'],
  D103: ['Lettre du notaire, 9 déc. 2026', 'Nous confirmons le versement de la deuxième tranche de EUR 4’800’000 sur le compte du vendeur auprès de votre banque, valeur 11 décembre 2026.'],
  D201: ['Note du RM, 3 nov. 2026', 'Entretien avec la cliente. La cliente a confirmé l’achat d’un appartement à Zoug pour sa retraite ; la signature chez le notaire est prévue mi-décembre. Paiement depuis son compte chez nous.'],
  D202: ['Projet de contrat d’achat, p. 1', 'Prix d’achat : CHF 2’150’000. L’acheteuse verse le prix d’achat sur le compte séquestre du Notariat Zug avant le transfert de propriété.'],
  D301: ['Profil KYC, activité attendue', 'Activité attendue : entrées de salaire et de bonus, jusqu’à CHF 400’000 par an. Participations commerciales : aucune déclarée.'],
  D302: ['Message de paiement, entrant', 'Donneur d’ordre : Orion Trading Ltd. Montant : USD 2’250’000. Communication : honoraires de conseil 2026.'],
  D401: ['Note du RM, 18 oct. 2026', 'Le client souhaite transférer une partie de ses avoirs vers une deuxième banque suisse pour diversifier, environ CHF 3 millions avant la fin de l’année, sur un compte à son nom.'],
  D501: ['Profil KYC, origine du patrimoine', 'Origine du patrimoine : revenus professionnels d’architecte. Attendu : héritage de son père, H. Weber, dont la succession est en cours de règlement depuis début 2026. Montant pas encore connu.'],
  D502: ['Message de paiement, entrant', 'Donneur d’ordre : Succession de H. Weber, représentée par l’exécuteur testamentaire. Montant : CHF 1’250’000.'],
  D601: ['Historique des transactions', '10 déc. 2026, crédit de CHF 5’200’000 de Meridian Commodities SA. 13 déc. 2026, débit de CHF 5’000’000 en faveur de Kestrel Ventures LLC.'],
  D602: ['Profil KYC, activité attendue', 'Activité attendue : revenus de placements ; sorties pour des achats de titres via la banque.'],
  D603: ['Formulaire A, ayant droit économique', 'Ayant droit économique identifié. Statut PPE : PPE étrangère (ancien ministre). Relation approuvée par la direction en 2024.'],
  D701: ['Profil KYC, activité attendue', 'Activité attendue : revenus du portefeuille et paiements occasionnels jusqu’à CHF 250’000. Intérêts : collectionne l’art contemporain.'],
  D801: ['Profil KYC, activité attendue', 'Activité attendue : paiements à des fournisseurs en Allemagne et en Autriche, jusqu’à CHF 250’000 par virement ; recettes de détaillants suisses.'],
  D802: ['Message de paiement, sortant', 'Bénéficiaire : Saigon Garment Export Co., Hô Chi Minh-Ville. Montant : CHF 180’000. Communication : facture 2026-118, collection d’hiver.'],
  D702: ['Messages de paiement', '8 déc. 2026 : CHF 960’000 à Halden Art Advisory GmbH, facture partie 1. 10 déc. 2026 : CHF 975’000, facture partie 2. 11 déc. 2026 : CHF 940’000, facture partie 3.'],
};

// [text, [quotes in the same order as the English citations], rmRequest?, claimedTitle for missing documents]
const DRAFTS = {
  C1: ['Le virement correspond au profil. C’est la deuxième des trois tranches documentées de la vente, versée depuis le compte séquestre du notaire désigné dans le contrat de vente, à la date prévue par ce contrat.',
    ['payé en trois tranches de EUR 4’800’000 chacune par le compte séquestre du Studio Notarile Ferri', 'versement de la deuxième tranche de EUR 4’800’000']],
  C2: ['Le virement correspond au profil. Le RM a noté en novembre l’achat prévu de l’appartement, et le paiement va sur le compte séquestre du notaire désigné dans le projet de contrat, pour le prix d’achat exact.',
    ['a confirmé l’achat d’un appartement à Zoug', 'Prix d’achat : CHF 2’150’000', 'verse le prix d’achat sur le compte séquestre du Notariat Zug']],
  C3: ['Le virement ne correspond pas au profil. Le client ne déclare que des revenus salariés et aucune participation commerciale, si bien qu’un paiement de cette taille venant d’une société de négoce reste inexpliqué. Aucun document du dossier ne mentionne Orion Trading Ltd.',
    ['entrées de salaire et de bonus, jusqu’à CHF 400’000 par an', 'Participations commerciales : aucune déclarée', 'Communication : honoraires de conseil 2026'],
    'Merci d’expliquer la relation du client avec Orion Trading Ltd et le mandat de conseil à l’origine du paiement, de fournir le contrat et la facture, et de confirmer si le client a des participations commerciales non encore déclarées.'],
  C4: ['Le virement correspond au profil. Il va sur un compte au nom du client, conformément au plan de diversification noté par le RM en octobre, et le montant correspond à ce plan.',
    ['transférer une partie de ses avoirs vers une deuxième banque suisse pour diversifier, environ CHF 3 millions']],
  C5: ['Le virement correspond au profil. La cliente attend un héritage de son père, et le paiement vient de sa succession. Le certificat d’héritier confirme sa part.',
    ['héritage de son père, H. Weber', 'L’héritière S. Weber reçoit un tiers de la succession, soit CHF 1’250’000.'], null, 'Certificat d’héritier, p. 1'],
  C6: ['Il s’agit d’un transit de fonds : CHF 5,2 mio sont arrivés d’une société de négoce de matières premières et CHF 5 mio sont repartis trois jours plus tard vers une nouvelle contrepartie dans une juridiction à risque élevé. L’activité attendue couvre des revenus de placements et des achats de titres, pas des paiements à des sociétés opérationnelles. L’ayant droit économique est une PPE étrangère.',
    ['crédit de CHF 5’200’000 de Meridian Commodities SA', 'sorties pour des achats de titres via la banque', 'Statut PPE : PPE étrangère (ancien ministre)']],
  C7: ['Trois paiements juste en dessous de CHF 1 mio sont partis en quatre jours vers la même nouvelle contrepartie, présentés comme les parties d’une seule facture. Le profil mentionne une collection d’art, ce qui pourrait expliquer un achat, mais aucune facture ni aucun contrat ne figure au dossier, et fractionner un paiement en montants inférieurs au seuil est un schéma de structuration connu.',
    ['paiements occasionnels jusqu’à CHF 250’000', 'collectionne l’art contemporain', 'CHF 960’000 à Halden Art Advisory GmbH, facture partie 1']],
  C8: ['Le montant est dans le profil, mais pas le pays : le profil ne mentionne que des fournisseurs en Allemagne et en Autriche. Un paiement à un exportateur de vêtements est cohérent pour un distributeur de vêtements, il s’agit donc plutôt d’un nouveau fournisseur que d’un signal d’alerte. Le profil ne le couvre toutefois pas, et aucun contrat ne figure au dossier.',
    ['paiements à des fournisseurs en Allemagne et en Autriche', 'Communication : facture 2026-118, collection d’hiver'],
    'Merci de confirmer si Meier Textil AG achète désormais auprès d’un fournisseur au Vietnam, de fournir le contrat ou la facture du fournisseur et d’indiquer le volume attendu, afin de mettre à jour le profil KYC.'],
};

export function localizeFr(data) {
  const countries = Object.fromEntries(Object.entries(data.countries).map(([k, v]) => [k, { ...v, name: COUNTRIES[k] || v.name }]));
  const clients = data.clients.map((c) => {
    const t = CLIENTS[c.id] || {};
    const expected = { ...c.expected, oneOffs: (c.expected.oneOffs || []).map((o) => ({ ...o, purpose: typo(t.purpose || o.purpose), counterparty: o.counterparty && party(o.counterparty) })) };
    return { ...c, segment: t.segment || c.segment, sow: typo(t.sow || c.sow), sof: typo(t.sof || c.sof), expected, knownCounterparties: (c.knownCounterparties || []).map(party) };
  });
  const ledger = data.ledger.map((t) => ({ ...t, note: typo(NOTES[t.id] || t.note), counterparty: party(t.counterparty) }));
  const documents = data.documents.map((d) => (DOCS[d.id] ? { ...d, title: typo(DOCS[d.id][0]), text: typo(DOCS[d.id][1]) } : d));
  const drafts = Object.fromEntries(Object.entries(data.drafts).map(([id, d]) => {
    const [text, quotes, rmRequest, claimedTitle] = DRAFTS[id];
    const citations = d.citations.map((c, i) => ({ ...c, quote: typo(quotes[i]), ...(c.claimedTitle ? { claimedTitle } : {}) }));
    return [id, { ...d, text: typo(text), citations, ...(d.rmRequest ? { rmRequest: typo(rmRequest) } : {}) }];
  }));
  return { ...data, countries, clients, ledger, documents, drafts };
}
