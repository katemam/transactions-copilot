# Research notes

Sources behind the demo and the research note, re-checked on 15 December 2026. "Claimed by" says who makes the claim. Bank and vendor figures are reported as stated and have not been verified independently.

## Banks

| Bank | What the source says | Claimed by |
|---|---|---|
| [Amalgamated Bank](https://fisglobal.gcs-web.com/news-releases/news-release-details/fis-aml-investigations-agent-now-commercially-available-help) | Design partner of the FIS AML Investigations Agent, built with support from Anthropic and available to US banks since October 2026. It gathers data for alert triage and does not file reports. The bank projects more than 90% less first-level review time, about 98% less second-level investigation time and more than 80% less time on report narratives. | Projection by the bank |
| [BMO](https://www.fisglobal.com/about-us/media-room/press-release/2026/fis-brings-agentic-ai-to-banking-with-anthropic-starting-with-financial-crimes) | In development with the same FIS agent, announced May 2026. No figures. | Vendor press release |
| [Santander (Openbank)](https://www.santander.com/en/stories/santander-turns-its-ai-first-strategy-into-measurable-impact-and-extends-ai-access-to-all-185000-employees) | AI models work through about 100,000 AML alerts a year at its digital bank Openbank; investigations that took hours now take minutes (June 2026). | Bank |
| [Commerzbank](https://investor-relations.commerzbank.com/media/document/f8905793-ff1c-4abb-9fd1-ef58ffbf8441/assets/2026_Q1_Analyst_Presentation_incl_MREL.pdf) | Hawk AI model on top of its rules to generate monitoring alerts, live in 2026. A proof of concept with agentic AI in transaction monitoring cut processing time by about 60%. No figures for the live model. | Bank, results presentation |
| [BMO](https://www.bankingnewsai.com/banks/bmo-group) | AI triage of AML alerts: false alerts down about 10%; negative-media searches from about 180 to 20 minutes (investor day, March 2026). Also among the first users of the FIS agent. | Bank, as reported |
| [ING](https://vpr.hkma.gov.hk/statics/assets/doc/100155/ar_25/ar_25_eng.pdf) | A second-level analytics model in transaction monitoring and a due-diligence risk model, live in Belgium, the Netherlands, Romania and Australia. No figures for alerts. | Bank, annual report 2025 |
| [Absa](https://www.businesswire.com/news/home/20240705546689/en/SymphonyAI-and-Absa-Group-Recognized-as-ICA-Compliance-Awards-2024-Technology-Partner-of-the-Year-for-Predictive-and-Generative-AI-SaaS-Innovations) | Tested SymphonyAI models against its rules on two years of masked data: 77% fewer false-positive alerts while still catching every case the rules had reported; decided to roll out (2024). | Bank and vendor |
| [HSBC](https://cloud.google.com/blog/topics/financial-services/how-hsbc-fights-money-launderers-with-artificial-intelligence) | Google Cloud AML AI against the previous rules-based system, UK and Hong Kong: 60% fewer alerts, 2 to 4 times more suspicious activity found, 12 months after go-live against 12 months before (November 2023). | Bank, on vendor blog |
| [DBS](https://sg.news.yahoo.com/hitting-the-books-working-with-ai-davenport-miller-mit-press-150016191.html) | Up to 98% of rule alerts were false positives and one alert could take two hours or more. The rules stayed; a model scores every alert with an explanation. Analysts resolve about a third more cases in the same time. | Book excerpt (MIT Press) |
| [Two unnamed Swiss banks (EY)](https://www.ey.com/en_ch/insights/managed-services/rethinking-transaction-monitoring-for-aml) | A private bank recalibrated multi-transaction scenarios; those alerts fell to about 3% of monitored transactions. A retail and commercial bank replaced uniform thresholds with thresholds per client segment; no figures. March 2026. | Consultancy |
| [UBS](https://insights.economistenterprise.com/technology-innovation/enterprise-ai-in-action/how-ubs-is-rewiring-for-the-age-of-ai) | In KYC, AI filters out false-positive negative-news alerts caused by people sharing a name. [608 AI use cases in production](https://aiweekly.co/alerts/ubs-reports-12700-employee-ai-agents-608-live-use-cases) by Q3 2026. No AI in transaction monitoring described in public. | Bank, in earnings release and press |
| [PostFinance](https://kellerhals-carrard.ch/en/deals/kellerhals-carrard-advises-post-finance-on-ai-supported-transaction-monitoring) | In-house machine learning that evaluates and prioritises suspicious transactions. No figures. | Law firm |
| [Zürcher Kantonalbank](https://vyntra.com/blog/case-study-zurich-kantonalbank-switzerland/) | NetGuardians models for payment fraud (not AML), live June 2021: from about 800 false alerts a day to up to 700, while screening more transactions. | Bank, in vendor case study |

## AI agents for alert investigation (2026)

| Product | What it does | Evidence |
|---|---|---|
| [FIS AML Investigations Agent](https://www.fisglobal.com/about-us/media-room/press-release/2026/fis-brings-agentic-ai-to-banking-with-anthropic-starting-with-financial-crimes) | Assembles data across systems and drafts the case; investigators keep review, escalation and filing | Amalgamated projection above |
| [Nasdaq Verafin Agentic AML Analyst](https://ir.nasdaq.com/news-releases/news-release-details/nasdaq-verafin-announces-expansion-its-agentic-ai-workforce) | Triages AML alerts; announced June 2026 | No figures |
| [Genpact Transaction Monitoring Analyst](https://www.prnewswire.com/news-releases/genpact-launches-banking-analyst-suite-agentic-ai-for-regulated-banking-operations-302833386.html) | Coordinated agents for routine alert investigations, with an audit trail; available since July 2026 | No figures |

A [December 2026 benchmark](https://truthtechnologies.com/ai-aml-investigations-benchmark/) gave 14 general-purpose models 79 real, anonymised first-level alerts. The best model passed 43%; the models matched the analyst's escalation decision in 65% of attempts, but only 28% also met the documentation standard. A vendor of AML agents set and graded it.

## Law and supervision

- **AMLA Art. 6 para. 2.** The background and purpose of an unusual transaction must be clarified.
- **AMLO-FINMA Art. 14.** Banks set criteria for higher-risk transactions, static (such as the amount) and dynamic (deviations from the usual type, volume or frequency). [English translation, status 2019](https://www.gkb.ch/de/Documents/Regulatorische-Unterlagen/Geldwaescherei_Verordnung_en.pdf); check the current text on fedlex.admin.ch.
- **AMLO-FINMA Art. 20.** Monitoring runs on an IT system, and flagged transactions are analysed within a reasonable time.
- **AMLO-FINMA Art. 13 para. 3.** A relationship with a foreign PEP is always higher risk.
- **[FINMA on-site reviews, 2024](https://www.finma.ch/en/documentation/dossier/dossier-geldwaeschereibekaempfung/geldwaeschereiaufsicht-erkenntnisse-aus-den-vor-ort-kontrollen/).** Alert analysis was often too slow, some systems lacked a mix of static and dynamic criteria, and plausibility checks were not critical enough.
- **[FINMA Guidance 08/2024](https://www.finma.ch/en/news/2024/12/20241218-mm-finma-am-08-24/).** Governance for AI: inventory, risk classification, data quality, testing, explainability and independent review.
- **[FINMA Risk Monitor 2026](https://report.finma.ch/en/risk-monitor/2026/principal-risks/money-laundering-and-terrorist-financing).** AI creates new laundering risks; how well transaction monitoring works is a supervisory focus.
- **[FINMA against Julius Bär](https://www.finma.ch/en/news/2026/09/20260929-mm-enforcementverfahren/)**, 29 September 2026, not yet legally binding: origin of assets not verified, negative media not reviewed with enough rigour, reporting duty breached.
- **[FinCEN against UBS Financial Services](https://www.amlintelligence.com/2026/08/breaking-ubs-fined-record-125m-by-fincen-over-willful-aml-breaches/)** (US broker-dealer), August 2026: USD 125m for over 50,000 FX wires left without proper monitoring, a gap first fined in 2018.
- **[Revised AMLO-FINMA](https://www.finma.ch/en/news/2026/11/20261110-mm-gwv-finma)** takes effect on 1 January 2027.
- **Wolfsberg Group.** [Part I (2024)](https://wolfsberg-group.org/resources/203/202) and [Part II (2025)](https://wolfsberg-group.org/news/the-wolfsberg-group-publishes-its-second-statement-on-effective-monitoring-for-suspicious-activity) on moving beyond traditional transaction monitoring, with validation, model risk and explainability.
