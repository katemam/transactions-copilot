// Public sources, re-checked on 15 Dec 2026. "Reported by" says who makes the
// claim: bank, vendor, law firm, analyst or projection.

const U = {
  hsbc: 'https://cloud.google.com/blog/topics/financial-services/how-hsbc-fights-money-launderers-with-artificial-intelligence',
  dbs: 'https://sg.news.yahoo.com/hitting-the-books-working-with-ai-davenport-miller-mit-press-150016191.html',
  pf: 'https://kellerhals-carrard.ch/en/deals/kellerhals-carrard-advises-post-finance-on-ai-supported-transaction-monitoring',
  zkb: 'https://vyntra.com/blog/case-study-zurich-kantonalbank-switzerland/',
  fis: 'https://www.fisglobal.com/insights/agentic-ai-slashes-aml-investigation-time-for-amalgamated-bank',
  finmaFindings: 'https://www.finma.ch/en/documentation/dossier/dossier-geldwaeschereibekaempfung/geldwaeschereiaufsicht-erkenntnisse-aus-den-vor-ort-kontrollen/',
  finmaJB: 'https://www.finma.ch/en/news/2026/09/20260929-mm-enforcementverfahren/',
  finmaAmlo: 'https://www.finma.ch/en/news/2026/11/20261110-mm-gwv-finma',
  amloText: 'https://www.gkb.ch/de/Documents/Regulatorische-Unterlagen/Geldwaescherei_Verordnung_en.pdf',
  wolf24: 'https://wolfsberg-group.org/resources/203/202',
  fisMay: 'https://www.fisglobal.com/about-us/media-room/press-release/2026/fis-brings-agentic-ai-to-banking-with-anthropic-starting-with-financial-crimes',
  fisGA: 'https://fisglobal.gcs-web.com/news-releases/news-release-details/fis-aml-investigations-agent-now-commercially-available-help',
  verafin: 'https://ir.nasdaq.com/news-releases/news-release-details/nasdaq-verafin-announces-expansion-its-agentic-ai-workforce',
  genpact: 'https://www.prnewswire.com/news-releases/genpact-launches-banking-analyst-suite-agentic-ai-for-regulated-banking-operations-302833386.html',
  ey: 'https://www.ey.com/en_ch/insights/managed-services/rethinking-transaction-monitoring-for-aml',
  bench: 'https://truthtechnologies.com/ai-aml-investigations-benchmark/',
  ubsKyc: 'https://insights.economistenterprise.com/technology-innovation/enterprise-ai-in-action/how-ubs-is-rewiring-for-the-age-of-ai',
  ubsQ3: 'https://aiweekly.co/alerts/ubs-reports-12700-employee-ai-agents-608-live-use-cases',
  ubsFincen: 'https://www.amlintelligence.com/2026/08/breaking-ubs-fined-record-125m-by-fincen-over-willful-aml-breaches/',
  santander: 'https://www.santander.com/en/stories/santander-turns-its-ai-first-strategy-into-measurable-impact-and-extends-ai-access-to-all-185000-employees',
  coba: 'https://www.commerzbank.de/group/newsroom/press-releases/commerzbank-reports-strong-first-quarter.html',
  cobaQ1: 'https://investor-relations.commerzbank.com/media/document/f8905793-ff1c-4abb-9fd1-ef58ffbf8441/assets/2026_Q1_Analyst_Presentation_incl_MREL.pdf',
  bmo: 'https://www.bankingnewsai.com/banks/bmo-group',
  ing: 'https://vpr.hkma.gov.hk/statics/assets/doc/100155/ar_25/ar_25_eng.pdf',
  absa: 'https://www.businesswire.com/news/home/20240705546689/en/SymphonyAI-and-Absa-Group-Recognized-as-ICA-Compliance-Awards-2024-Technology-Partner-of-the-Year-for-Predictive-and-Generative-AI-SaaS-Innovations',
  finmaAI: 'https://www.finma.ch/en/news/2024/12/20241218-mm-finma-am-08-24/',
  finmaRisk: 'https://report.finma.ch/en/risk-monitor/2026/principal-risks/money-laundering-and-terrorist-financing',
  wolf25: 'https://wolfsberg-group.org/news/the-wolfsberg-group-publishes-its-second-statement-on-effective-monitoring-for-suspicious-activity',
};
export const URLS = U;

