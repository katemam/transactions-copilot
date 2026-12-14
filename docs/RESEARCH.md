# Research notes

All sources were opened again on 14 December 2026. "Claimed by" says who makes the claim. Vendor and bank figures are reported as stated and have not been independently verified.

## Banks

| Bank | What the source says | What it does not say | Claimed by |
|---|---|---|---|
| [HSBC](https://cloud.google.com/blog/topics/financial-services/how-hsbc-fights-money-launderers-with-artificial-intelligence) | Google Cloud AML AI finds 2 to 4 times as much suspicious activity as the previous rules-based system, with 60% fewer alerts, comparing the 12 months after go-live with the 12 months before. Used in the UK and Hong Kong. Article dated November 2023. | No go-live date. The page does not use the word "replaced". | Bank, on vendor blog |
| [DBS](https://sg.news.yahoo.com/hitting-the-books-working-with-ai-davenport-miller-mit-press-150016191.html) | Up to 98% of rule-based alerts were false positives; an alert could take two hours or more. A model scores every rule alert with an explanation; network link analytics; one platform that records analyst feedback. Analysts resolve about a third more cases in the same time. | No figure for the reduction of false positives. | Book excerpt (Davenport and Miller, MIT Press) |
| [PostFinance](https://kellerhals-carrard.ch/en/deals/kellerhals-carrard-advises-post-finance-on-ai-supported-transaction-monitoring) | A machine learning application developed in-house evaluates and prioritises suspicious transactions. The legal advice covered FINMA expectations on governance, risk classification and data quality. | No figures, no date. | Law firm |
| [Zürcher Kantonalbank](https://vyntra.com/blog/case-study-zurich-kantonalbank-switzerland/) | NetGuardians behaviour-based fraud models; work started April 2021, live June 2021. About 800 false alerts a day before, up to 700 after; more fraud cases stopped. | This is fraud prevention, not AML. | Bank, in vendor case study |
| [Pictet, Lombard Odier](https://ffnews.com/newsarticle/netguardians-launches-innovative-aml-solution-using-its-award-winning-ai-risk-platform/) | Named as NetGuardians users. NetGuardians clients cut false alerts by 85% or more. Article dated November 2022. | The 85% figure is not specific to these banks, and the article does not say whether it refers to fraud or AML. | Vendor |
| [Swissquote](https://ibsintelligence.com/?p=546313) | Chose NetGuardians for fraud and AML monitoring across the bank and the Yuh app. May 2023. | No figures. | Trade press |
| [Amalgamated Bank (FIS)](https://www.fisglobal.com/insights/agentic-ai-slashes-aml-investigation-time-for-amalgamated-bank) | First bank to deploy the FIS AML Investigations Agent, built with support from Anthropic. It projects more than 90% less first-level review time; the key takeaways say up to 98%. The agent does not file reports or replace investigators. November 2026. | No measured results yet. | Projection |
| [Standard Chartered](https://www.sc.com/en/press-release/weve-partnered-with-regulatory-technology-firm-silent-eight) | Silent Eight AI for name screening alerts since 2018. It recommends true or false matches with a plain-English narrative. | Not transaction monitoring; no figures. | Bank |
| [Danske Bank](https://www.constellationr.com/research/danske-bank-fights-fraud-machine-learning-and-ai) | Machine learning ensemble models on top of the fraud rules engine cut false positives by 20% to 30%. | Fraud, not AML. The rest of the report is behind a paywall. | Analyst report |

## Products

| Product | What the source says | Claimed by |
|---|---|---|
| [Lucinity Luci](https://prnewswire.com/news-releases/luci-the-copilot-lucinity-unleashes-a-new-era-of-productivity-in-financial-crime-prevention-301843473.html) | Generative AI copilot on Azure OpenAI, launched June 2023; customer trials with Arion Bank and Currencycloud. A [Datos Insights award release](https://prnewswire.com/news-releases/lucinity-wins-2023-aml-impact-award-for-best-financial-crime-investigation-and-reporting-innovation-by-datos-insights-301926185.html) cites a case study: from 2 h 47 min to 29 min per investigation. | Vendor |
| [SymphonyAI Sensa Copilot](https://symphonyai.com/resources/blog/financial-services/symphonyai-sensa-netreveal-unveils-trailblazing-generative-ai-driven-investigator-assistant) | Investigator assistant; up to 70% less time on new alerts according to initial users. | Vendor |
| [Oracle FCCM AI Investigator](https://docs.oracle.com/en/cloud/saas/readiness/financial-services/2025/fccm-2511/2511-fccm-wn-f42833.htm) | Probabilistic recommendation per AML case and generated narratives (release 25.11). | Vendor documentation |

## Regulation and supervision

- **AMLA Art. 6 para. 2.** The background and purpose of unusual transactions must be clarified.
- **AMLO-FINMA Art. 14.** Banks set criteria for higher-risk transactions, for example the amount of assets and significant deviations from the usual type, volume or frequency. Assets above CHF 100,000 physically brought in at the start of a relationship are always higher risk. [English translation, status 2019](https://www.gkb.ch/de/Documents/Regulatorische-Unterlagen/Geldwaescherei_Verordnung_en.pdf); check the current text on fedlex.admin.ch.
- **AMLO-FINMA Art. 20.** Monitoring must use an IT-based system, and flagged transactions must be analysed within a reasonable time.
- **AMLO-FINMA Art. 13 para. 3.** A relationship with a foreign PEP is always higher risk.
- **[FINMA findings from 2024 on-site reviews](https://www.finma.ch/en/documentation/dossier/dossier-geldwaeschereibekaempfung/geldwaeschereiaufsicht-erkenntnisse-aus-den-vor-ort-kontrollen/):**
  - Alert analysis was often too slow.
  - Some systems lacked a combination of static and dynamic criteria.
  - Plausibility checks were not critical enough.
  - FINMA expects transaction alerts and relationship risk to inform each other.
- **[FINMA enforcement against Julius Bär](https://www.finma.ch/en/news/2026/09/20260929-mm-enforcementverfahren/)** (29 Sep 2026, not yet legally binding):
  - The bank did not adequately verify the origin of assets.
  - It did not review negative media rigorously enough.
  - It breached its reporting obligations.
  - FINMA is confiscating around CHF 10 million of profits.
- **[Partially revised AMLO-FINMA](https://www.finma.ch/en/news/2026/11/20261110-mm-gwv-finma)** takes effect on 1 January 2027.
- **Wolfsberg Group.** The [2024 statement](https://wolfsberg-group.org/resources/203/202) encourages banks to move beyond traditional transaction monitoring. The [2025 Part II](https://wolfsberg-group.org/news/the-wolfsberg-group-publishes-its-second-statement-on-effective-monitoring-for-suspicious-activity) sets three pillars: transition and validation, balancing model risk with financial crime risk, and explainability.

## Corrections made while re-checking

- HSBC: the figures cover the UK and Hong Kong and compare against the previous rules-based system. The earlier wording "replaced rules" and "piloted 2021" was not supported by the source and was removed.
- Zürcher Kantonalbank: the source does give figures (about 800 false alerts a day before, up to 700 after). The earlier wording "no figure given" was wrong.
- Standard Chartered: Silent Eight is used for name screening, not transaction monitoring. This is now stated.
- NetGuardians 85%: the figure is marked as vendor-wide and most likely fraud.
