// Public sources, re-checked on 15 Dec 2026. "Reported by" says who makes the
// claim: bank, vendor, law firm, analyst or projection.

const U = {
  hsbc: 'https://cloud.google.com/blog/topics/financial-services/how-hsbc-fights-money-launderers-with-artificial-intelligence',
  dbs: 'https://sg.news.yahoo.com/hitting-the-books-working-with-ai-davenport-miller-mit-press-150016191.html',
  pf: 'https://kellerhals-carrard.ch/en/deals/kellerhals-carrard-advises-post-finance-on-ai-supported-transaction-monitoring',
  zkb: 'https://vyntra.com/blog/case-study-zurich-kantonalbank-switzerland/',
  ng: 'https://ffnews.com/newsarticle/netguardians-launches-innovative-aml-solution-using-its-award-winning-ai-risk-platform/',
  sq: 'https://ibsintelligence.com/?p=546313',
  fis: 'https://www.fisglobal.com/insights/agentic-ai-slashes-aml-investigation-time-for-amalgamated-bank',
  sc: 'https://www.sc.com/en/press-release/weve-partnered-with-regulatory-technology-firm-silent-eight',
  danske: 'https://www.constellationr.com/research/danske-bank-fights-fraud-machine-learning-and-ai',
  luci: 'https://prnewswire.com/news-releases/luci-the-copilot-lucinity-unleashes-a-new-era-of-productivity-in-financial-crime-prevention-301843473.html',
  luciAward: 'https://prnewswire.com/news-releases/lucinity-wins-2023-aml-impact-award-for-best-financial-crime-investigation-and-reporting-innovation-by-datos-insights-301926185.html',
  sensa: 'https://symphonyai.com/resources/blog/financial-services/symphonyai-sensa-netreveal-unveils-trailblazing-generative-ai-driven-investigator-assistant',
  oracle: 'https://docs.oracle.com/en/cloud/saas/readiness/financial-services/2025/fccm-2511/2511-fccm-wn-f42833.htm',
  finmaFindings: 'https://www.finma.ch/en/documentation/dossier/dossier-geldwaeschereibekaempfung/geldwaeschereiaufsicht-erkenntnisse-aus-den-vor-ort-kontrollen/',
  finmaJB: 'https://www.finma.ch/en/news/2026/09/20260929-mm-enforcementverfahren/',
  finmaAmlo: 'https://www.finma.ch/en/news/2026/11/20261110-mm-gwv-finma',
  amloText: 'https://www.gkb.ch/de/Documents/Regulatorische-Unterlagen/Geldwaescherei_Verordnung_en.pdf',
  kcTm: 'https://kellerhals-carrard.ch/de/publikationen/ai-supported-transaction-monitoring',
  wolf24: 'https://wolfsberg-group.org/resources/203/202',
  fisMay: 'https://www.fisglobal.com/about-us/media-room/press-release/2026/fis-brings-agentic-ai-to-banking-with-anthropic-starting-with-financial-crimes',
  fisGA: 'https://fisglobal.gcs-web.com/news-releases/news-release-details/fis-aml-investigations-agent-now-commercially-available-help',
  verafin: 'https://ir.nasdaq.com/news-releases/news-release-details/nasdaq-verafin-announces-expansion-its-agentic-ai-workforce',
  genpact: 'https://www.prnewswire.com/news-releases/genpact-launches-banking-analyst-suite-agentic-ai-for-regulated-banking-operations-302833386.html',
  ey: 'https://www.ey.com/en_ch/insights/managed-services/rethinking-transaction-monitoring-for-aml',
  bench: 'https://truthtechnologies.com/ai-aml-investigations-benchmark/',
  finmaRisk: 'https://report.finma.ch/en/risk-monitor/2026/principal-risks/money-laundering-and-terrorist-financing',
  wolf25: 'https://wolfsberg-group.org/news/the-wolfsberg-group-publishes-its-second-statement-on-effective-monitoring-for-suspicious-activity',
};
export const URLS = U;

