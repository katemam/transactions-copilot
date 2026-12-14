// Fictional data. Names, companies, documents and jurisdictions "E" and "H"
// are invented. Exchange rates are fixed demo values.
//
// Each client's `expected` block is the profile threshold: the largest single
// transfer and the countries the KYC profile leads us to expect, plus
// documented one-off events. A transfer outside it raises a case.

export const AS_OF = '2026-12-14';
export const QUEUE_FROM = '2026-12-01'; // earlier alerts are already decided
export const FX = { CHF: 1, EUR: 0.94, USD: 0.8 };

export const countries = {
  CH: { name: 'Switzerland', risk: 'standard' },
  IT: { name: 'Italy', risk: 'standard' },
  DE: { name: 'Germany', risk: 'standard' },
  XE: { name: 'Jurisdiction E (fictional)', risk: 'enhanced' },
  XH: { name: 'Jurisdiction H (fictional)', risk: 'high' },
  AT: { name: 'Austria', risk: 'standard' },
  LU: { name: 'Luxembourg', risk: 'standard' },
  VN: { name: 'Vietnam', risk: 'unrated' }, // not rated in this demo; a bank uses its own current list
};

export const clients = [
  { id: 'C1', name: 'M. Bianchi', initials: 'MB', segment: 'Entrepreneur, Lugano', rm: 'S. Keller', risk: 'standard', pep: null, aumCHF: 18_000_000,
    expected: { maxSingleCHF: 500_000, countries: ['CH', 'IT'], oneOffs: [{ purpose: 'company sale, three instalments of EUR 4.8m', dir: 'in', counterparty: 'Studio Notarile Ferri', documentedAmountCHF: 4_600_000 }] },
    sow: 'Sale of Bianchi Logistica S.p.A. in 2026 for EUR 14.4m, paid in three instalments', sof: 'Sale instalments via the buyer’s notary escrow' },
  { id: 'C2', name: 'E. Hartmann', initials: 'EH', segment: 'Retired, Zurich', rm: 'M. Frei', risk: 'standard', pep: null, aumCHF: 9_500_000,
    expected: { maxSingleCHF: 300_000, countries: ['CH'] }, sow: 'Career as a corporate lawyer and an inheritance in 2014', sof: 'Portfolio held with the bank since 2012' },
  { id: 'C3', name: 'L. Haddad', initials: 'LH', segment: 'Senior executive, Geneva', rm: 'C. Rossier', risk: 'standard', pep: null, aumCHF: 3_200_000,
    expected: { maxSingleCHF: 400_000, countries: ['CH'] }, sow: 'Employment income as a senior executive; no business interests declared', sof: 'Salary from an employer in Geneva' },
  { id: 'C4', name: 'D. Kovac', initials: 'DK', segment: 'Investor, Zurich', rm: 'S. Keller', risk: 'standard', pep: null, aumCHF: 22_000_000,
    expected: { maxSingleCHF: 2_000_000, countries: ['CH'] }, sow: 'Sale of a software company in 2019', sof: 'Transfer from the client’s former bank in 2020' },
  { id: 'C5', name: 'S. Weber', initials: 'SW', segment: 'Architect, Basel', rm: 'M. Frei', risk: 'standard', pep: null, aumCHF: 1_100_000,
    expected: { maxSingleCHF: 150_000, countries: ['CH'], oneOffs: [{ purpose: 'inheritance from her father', dir: 'in', counterparty: 'Estate of H. Weber', documentedAmountCHF: null }] },
    sow: 'Professional income; expected inheritance from her father', sof: 'Salary; inheritance once the estate is settled' },
  { id: 'C6', name: 'Northgate Holdings Ltd', initials: 'NH', segment: 'Domiciliary company, BVI', rm: 'C. Rossier', risk: 'higher', pep: 'foreign', aumCHF: 26_000_000,
    expected: { maxSingleCHF: 3_000_000, countries: ['CH', 'LU'] }, sow: 'Beneficial owner’s family business interests', sof: 'Dividends from the family holding' },
  { id: 'C7', name: 'J. Lindqvist', initials: 'JL', segment: 'Private investor, Geneva', rm: 'S. Keller', risk: 'standard', pep: null, aumCHF: 6_000_000,
    expected: { maxSingleCHF: 250_000, countries: ['CH', 'DE'] }, sow: 'Family wealth and a career in consulting', sof: 'Portfolio transferred from a family account in 2018' },
  { id: 'C8', name: 'Meier Textil AG', initials: 'MT', segment: 'Operating company of an entrepreneur, Winterthur', rm: 'M. Frei', risk: 'standard', pep: null, aumCHF: 4_200_000,
    expected: { maxSingleCHF: 250_000, countries: ['CH', 'DE', 'AT'] }, sow: 'Owner\u2019s outdoor clothing distribution business, founded 2009', sof: 'Sales to Swiss retailers' },
];