// [bank, url, country, what they did, approach, result, reported by]
export const banks = [
  ['UBS', U.ubsKyc, 'CH, global', '608 AI use cases in production by October 2026; in KYC, AI filters out false negative-news alerts caused by people sharing a name. Nothing published on AI in transaction monitoring', 'Generative AI across the bank', 'No published figures for transaction alerts', 'Bank, in earnings release and press'],
  ['Swiss private bank (unnamed)', U.ey, 'CH', 'Recalibrated complex multi-transaction scenarios with historical simulation and behavioural patterns (EY, 2026)', 'Recalibration', 'Multi-transaction alerts down to about 3% of monitored transactions', 'Consultancy'],
  ['Swiss retail and commercial bank (unnamed)', U.ey, 'CH', 'Replaced uniform thresholds across very different client segments with segment-specific thresholds, using scenario simulation (EY, 2026)', 'Recalibration by segment', 'Clearer split between productive and unproductive alerts; no figures', 'Consultancy'],
  ['PostFinance', U.pf, 'CH', 'Built a machine learning application in-house that evaluates and prioritises suspicious transactions; described as a productive introduction', 'Scoring', 'Fewer false positives expected; no figures published', 'Law firm'],
  ['Zürcher Kantonalbank', U.zkb, 'CH', 'NetGuardians behaviour-based models for payment fraud; work started April 2021, live June 2021', 'Anomaly detection (fraud, not AML)', 'From about 800 false alerts a day to up to 700, while screening more transactions and stopping more fraud', 'Bank, in vendor case study'],
  ['HSBC', U.hsbc, 'UK, Hong Kong', 'Google Cloud AML AI, compared with its previous rules-based monitoring', 'Machine learning detection', '2 to 4 times more suspicious activity found, 60% fewer alerts (12 months after go-live against 12 months before)', 'Bank, on vendor blog'],
  ['DBS', U.dbs, 'Singapore', 'Kept the rules; a model scores every rule alert with an explanation, plus network analysis and one platform that records analyst feedback', 'Scoring on top of rules', 'Analysts resolve about a third more cases in the same time', 'Book excerpt (MIT Press)'],
  ['Amalgamated Bank (FIS)', U.fisGA, 'US', 'Design partner of the FIS AML Investigations Agent, built with support from Anthropic and commercially available to US banks since October 2026; it gathers data for alert triage and does not file reports itself', 'Generative AI agent', 'More than 90% less first-level alert review time, about 98% less second-level investigation time, more than 80% less time on report narratives', 'Projection by the bank'],
  ['BMO', U.bmo, 'Canada', 'AI triage of AML alerts and AI search of negative media; also among the first users of the FIS agent', 'Scoring and search', 'False AML alerts down about 10%; negative-media searches from about 180 to 20 minutes', 'Bank, at investor day (March 2026)'],
  ['Santander (Openbank)', U.santander, 'Spain', 'AI models work through the AML alerts of its digital bank Openbank', 'Models on alerts', 'About 100,000 alerts a year; investigations that took hours now take minutes', 'Bank (June 2026)'],
  ['Commerzbank', U.cobaQ1, 'Germany', 'Hawk AI model on top of its rules to generate monitoring alerts, live in 2026; agentic AI in transaction monitoring tested as a proof of concept', 'Scoring on top of rules; agents', 'Proof of concept: processing time about 60% shorter; no figures for the live model', 'Bank, in results presentation (May 2026)'],
  ['ING', U.ing, 'Netherlands', 'A second-level analytics model in transaction monitoring and a risk model for due diligence, live in Belgium, the Netherlands, Romania and Australia', 'Scoring', 'No figures for alerts', 'Bank, annual report 2025'],
  ['Absa', U.absa, 'South Africa', 'Tested SymphonyAI models against its rules on two years of masked data, then decided to roll them out', 'Machine learning detection', 'Test: 77% fewer false-positive alerts, while still catching every case the rules had reported', 'Bank and vendor (2024)'],
];