// [bank, url, country, what they did, approach, result, reported by]
export const banks = [
  ['Swiss private bank (unnamed)', U.ey, 'CH', 'Recalibrated complex multi-transaction scenarios with historical simulation and behavioural patterns (EY, 2026)', 'Recalibration', 'Multi-transaction alerts down to about 3% of monitored transactions', 'Consultancy'],
  ['Swiss retail and commercial bank (unnamed)', U.ey, 'CH', 'Replaced uniform thresholds across very different client segments with segment-specific thresholds, using scenario simulation (EY, 2026)', 'Recalibration by segment', 'Clearer split between productive and unproductive alerts; no figures', 'Consultancy'],
  ['PostFinance', U.pf, 'CH', 'Built a machine learning application in-house that evaluates and prioritises suspicious transactions; described as a productive introduction', 'Scoring', 'Fewer false positives expected; no figures published', 'Law firm'],
  ['Zürcher Kantonalbank', U.zkb, 'CH', 'NetGuardians behaviour-based models for payment fraud; work started April 2021, live June 2021', 'Anomaly detection (fraud, not AML)', 'About 800 false alerts a day before, up to 700 after; more fraud stopped', 'Bank, in vendor case study'],
  ['Pictet, Lombard Odier', U.ng, 'CH', 'Named as users of NetGuardians software (2022)', 'Anomaly detection', 'NetGuardians clients cut false alerts by 85% or more; not bank-specific, most likely fraud', 'Vendor'],
  ['Swissquote', U.sq, 'CH', 'Chose NetGuardians for fraud and AML monitoring across the bank and the Yuh app (2023)', 'Machine learning monitoring', 'No figures', 'Trade press'],
  ['HSBC', U.hsbc, 'UK, Hong Kong', 'Google Cloud AML AI, compared with its previous rules-based monitoring', 'Machine learning detection', '2 to 4 times more suspicious activity found, 60% fewer alerts (12 months after go-live against 12 months before)', 'Bank, on vendor blog'],
  ['DBS', U.dbs, 'Singapore', 'Kept the rules; a model scores every rule alert with an explanation, plus network analysis and one platform that records analyst feedback', 'Scoring on top of rules', 'Analysts resolve about a third more cases in the same time', 'Book excerpt (MIT Press)'],
  ['Amalgamated Bank (FIS)', U.fisGA, 'US', 'Design partner of the FIS AML Investigations Agent, built with support from Anthropic and commercially available to US banks since October 2026; it gathers data for alert triage and does not file reports itself', 'Generative AI agent', 'More than 90% less first-level alert review time, about 98% less second-level investigation time, more than 80% less time on report narratives', 'Projection by the bank'],
  ['BMO', U.fisMay, 'Canada', 'In development with the same FIS financial crimes agent, announced in May 2026', 'Generative AI agent', 'No figures', 'Vendor press release'],
  ['Standard Chartered', U.sc, 'UK, global', 'Silent Eight AI for name screening alerts since 2018; recommends true or false match with a plain-English narrative', 'Alert adjudication (screening, not transactions)', 'No figures', 'Bank'],
  ['Danske Bank', U.danske, 'Denmark', 'Machine learning models on top of the fraud rules engine', 'Scoring on top of rules (fraud)', 'False positives down 20% to 30%', 'Analyst report'],
];

// Products that already do parts of what the demo shows.
export const vendors = [
  ['FIS AML Investigations Agent', U.fisGA, 'Agent built with support from Anthropic that assembles data across systems for alert triage and drafts the case; investigators keep review, escalation and filing. Announced May 2026, available to US banks since October 2026.', 'Amalgamated Bank projects more than 90% less first-level review time; BMO in development'],
  ['Nasdaq Verafin Agentic AML Analyst', U.verafin, 'Agent that triages AML alerts the way an experienced investigator would. Announced June 2026, general availability planned for Q3 2026.', 'No figures published'],
  ['Genpact Transaction Monitoring Analyst', U.genpact, 'Coordinated agents for routine AML alert investigations, with human oversight and an audit trail. Generally available since July 2026.', 'No figures published'],
  ['Lucinity Luci', U.luci, 'Generative AI copilot on Azure OpenAI for investigation summaries and report writing.', 'Vendor case study: one investigation from 2 h 47 min to 29 min (award release by Datos Insights)'],
  ['SymphonyAI Sensa Copilot', U.sensa, 'Investigator assistant that summarises alerts and drafts report narratives.', 'Up to 70% less time on new alerts, according to initial users (vendor)'],
  ['Oracle FCCM AI Investigator', U.oracle, 'Probabilistic recommendation on each AML case (false positive or not) and generated case narratives.', 'Release notes, 2025; no figures'],
  ['NetGuardians', U.ng, 'Swiss vendor of behaviour-based fraud and AML monitoring; Swiss private banks among its users.', 'See banks above'],
  ['Google Cloud AML AI', U.hsbc, 'Machine learning risk score per customer instead of rules.', 'See HSBC above'],
];