const tx = (id, clientId, date, dir, amount, ccy, counterparty, cpCountry, note) => ({ id, clientId, date, dir, amount, ccy, amountCHF: Math.round(amount * FX[ccy]), counterparty, cpCountry, note });

export const ledger = [
  // History (already reviewed or below any threshold)
  tx('T100', 'C1', '2026-09-15', 'in', 4_800_000, 'EUR', 'Studio Notarile Ferri', 'IT', 'Sale instalment 1 of 3'),
  tx('T102', 'C1', '2026-11-02', 'out', 85_000, 'CHF', 'Casa Collina SA', 'CH', 'Renovation invoice'),
  tx('T201', 'C2', '2026-08-02', 'out', 120_000, 'CHF', 'Haus am See Verwaltung AG', 'CH', 'Annual rent'),
  tx('T301', 'C3', '2026-11-25', 'in', 32_000, 'CHF', 'Lac Leman Holdings SA', 'CH', 'Salary November'),
  tx('T401', 'C4', '2026-10-30', 'out', 450_000, 'CHF', 'Alpenblick Capital AG', 'CH', 'Fund subscription'),
  tx('T501', 'C5', '2026-11-25', 'in', 14_000, 'CHF', 'Studio Weber Architekten', 'CH', 'Salary November'),
  tx('T602', 'C6', '2026-09-30', 'in', 610_000, 'CHF', 'Family Holding Dividends', 'CH', 'Dividend'),
  tx('T703', 'C7', '2026-10-12', 'in', 95_000, 'CHF', 'Portfolio coupon', 'CH', 'Coupon'),
  tx('T402', 'C4', '2026-03-02', 'out', 2_500_000, 'CHF', 'D. Kovac', 'CH', 'Transfer to own account, first tranche'),
  tx('T603', 'C6', '2026-04-20', 'in', 3_500_000, 'CHF', 'Arcadia Resources Ltd', 'XE', 'Loan repayment'),
  tx('T604', 'C6', '2026-08-11', 'out', 3_200_000, 'CHF', 'Arcadia Resources Ltd', 'XE', 'Loan'),
  tx('T801', 'C8', '2026-10-14', 'out', 120_000, 'CHF', 'Textilwerk Kempten', 'DE', 'Supplier invoice'),
  tx('T802', 'C8', '2026-11-05', 'out', 95_000, 'CHF', 'Alpin Stoffe GmbH', 'AT', 'Supplier invoice'),
  // Queue window
  tx('T700', 'C7', '2026-12-08', 'out', 960_000, 'CHF', 'Halden Art Advisory GmbH', 'DE', 'Invoice part 1'),
  tx('T600', 'C6', '2026-12-10', 'in', 5_200_000, 'CHF', 'Meridian Commodities SA', 'XE', 'Loan repayment'),
  tx('T701', 'C7', '2026-12-10', 'out', 975_000, 'CHF', 'Halden Art Advisory GmbH', 'DE', 'Invoice part 2'),
  tx('T101', 'C1', '2026-12-11', 'in', 4_800_000, 'EUR', 'Studio Notarile Ferri', 'IT', 'Sale instalment 2 of 3'),
  tx('T200', 'C2', '2026-12-11', 'out', 2_150_000, 'CHF', 'Notariat Zug', 'CH', 'Purchase price apartment'),
  tx('T702', 'C7', '2026-12-11', 'out', 940_000, 'CHF', 'Halden Art Advisory GmbH', 'DE', 'Invoice part 3'),
  tx('T300', 'C3', '2026-12-12', 'in', 2_250_000, 'USD', 'Orion Trading Ltd', 'XE', 'Consultancy fees 2026'),
  tx('T800', 'C8', '2026-12-12', 'out', 180_000, 'CHF', 'Saigon Garment Export Co.', 'VN', 'Invoice 2026-118, winter collection'),
  tx('T400', 'C4', '2026-12-12', 'out', 3_000_000, 'CHF', 'D. Kovac', 'CH', 'Transfer to own account'),
  tx('T500', 'C5', '2026-12-13', 'in', 1_250_000, 'CHF', 'Estate of H. Weber', 'CH', 'Inheritance share'),
  tx('T601', 'C6', '2026-12-13', 'out', 5_000_000, 'CHF', 'Kestrel Ventures LLC', 'XH', 'Investment'),
];

