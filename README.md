# Transactions Copilot

A working demo about **transactions that go beyond what a private banking client's profile leads the bank to expect**. Two examples: CHF 1m arrives for a client who declared CHF 400k a year, or a client pays a supplier in a country they have never dealt with. The rules in code raise the case and run the checks. A language model drafts the assessment, and code checks the draft. An analyst decides.

![Overview](docs/screenshot.png)

**Live demo:** https://transactions-copilot.vercel.app, in English and French (switch in the header, or add `?lang=fr`).

> Fictional data only. Not affiliated with any bank. Model drafts are pre-generated; everything else runs live in the browser.

## In short

1. **The threshold is the client's own profile.** Source of wealth, source of funds and expected activity set what is normal for each client: amounts, countries, counterparties. Monitoring systems already compare activity with the profile; a bank-wide amount such as CHF 1m is a backstop. The demo focuses on what happens after the alert.
2. **An alert is a question, not an accusation.** The bank must clarify the background and purpose of an unusual transaction (AMLA Art. 6 para. 2).
   - If the client's explanation is plausible and documented, the case is closed and the profile is updated.
   - If it is not, the case goes to Compliance, and to MROS if there is a reasonable suspicion (AMLA Art. 9).
3. **Banks keep their rules and add AI on top.** Models rank alerts (DBS, PostFinance) or, since 2026, agents prepare the investigation (FIS, Nasdaq Verafin, Genpact). The slow part is gathering context and writing the rationale, so that is where AI helps most.
4. **Controls make it usable.**
   - Every statement in the draft quotes the client file.
   - Code sets the minimum route.
   - People decide.
   - Start in shadow mode on past alerts.

The app opens on an overview with three cases to try and a clear split between what runs live and what is scripted. The research itself is in a separate note; the demo shows the approach working.

**Why the drafts are scripted.** Models used in a bank must be approved, so the demo shows the control layer around the model. In a bank, the model would run on infrastructure the bank has approved, and client-identifying data would never go to an external API. Connecting a model means replacing one line in `src/engine/pipeline.js` (the line that loads the draft), as long as the model returns the same fixed format.

## The trigger: a threshold per client

The profile sets the expected amount per transfer, the countries the client deals with, and documented one-off events such as a company sale or an inheritance. A case is raised when:

| Trigger | Kind | Example in the demo |
|---|---|---|
| A transfer is above the client's profile threshold | Dynamic | L. Haddad: CHF 1.8m against a profile of CHF 400k |
| A transfer goes to or comes from a country that is not in the profile | Dynamic | Meier Textil AG: CHF 180k to a supplier in Vietnam |
| A transfer, or a 7-day total, reaches the bank-wide floor of CHF 1m | Static backstop | M. Bianchi: CHF 4.5m, a documented sale instalment |

Using both kinds together follows from FINMA's 2024 on-site reviews, which found that some banks lacked a combination of static and dynamic criteria, which led both to missed cases and to many false positives (AMLO-FINMA Art. 14 names both kinds).

Every case also counts how often the client went beyond the profile in the last 12 months. There is no fixed number in law for how often that is acceptable. Each exceedance needs its own plausible, documented explanation. Repeated exceedances mean that the profile no longer describes the client: either update it with evidence, or reassess the risk class.

## What happens after an alert

```mermaid
flowchart LR
  A[Alert<br/>outside the profile<br/>or at the CHF 1m floor] --> B[Clarify<br/>background and purpose<br/>AMLA Art. 6 para. 2]
  B --> C[RM asks the client<br/>for documents]
  C --> D{Plausible and<br/>documented?}
  D -- yes --> E[Close with rationale<br/>update the KYC profile]
  D -- no, or doubts --> F[Compliance]
  F --> G[MROS report if<br/>reasonable suspicion<br/>AMLA Art. 9]
```

The copilot helps at each step:

- It gathers the client file.
- It drafts the assessment and the request to the RM.
- It proposes the profile update.
- It prepares the summary for Compliance.

People take every decision.

## What the demo shows

- **Eight fictional cases**, detected from a transaction ledger by the rules engine.
  - Two of them a single-transfer CHF 1m rule would miss: payments split just below CHF 1m, and a CHF 180k payment to a new country.
  - One it would raise although the profile already explains it: a documented sale instalment.
- **Rule checks computed in code.** Each flag is *hard* or *soft*:
  - Amount against the profile
  - Country against the profile
  - Country risk
  - Structuring just below the floor
  - New counterparty
  - Pass-through
  - Foreign PEP
  - Earlier exceedances
