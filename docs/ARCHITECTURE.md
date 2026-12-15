# Architecture

How the pattern in this demo would run inside a private bank, and why each part is there.

## Principles

1. **The existing transaction monitoring system stays.** The copilot handles what that system raises; it does not replace detection.
2. **Code decides what is checked; the model only reads and writes.** Every number, date, limit and pattern comes from code.
3. **The model cannot lower the bar.** A routing floor from the rules limits what the model may suggest.
4. **Every statement has a source.** Quotes are verified against the client file before display.
5. **A person decides.** No case is closed and no report is filed by the system.
6. **Client data stays on approved infrastructure.** Client-identifying data never goes to an external API.

## Triggers

| Trigger | Source | Kind |
|---|---|---|
| Transfer above the client's expected amount per transfer | KYC profile (expected activity, SoW and SoF) | Dynamic |
| Counterparty country not in the client's expected countries | KYC profile | Dynamic |
| Transfer, or a 7-day total, at or above a bank-wide floor such as CHF 1m | Bank policy | Static backstop |

Documented one-off events in the profile, such as a company sale with a known amount, count as inside the profile. Earlier exceedances in the last 12 months are counted for every case. Two or more mean that the profile no longer describes the client, and the case proposes an update or an ad hoc review.

## Components

```mermaid
flowchart TB
  TM[Transaction monitoring<br/>existing rules engine] -->|alert event| ORCH[Case orchestrator]
  subgraph Read-only context
    CB[Core banking<br/>transactions]
    KYC[KYC / client lifecycle system<br/>profile, SoW, SoF, risk class]
    DMS[Document management<br/>contracts, forms, letters]
    CRM[CRM<br/>RM notes]
  end
  ORCH --> CTX[Context service]
  CTX --> CB & KYC & DMS & CRM
  ORCH --> RULES[Rules and policy<br/>checks, floor, four-eyes]
  ORCH --> LLM[Approved model<br/>structured output]
  LLM --> GATE[Gates<br/>schema, citations, route]
  RULES --> GATE
  GATE --> UI[Case UI<br/>analyst, RM, second reviewer]
  UI --> AUDIT[(Audit store<br/>insert-only, hash-chained)]
  UI --> LIFE[Lifecycle actions<br/>profile update, ad hoc review]
  LIFE --> KYC
```

| Component | Responsibility | Notes |
|---|---|---|
| Case orchestrator | Groups alerts of one client within a window into one case, runs the steps in order, retries safely | Idempotent per alert id |
| Context service | Fetches the transactions, the profile, the documents and the RM notes the case needs | Read-only service account, least privilege, only the client in the case |
| Rules and policy | Profile triggers, checks, hard and soft flags, routing floor, evidence rule, four-eyes | Versioned like code; each change approved by Compliance and tested on history |
| Approved model | Reads the context and returns a draft, a proposed route and citations | Runs on infrastructure the bank has approved; no client-identifying data to external APIs and none used for training |
| Gates | Validate the output schema, verify each quote, apply the floor | A failed gate never blocks the analyst; it removes the bad part and logs why |
| Case UI | Shows checks, draft, sources and decision buttons | The analyst can edit the rationale; edits are logged |
| Audit store | Every step, every input version, every decision | Insert-only table, no update or delete grants; hash chain as a second control |
| Lifecycle actions | Suggest profile updates (expected amount, countries, one-offs), ad hoc reviews, risk reclassification | Proposals to the RM and the KYC owner, never automatic changes. RM pre-notifications of expected large transfers can be matched here too |

## Model output contract

The model returns JSON only, validated against a schema before anything else happens:

```json
{
  "assessment": "string, max 1200 characters",
  "proposedRoute": "close | ask | esc",
  "citations": [
    { "docId": "string", "quote": "exact text from the document", "mitigates": ["deviation"], "supports": [] }
  ],
  "rmRequest": "string, required when proposedRoute is ask"
}
```

- There are no numeric fields. The model never produces an amount the analyst might copy.
- `mitigates` says which soft flag a quote explains. A close is only allowed when every soft flag has at least one verified mitigating quote.
- If the output does not match the schema, it is retried once. If it fails again, the case shows the checks without a draft.

## Routing policy

| Situation | Floor |
|---|---|
| Any hard flag: pass-through, structuring, high-risk jurisdiction | Escalate |
| Foreign PEP relationship with any other flag | Escalate |
| Only soft flags: amount above the profile, country not in the profile, new counterparty, enhanced-risk jurisdiction | Close only if every soft flag is explained by a verified document, otherwise ask the RM |
| No flags | Close |

The final route is the stricter of the model's route and the floor. Closing a higher-risk relationship needs a second reviewer.

## Security

- **Documents are data, not instructions.** Text inside a client document that tries to steer the model ("ignore previous instructions") has no effect on the floor, because the floor is computed without the model. The citation gate also limits what the model can claim.
- **Quotes, not authenticity.** The citation gate proves that a quoted document is in the client file, not that the document is genuine. Checking originals stays with the RM and the analyst.
- **Minimal context.** Only the documents of the client in the case are sent, and only the fields the step needs.
- **Separate identities.** The analyst and the second reviewer must be different users; the system checks this, not the UI.
- **No outbound calls** other than to the approved model endpoint.

## Evaluation before any rollout

1. **Shadow mode** on anonymised historical alerts. The copilot runs, nobody sees it, and its route is compared with what analysts actually decided.
2. **Metrics:**
   - Missed escalations, meaning cases analysts escalated but the copilot would have closed. This must be zero.
   - Citation drop rate and schema failure rate.
   - Handling time per case.
   - Share of drafts accepted with small edits.
   - Second-reviewer rejection rate.
3. **Assisted mode.** Analysts see the drafts in a pilot team, and both shadow and assisted metrics are reported to Compliance.
4. **Model change control.** A new model version goes through the same historical set before it replaces the old one.

## Governance

- The use case is recorded in the bank's AI inventory and risk-classified, as FINMA describes in Guidance 08/2024 on governance and risk management when using AI.
- Rules and thresholds belong to Compliance; the copilot's code belongs to the engineering team; each change has an owner and an approval.
- The rationale an analyst saves is what auditors and FINMA read, so it must stand on its own with its sources.

## What this demo leaves out

Sanctions screening (a separate control), integrations, authentication, persistence, a live model, schema validation of live output, prompt-injection tests, load handling and monitoring of the service itself.