export const documents = [
  { id: 'D101', clientId: 'C1', title: 'Sale agreement, p. 4', text: 'Article 7. The purchase price of EUR 14,400,000 shall be paid in three instalments of EUR 4,800,000 each through the escrow account of Studio Notarile Ferri, Milan, on 15 September 2026, 11 December 2026 and 15 March 2027.' },
  { id: 'D102', clientId: 'C1', title: 'KYC profile, source of wealth and funds', text: 'Source of wealth: proceeds of the 2026 sale of Bianchi Logistica S.p.A. Source of funds: sale instalments received via notary escrow (Studio Notarile Ferri). Expected one-off inflows: three instalments of EUR 4,800,000.' },
  { id: 'D103', clientId: 'C1', title: 'Notary letter, 9 Dec 2026', text: 'We confirm the release of the second instalment of EUR 4,800,000 to the seller’s account at your bank with value date 11 December 2026.' },
  { id: 'D201', clientId: 'C2', title: 'RM note, 3 Nov 2026', text: 'Meeting with client. Client confirmed the purchase of an apartment in Zug for her retirement; signing at the notary is planned for mid-December. Payment from her account with us.' },
  { id: 'D202', clientId: 'C2', title: 'Draft purchase agreement, p. 1', text: 'Purchase price: CHF 2,150,000. The buyer pays the purchase price to the escrow account of Notariat Zug before the transfer of ownership.' },
  { id: 'D301', clientId: 'C3', title: 'KYC profile, expected activity', text: 'Expected activity: salary and bonus inflows, up to CHF 400,000 per year. Business interests: none declared.' },
  { id: 'D302', clientId: 'C3', title: 'Payment message, incoming', text: 'Ordering party: Orion Trading Ltd. Amount: USD 2,250,000. Remittance information: consultancy fees 2026.' },
  { id: 'D401', clientId: 'C4', title: 'RM note, 18 Oct 2026', text: 'Client intends to move part of his assets to a second Swiss bank for diversification, around CHF 3 million before year end, to an account in his own name.' },
  { id: 'D501', clientId: 'C5', title: 'KYC profile, source of wealth', text: 'Source of wealth: professional income as an architect. Expected: inheritance from her father, H. Weber, whose estate has been in settlement since early 2026. Amount not yet known.' },
  { id: 'D502', clientId: 'C5', title: 'Payment message, incoming', text: 'Ordering party: Estate of H. Weber, represented by the executor. Amount: CHF 1,250,000.' },
  { id: 'D601', clientId: 'C6', title: 'Transaction history', text: '10 Dec 2026, credit CHF 5,200,000 from Meridian Commodities SA. 13 Dec 2026, debit CHF 5,000,000 to Kestrel Ventures LLC.' },
  { id: 'D602', clientId: 'C6', title: 'KYC profile, expected activity', text: 'Expected activity: investment income; outflows for portfolio purchases through the bank.' },
  { id: 'D603', clientId: 'C6', title: 'Form A, beneficial owner', text: 'Beneficial owner identified. PEP status: foreign PEP (former minister). Relationship approved by senior management in 2024.' },
  { id: 'D701', clientId: 'C7', title: 'KYC profile, expected activity', text: 'Expected activity: portfolio income and occasional payments up to CHF 250,000. Interests: collects contemporary art.' },
  { id: 'D801', clientId: 'C8', title: 'KYC profile, expected activity', text: 'Expected activity: payments to suppliers in Germany and Austria, up to CHF 250,000 per transfer; income from Swiss retailers.' },
  { id: 'D802', clientId: 'C8', title: 'Payment message, outgoing', text: 'Beneficiary: Saigon Garment Export Co., Ho Chi Minh City. Amount: CHF 180,000. Remittance information: invoice 2026-118, winter collection.' },
  { id: 'D702', clientId: 'C7', title: 'Payment messages', text: '8 Dec 2026: CHF 960,000 to Halden Art Advisory GmbH, invoice part 1. 10 Dec 2026: CHF 975,000, invoice part 2. 11 Dec 2026: CHF 940,000, invoice part 3.' },
];

