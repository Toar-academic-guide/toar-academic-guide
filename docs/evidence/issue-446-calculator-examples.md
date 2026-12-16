# Issue 446: illustrative 650 / 670 profiles

Approved model: Mario's 19 November Option A in issue #446. Complete existing synthetic test applicants; no forced 90/100/110 average, no invented grades or subscores. This is not a real student's result.

## Inputs and computation

- Example A is `gapApplicant(haifaContinuation)` from `src/app/api/admissions/evaluate/sekhemCalculatorGap.test.ts`, with its ignored legacy `haifaBagrutAverage:102` omitted. Eight actual subject rows, quantitative/verbal/English 115/110/120, Bagrut 2020, psychometric 2025, Hebrew-school qualification.
- Example B is `haifaQaApplicant.extraInputs` from `src/server/admissions/haifaLegacyAverage.fixture.ts`. Nine actual subject rows, sections 140/130/135, Bagrut 2020, psychometric 2024, Hebrew-school qualification. The top-level generic 91.4 is omitted.
- Only overall psychometric changes between 650 and 670. Section scores stay fixed; this is explicitly disclosed. Tests compare the copied inputs to the existing fixtures.
- The server loads the active catalogue and source freshness through the same loaders as the evaluation API, then calls the same evaluator. No published result/threshold is hand-entered. Unknown/blocked source authority cannot produce a positive outcome.
- Haifa institutional averages derive from subject records: 105.12 and 108.87. Ono's selected psychometric-only route does not use an institutional average, so no substitute is supplied.
- Displayed programmes are Haifa CS, Haifa psychology and Ono CS, only when present/listed in the active catalogue. Haifa nursing is evaluated for its FAQ, not advertised as an opening when current source authority is unavailable. Unsupported and Bagrut-only routes are not presented as opportunities caused by 650.

## Source and cycle check — 28 November 2026

- Haifa CS: https://admissions.haifa.ac.il/computer-information-science/program/3210/ — 700, waiting 680–699, math 4u90/5u75, pre-basic English, Hebrew 120 or recognized exemption. Official 2027 handbook and shipped reviewed calculation contracts identify the 2026–2027 cycle. Ofek is a separate route and is not computed here.
- Haifa psychology: https://admissions.haifa.ac.il/social-sciences/program/3268/ — 650, waiting 630–649, pre-basic English, conditional Hebrew 90→120 or exemption. Page still says registration closed; both the table and FAQ retain that limit.
- Ono CS: https://www.ono.ac.il/curriculum/computer-science-bsc/ — page expressly identifies 2026–2027 and publishes the psychometric 650 alternative. The evaluator's `estimated/pending` result remains a numeric-condition example requiring institution confirmation, not acceptance. Both fixtures also have full certificates and 5-unit mathematics above 75.

Full captures and hashes are in the external `evidence-446-current/sources` packet. Source URLs and capture diagnostics remain internal.

## Active-state and elite sanity evidence

Read-only 28 November catalogue: 430 programmes / 253 institutions. Captured production freshness: 98 fresh, 42 changed-needs-review, 6 failed and 3 blocked; none were altered.

Twenty live evaluations of the existing rich fixture at 650 and 670 used the real official adapters with captured production freshness, spaced at least 10.5 seconds apart. No MyWay production POST or proof-state transition occurred. Results:

| Programme         |                                           650 |                  670 | Interpretation                                |
| ----------------- | --------------------------------------------: | -------------------: | --------------------------------------------- |
| HUJI CS           |                          18.452321003 / 23.75 | 18.850731803 / 23.75 | Below threshold                               |
| Technion CS       |                                     83.9 / 91 |            85.4 / 91 | Below threshold                               |
| Technion EE       |                                   83.9 / 91.5 |          85.4 / 91.5 | Below threshold                               |
| HUJI medicine     |                               22.797 / 25.186 |      23.347 / 25.186 | Below; 700 psychometric minimum also unmet    |
| Technion medicine |                              Score only, 83.9 |     Score only, 85.4 | No complete eligibility proof; not an opening |
| TAU CS / EE       |   Missing official inputs / requirements only |      Same limitation | No eligibility claim                          |
| BGU CS / nursing  |                       Degraded official proof |      Same limitation | No eligibility claim                          |
| BGU psychology    | Bagrut-only 113.12 / 113, registration closed |          Same result | Excluded from 650-caused examples             |

The complete-fixture continuation replay with the active catalogue/freshness yields Haifa CS 614/718 at both overall scores (quantitative section fixed); psychology 668→683 and 677→692. These are calculation examples for the stated cycle; psychology registration is closed. Raw official responses, inputs and full results are external evidence, not fixtures substituted into runtime.

## Verification / limits

Focused tests compare all six displayed rows at both scores to direct evaluator calls (12 parity cases), ensure source-unavailable outcomes stay unknown, and check the exact existing fixture inputs. The one-time session instruction contains no student score in the URL, does not update the saved profile, preserves Bagrut input, clears incompatible old psychometric sections and is consumed once. Refresh retains the edited draft.

Local browser checks use explicit static mode: without the source DB, Haifa rows correctly withhold eligibility. Hosted database-mode numeric parity, guest prefill, exact-head CI and authoritative Preview Playwright remain required before release. Amit visual approval and the explicitly requested Samuel exact-head QA remain merge gates. No production write or source-state approval is included.

Manual QA: open `/calculator` at 1280/390, inspect example assumptions and 650/670 outcomes, expand the four FAQs, and compare the displayed cycle/closed status. Click the example CTA, choose a field and region, enter your Bagrut and confirm 650 in the psychometric field; edit it, refresh, and confirm your saved profile has not changed. No personal score should appear in the URL.