// AI agents for alert investigation launched in 2026.
export const vendors = [
  ['FIS AML Investigations Agent', U.fisGA, 'Agent built with support from Anthropic that assembles data across systems for alert triage and drafts the case; investigators keep review, escalation and filing. Announced May 2026, available to US banks since October 2026.', 'Amalgamated Bank projects more than 90% less first-level review time; BMO in development'],
  ['Nasdaq Verafin Agentic AML Analyst', U.verafin, 'Agent that triages AML alerts the way an experienced investigator would. Announced June 2026, general availability planned for Q3 2026.', 'No figures published'],
  ['Genpact Transaction Monitoring Analyst', U.genpact, 'Coordinated agents for routine AML alert investigations, with human oversight and an audit trail. Generally available since July 2026.', 'No figures published'],
];


export const law = [
  { ref: 'AMLA Art. 6 para. 2', text: 'The bank must clarify the background and purpose of a transaction that looks unusual. Handling a threshold alert is this clarification.' },
  { ref: 'AMLO-FINMA Art. 14', text: 'Banks define criteria for higher-risk transactions. Examples include the amount of incoming and outgoing assets (static) and significant deviations from the usual type, volume or frequency for the relationship or comparable ones (dynamic). Assets above CHF 100,000 physically brought in at the start of a relationship are always higher risk.' },
  { ref: 'AMLO-FINMA Art. 20', text: 'Banks run an IT-based system to monitor transactions, and the transactions it flags must be analysed within a reasonable time.' },
  { ref: 'AMLO-FINMA Art. 13 para. 3', text: 'A relationship with a foreign politically exposed person is always higher risk.' },
  { ref: 'Revised AMLO-FINMA', text: 'The partially revised ordinance takes effect on 1 January 2027.' },
];


export const sources = [
  ['Google Cloud: How HSBC fights money launderers with AI (2023)', U.hsbc],
  ['MIT Press excerpt on DBS (Davenport and Miller)', U.dbs],
  ['Kellerhals Carrard: PostFinance AI-supported transaction monitoring', U.pf],
  ['Vyntra (NetGuardians): Zürcher Kantonalbank case study', U.zkb],
  ['FIS: Agentic AI at Amalgamated Bank (2026)', U.fis],
  ['FIS: Agentic AI for financial crimes with Anthropic (May 2026)', U.fisMay],
  ['FIS: AML Investigations Agent commercially available (Oct 2026)', U.fisGA],
  ['Nasdaq Verafin: Agentic AML Analyst (June 2026)', U.verafin],
  ['Genpact: Transaction Monitoring Analyst (July 2026)', U.genpact],
  ['EY: Rethinking transaction monitoring for AML, Swiss cases (March 2026)', U.ey],
  ['Truth Technologies: L1 AML Bench results (Dec 2026)', U.bench],
  ['FINMA Risk Monitor 2026: money laundering', U.finmaRisk],
  ['FINMA Guidance 08/2024: governance and risk management when using AI', U.finmaAI],
  ['Banco Santander: AI-first strategy, measurable impact (June 2026)', U.santander],
  ['Commerzbank: Q1 2026 analyst presentation', U.cobaQ1],
  ['BankingNewsAI: BMO AI strategy (investor day, March 2026)', U.bmo],
  ['ING: Annual Report 2025', U.ing],
  ['Business Wire: SymphonyAI and Absa, ICA Compliance Awards 2024', U.absa],
  ['Economist Impact: How UBS is rewiring for the age of AI (2026)', U.ubsKyc],
  ['AI Weekly: UBS reports 608 live AI use cases (Q3 2026)', U.ubsQ3],
  ['AML Intelligence: FinCEN fines UBS Financial Services USD 125m (Aug 2026)', U.ubsFincen],
  ['FINMA: findings from on-site AML reviews (2024)', U.finmaFindings],
  ['FINMA: enforcement proceeding against Julius Bär (2026)', U.finmaJB],
  ['FINMA: partially revised AMLO-FINMA (Nov 2026)', U.finmaAmlo],
  ['AMLO-FINMA, unofficial English translation (status 2019)', U.amloText],
  ['Wolfsberg Group: Monitoring for Suspicious Activity, Part I (2024)', U.wolf24],
  ['Wolfsberg Group: Part II, Transitioning to Innovation (2025)', U.wolf25],
];