// Pre-generated model output, stored as the model would return it: a draft,
// a proposed route and citations. The code checks all of it before display.
// One draft (S. Weber) deliberately cites a document that is not in the file,
// to show the citation gate catching an invented source.
export const drafts = {
  C1: { modelRoute: 'close', text: 'The transfer fits the client profile. It is the second of three documented sale instalments, paid from the notary escrow named in the sale agreement, on the date the agreement sets.',
    citations: [
      { docId: 'D101', quote: 'paid in three instalments of EUR 4,800,000 each through the escrow account of Studio Notarile Ferri', mitigates: ['deviation', 'counterparty'] },
      { docId: 'D103', quote: 'release of the second instalment of EUR 4,800,000', mitigates: ['deviation'] },
    ] },
  C2: { modelRoute: 'close', text: 'The transfer fits the profile. The RM recorded the planned apartment purchase in November, and the payment goes to the notary escrow named in the draft purchase agreement, for the exact purchase price.',
    citations: [
      { docId: 'D201', quote: 'confirmed the purchase of an apartment in Zug', mitigates: ['deviation'] },
      { docId: 'D202', quote: 'Purchase price: CHF 2,150,000', mitigates: ['deviation'] },
      { docId: 'D202', quote: 'pays the purchase price to the escrow account of Notariat Zug', mitigates: ['counterparty'] },
    ] },
  C3: { modelRoute: 'ask', text: 'The transfer does not fit the profile. The client declares employment income only and no business interests, so a payment of this size from a trading company is not explained. No document on file mentions Orion Trading Ltd.',
    citations: [
      { docId: 'D301', quote: 'salary and bonus inflows, up to CHF 400,000 per year', supports: ['deviation', 'geo'] },
      { docId: 'D301', quote: 'Business interests: none declared', supports: ['counterparty'] },
      { docId: 'D302', quote: 'Remittance information: consultancy fees 2026', supports: ['counterparty'] },
    ],
    rmRequest: 'Please explain the client’s relationship with Orion Trading Ltd and the consultancy work behind the payment, provide the contract and invoice, and confirm whether the client has business interests not yet declared.' },
  C4: { modelRoute: 'close', text: 'The transfer fits the profile. It goes to an account in the client’s own name, in line with the diversification plan the RM recorded in October, and the amount matches that plan.',
    citations: [{ docId: 'D401', quote: 'move part of his assets to a second Swiss bank for diversification, around CHF 3 million', mitigates: ['deviation'] }] },
  C5: { modelRoute: 'close', text: 'The transfer fits the profile. The client expects an inheritance from her father, and the payment comes from his estate. The certificate of inheritance confirms her share.',
    citations: [
      { docId: 'D501', quote: 'inheritance from her father, H. Weber', mitigates: ['counterparty'] },
      { docId: 'D503', claimedTitle: 'Certificate of inheritance, p. 1', quote: 'The heir S. Weber receives one third of the estate, CHF 1,250,000.', mitigates: ['deviation'] },
    ] },
  C6: { modelRoute: 'esc', text: 'The pattern is a pass-through: CHF 5.2m arrived from a commodities company and CHF 5m left three days later to a new counterparty in a high-risk jurisdiction. Expected activity covers investment income and portfolio purchases, not payments to operating companies. The beneficial owner is a foreign PEP.',
    citations: [
      { docId: 'D601', quote: 'credit CHF 5,200,000 from Meridian Commodities SA', supports: ['pass_through'] },
      { docId: 'D602', quote: 'outflows for portfolio purchases through the bank', supports: ['deviation'] },
      { docId: 'D603', quote: 'PEP status: foreign PEP (former minister)', supports: ['pep'] },
    ] },
  C7: { modelRoute: 'esc', text: 'Three payments just below CHF 1m went to the same new counterparty in four days, labelled as parts of one invoice. The profile mentions art collecting, which could explain a purchase, but no invoice or contract is on file, and splitting one payment into parts below the threshold is a known structuring pattern.',
    citations: [
      { docId: 'D701', quote: 'occasional payments up to CHF 250,000', supports: ['deviation'] },
      { docId: 'D701', quote: 'collects contemporary art', mitigates: [] },
      { docId: 'D702', quote: 'CHF 960,000 to Halden Art Advisory GmbH, invoice part 1', supports: ['structuring'] },
    ] },
  C8: { modelRoute: 'ask', text: 'The amount is within the profile, but the country is not: the profile lists suppliers in Germany and Austria only. A payment to a garment exporter fits a clothing distributor, so this looks like a new supplier rather than a red flag. Still, the profile does not cover it and no contract is on file.',
    citations: [
      { docId: 'D801', quote: 'payments to suppliers in Germany and Austria', supports: ['geo'] },
      { docId: 'D802', quote: 'Remittance information: invoice 2026-118, winter collection', supports: ['counterparty'] },
    ],
    rmRequest: 'Please confirm whether Meier Textil AG now buys from a supplier in Vietnam, provide the supplier contract or invoice, and confirm the expected volume, so the KYC profile can be updated.' },
};