export const lessons = [
  { title: 'FINMA on-site reviews, 2024', url: U.finmaFindings, points: [
    'Analysing transaction monitoring alerts still took too long in many cases, which can put the duty to report at risk.',
    'Some systems lacked a combination of static and dynamic criteria, which led both to missed suspicious transactions and to many false positives.',
    'Plausibility checks on higher-risk transactions were not critical enough; for cash, justifications such as “supplier payment” were accepted.',
    'FINMA expects transaction alerts and relationship risk to inform each other.',
  ] },
  { title: 'FINMA enforcement against Julius Bär, 29 Sep 2026 (not yet legally binding)', url: U.finmaJB, points: [
    'The bank did not adequately verify the origin of assets of high-risk clients over several years.',
    'It did not review negative media reports and suspicious client behaviour with enough rigour, and it breached its reporting obligations.',
    'FINMA is confiscating around CHF 10 million of profits.',
  ] },
];

export const law = [
  { ref: 'AMLA Art. 6 para. 2', text: 'The bank must clarify the background and purpose of a transaction that looks unusual. Handling a threshold alert is this clarification.' },
  { ref: 'AMLO-FINMA Art. 14', text: 'Banks define criteria for higher-risk transactions. Examples include the amount of incoming and outgoing assets (static) and significant deviations from the usual type, volume or frequency for the relationship or comparable ones (dynamic). Assets above CHF 100,000 physically brought in at the start of a relationship are always higher risk.' },
  { ref: 'AMLO-FINMA Art. 20', text: 'Banks run an IT-based system to monitor transactions, and the transactions it flags must be analysed within a reasonable time.' },
  { ref: 'AMLO-FINMA Art. 13 para. 3', text: 'A relationship with a foreign politically exposed person is always higher risk.' },
  { ref: 'Revised AMLO-FINMA', text: 'The partially revised ordinance takes effect on 1 January 2027.' },
];

export const approaches = [
  ['Generative AI copilot or agent', 'Gathers context, summarises it and drafts the rationale; the analyst edits and decides. Example: FIS at Amalgamated Bank.', 95, 'Highest fit: most analyst time goes into gathering context and writing the rationale. Risk: invented facts, so every statement must cite a record and the code must check it.'],
  ['Scoring on top of rules', 'Ranks each alert by likely risk, with an explanation. Examples: DBS, PostFinance.', 85, 'High fit: the rule stays, the queue gets smarter. Needs labelled past outcomes; a low score must never mean closing automatically.'],
  ['Profile thresholds with a bank-wide floor', 'Each client’s profile sets the threshold (amount, countries, counterparties); a bank-wide amount such as CHF 1m stays as a backstop, with a 7-day total.', 80, 'High: FINMA’s 2024 reviews found some banks lacked this combination of static and dynamic criteria. Any change in coverage needs Compliance approval and testing on history.'],
  ['RM pre-notification', 'RMs record expected large transfers in advance (a company sale, a property purchase); alerts are matched to the note automatically.', 75, 'High in private banking, where the RM often knows first. Worth asking whether the bank already does this.'],
  ['Network and entity analysis', 'Links accounts, people and companies to find hidden flows. Example: DBS.', 50, 'Medium: useful when money moves through related companies or structures.'],
  ['Machine learning instead of rules', 'A model scores activity instead of fixed rules. Example: HSBC with Google Cloud.', 25, 'Low for now: a large programme that needs much data and model validation.'],
];

export const sources = [
  ['Google Cloud: How HSBC fights money launderers with AI (2023)', U.hsbc],
  ['MIT Press excerpt on DBS (Davenport and Miller)', U.dbs],
  ['Kellerhals Carrard: PostFinance AI-supported transaction monitoring', U.pf],
  ['Kellerhals Carrard: AI-supported transaction monitoring', U.kcTm],
  ['Vyntra (NetGuardians): Zürcher Kantonalbank case study', U.zkb],
  ['FF News: NetGuardians AML solution (2022)', U.ng],
  ['IBS Intelligence: Swissquote chooses NetGuardians (2023)', U.sq],
  ['FIS: Agentic AI at Amalgamated Bank (2026)', U.fis],
  ['FIS: Agentic AI for financial crimes with Anthropic (May 2026)', U.fisMay],
  ['FIS: AML Investigations Agent commercially available (Oct 2026)', U.fisGA],
  ['Nasdaq Verafin: Agentic AML Analyst (June 2026)', U.verafin],
  ['Genpact: Transaction Monitoring Analyst (July 2026)', U.genpact],
  ['EY: Rethinking transaction monitoring for AML, Swiss cases (March 2026)', U.ey],
  ['Truth Technologies: L1 AML Bench results (Dec 2026)', U.bench],
  ['FINMA Risk Monitor 2026: money laundering', U.finmaRisk],
  ['Standard Chartered: Partnership with Silent Eight (2018)', U.sc],
  ['Constellation Research: Danske Bank', U.danske],
  ['Lucinity: Luci the Copilot (2023)', U.luci],
  ['Datos Insights award to Lucinity (2023)', U.luciAward],
  ['SymphonyAI: Sensa Copilot', U.sensa],
  ['Oracle FCCM 25.11: AI recommendations in AML cases', U.oracle],
  ['FINMA: findings from on-site AML reviews (2024)', U.finmaFindings],
  ['FINMA: enforcement proceeding against Julius Bär (2026)', U.finmaJB],
  ['FINMA: partially revised AMLO-FINMA (Nov 2026)', U.finmaAmlo],
  ['AMLO-FINMA, unofficial English translation (status 2019)', U.amloText],
  ['Wolfsberg Group: Monitoring for Suspicious Activity, Part I (2024)', U.wolf24],
  ['Wolfsberg Group: Part II, Transitioning to Innovation (2025)', U.wolf25],
];