- **A citation gate.** Every statement in the model's draft must quote a document of the same client. In one case the draft cites a certificate of inheritance that is not in the file. The gate drops it, and the case moves from close to ask the RM.
- **A routing floor set by code.** The model may suggest a stricter route, never a looser one. A close needs a verified document for every soft flag, and closing a higher-risk relationship needs a second reviewer.
- **The client lifecycle link.** Each decision proposes what changes in the profile: expected amount, countries, a source-of-wealth addendum, or an ad hoc review.
- **A hash-chained audit log.**
- **A threshold lab.** It compares static and dynamic rules on synthetic data. I built both the data and the rules, so it **illustrates the mechanism and is not evidence** of real performance.
- **English and French.** The engine writes its checks, routes and proposals in both languages, and a test checks that both give the same outcome for every case.

What banks and vendors have published about AI in transaction monitoring is in [docs/RESEARCH.md](docs/RESEARCH.md); every figure links to its source and says who makes the claim.

## What is real and what is scripted

| Part | In this demo |
|---|---|
| Profile triggers, bank-wide floor, case grouping, rule checks | Real code, `src/engine/rules.js` |
| Routing floor, evidence rule, four-eyes | Real code, `src/engine/rules.js` |
| Citation verification | Real code, `src/engine/citations.js` |
| Lifecycle proposals | Real code, `src/engine/lifecycle.js` |
| Audit hash chain | Real code, `src/engine/audit.js` |
| Threshold lab | Real code on synthetic data, `src/engine/lab.js`; illustration only |
| Model drafts | **Pre-generated** and stored in `src/data/demo.js` (French in `demo.fr.js`) in the shape a model would return. No model is called. |
| Clients, documents, jurisdictions "E" and "H" | **Fictional**. Vietnam appears only as a country missing from a client's profile, with no risk rating. |

## Quick start

Requires Node.js 18 or later.

```bash
npm install      # only esbuild, for the single-file build
npm run dev      # http://localhost:3000
npm test         # 30 unit tests, node:test, no extra dependencies
npm run build    # dist/index.html, one self-contained file
```

`dist/index.html` opens straight from disk and can be hosted anywhere static.

- `vercel.json` makes Vercel run the tests, build, and serve `dist/`.
- GitHub Actions (`.github/workflows/ci.yml`) runs the tests and the build on every push.

## Project structure

```
src/
  engine/
    rules.js       profile triggers, bank-wide floor, checks, routing floor, four-eyes
    citations.js   citation gate
    pipeline.js    detect -> check -> draft -> verify -> route
    lifecycle.js   what a decision means for the client profile
    audit.js       hash-chained, append-only log
    lab.js         synthetic book and rule comparison (illustration)
  data/
    demo.js        fictional clients and profiles, ledger, documents, model drafts
    demo.fr.js     the same data in French
    research.js    law and public sources, re-checked 15 Dec 2026
  i18n/
    ui.js          interface text, English and French
    engine.js      sentences the engine writes, English and French
  ui/
    app.js         views, routing and language switch (no framework)
    charts.js      bars, flow, tooltips (no library)
    art.js         illustrations and small charts (SVG, no images)
    icons.js       icon set drawn for this project
  styles.css
tests/             node:test
scripts/           build and local server
docs/
  ARCHITECTURE.md  how this would run inside a bank
  RESEARCH.md      what banks, vendors and supervisors have published, with sources
```

## Design decisions

- **The profile is the threshold.** What is unusual depends on who the client is, so the main trigger is relative to each client. A bank-wide amount stays as a backstop.
- **Rules first, model second.** Amounts, dates, countries and patterns are computed in code, because they have to be exact and reproducible. The model only reads documents and writes text.
- **The model cannot lower the bar.** Its route is compared with a floor computed from the flags.
- **No source, no statement.** A quote that cannot be found in the client's own file is removed before the analyst sees it, and the removal is logged.
- **Alerts feed the profile.** Every closed alert proposes a profile update, so the same activity does not alert again and the profile stays true.

## Limitations

- This is a demo, not a monitoring system. It has no data integration, no authentication, and no persistence beyond the browser tab.
- Profile thresholds, the CHF 1m floor, the 7-day window and the 85% "just below" band are illustrative defaults. A bank would calibrate them on its own data, with Compliance.
- Sanctions screening is a separate control and is not part of this demo.
- A live model would also need:
  - validation of its output against the schema
  - handling of prompt injection hidden in documents
  - an evaluation on historical alerts

  See `docs/ARCHITECTURE.md`.

## Author

Katarzyna Mamaj. Research and build, December 2026.