// Milestones for the timeline view; every entry is in the sources above.
export const KINDS = {
  bank: { label: 'Bank deployment', color: '#007a53' },
  vendor: { label: 'Vendor product', color: '#a9c47f' },
  rule: { label: 'Regulator or industry body', color: '#003b5c' },
};
export const milestones = [
  { year: 2018, kind: 'bank', title: 'Standard Chartered and Silent Eight', text: 'AI that recommends true or false matches on name screening alerts.' },
  { year: 2021, kind: 'bank', title: 'Zürcher Kantonalbank goes live', text: 'Behaviour-based fraud models from NetGuardians, live in June.' },
  { year: 2022, kind: 'bank', title: 'Pictet and Lombard Odier named as users', text: 'Swiss private banks among NetGuardians clients.' },
  { year: 2023, kind: 'bank', title: 'Swissquote chooses NetGuardians', text: 'Fraud and AML monitoring, including the Yuh app.' },
  { year: 2023, kind: 'bank', title: 'HSBC results published', text: '60% fewer alerts, 2 to 4 times more suspicious activity in the UK and Hong Kong.' },
  { year: 2023, kind: 'vendor', title: 'Lucinity launches Luci', text: 'Generative AI copilot for financial crime investigations.' },
  { year: 2024, kind: 'rule', title: 'Wolfsberg Group, Part I', text: 'Banks are encouraged to move beyond traditional transaction monitoring.' },
  { year: 2024, kind: 'rule', title: 'FINMA on-site reviews', text: 'Slow alert handling; static and dynamic criteria missing; weak plausibility checks.' },
  { year: 2025, kind: 'rule', title: 'Wolfsberg Group, Part II', text: 'Three pillars: validation, model risk against crime risk, explainability.' },
  { year: 2025, kind: 'vendor', title: 'Oracle AI Investigator', text: 'Case recommendations and generated narratives for AML cases.' },
  { year: 2026, kind: 'rule', title: 'FINMA enforcement against Julius Bär', text: 'Origin of assets not verified, negative media not reviewed, reporting duty breached.' },
  { year: 2026, kind: 'vendor', title: 'FIS and Anthropic announce an AML agent', text: 'May: BMO and Amalgamated Bank in development; available to US banks from October.' },
  { year: 2026, kind: 'vendor', title: 'Nasdaq Verafin and Genpact launch AML agents', text: 'June and July: agents that triage and investigate transaction monitoring alerts.' },
  { year: 2026, kind: 'bank', title: 'Amalgamated Bank projects the effect', text: 'More than 90% less first-level review time with the FIS agent (projection).' },
  { year: 2026, kind: 'rule', title: 'FINMA Risk Monitor 2026', text: 'AI creates new laundering risks; effectiveness of transaction monitoring is a supervisory focus.' },
  { year: 2027, kind: 'rule', title: 'Revised AMLO-FINMA in force', text: 'Takes effect on 1 January 2027.' },
];

// How strong is the published evidence? Each item counted once.
export const evidence = [
  { label: 'Measured, bank figures', items: ['HSBC', 'Zürcher Kantonalbank'] },
  { label: 'Measured, book, analyst or consultancy', items: ['DBS (MIT Press)', 'Danske Bank', 'Swiss private bank (EY)'] },
  { label: 'Vendor claim', items: ['NetGuardians (85%)', 'Lucinity', 'SymphonyAI'] },
  { label: 'Projection', items: ['FIS at Amalgamated Bank'] },
  { label: 'No figures published', items: ['PostFinance', 'Swissquote', 'Standard Chartered', 'BMO', 'Nasdaq Verafin', 'Genpact'] },
];
