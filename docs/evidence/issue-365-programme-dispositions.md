# Issue 365: approved programme dispositions

Decision: [19 November approval](https://github.com/Toar-academic-guide/toar-academic-guide/issues/365#issuecomment-7002028329). Implementation follows the seven approved rows. PR417 already delivered count wording, supported-only calculator claims and Colman information-systems discovery.

## Bezalel: a specific qualification, with the existing URL retained

`bezalel_graphic_design` now describes Visual Communication (B.Des.), four years, rather than a broad art/design institution. Its ID, saved references and enquiry pair remain intact. The subject mapping is `visual_comm`; it is not added to `graphic_design`.

Primary sources checked 28 November 2026:

- [Hebrew programme page](https://www.bezalel.ac.il/academics/bachelor_degree/viscom): four-year programme. HTTP200.
- [English degree page](https://www.bezalel.ac.il/en/academics/bachelor_degree/viscom): explicit Visual Communication B.Des. HTTP200 in ordinary Chromium.
- [Registration requirements](https://openday.bezalel.ac.il/registration-process/): ordinary Chromium HTTP200; expanded Bagrut, language and entrance-exam panels. Direct HTTP extraction redirected repeatedly, so it was not treated as evidence of missing content.
- [Current entrance PDF](https://openday.bezalel.ac.il/wp-content/uploads/2023/01/registrationprogress.pdf): HTTP200. All four pages rendered; cover identifies 2027–28, page4 specifies visual communication's physical portfolio of5–10 works, home exercise, practical tests and personal interview. Digital works use the applicant's laptop/tablet. Exam3or4February2027 by invitation; changes possible.

The copy preserves Bagrut/equivalent alternatives, English basic85/committee exception/exemption before year3, and Hebrew100/exemption/conditional completion by endyear1. It removes unrelated landscape-architecture and visual/material-culture rules. No admission cutoff or calculator formula is introduced. The old generic homepage is no longer labelled as an official calculator; internal English import diagnostics and legacy inferred facts are removed from this specific presentation.

Captured source files and hashes are in the external `evidence-365-current/sources` packet; registration and supporting-source hashes are retained in the reviewed data. The source-check date is internal data, not a new visible citation line.

Both static catalogue and stale database rows receive the same bounded correction. The generated institution-name spelling is reconciled with the existing Bezalel identity before replacing its details. No production SQL or seed was executed; stored source rows remain unchanged until a separately approved publication.

## Other six dispositions

These already hold on main; focused positive and negative assertions retain them:

| ID                         | Accepted placement                                                                                      |
| -------------------------- | ------------------------------------------------------------------------------------------------------- |
| `beit_berl_graphic_design` | Not in graphic-design or visual-communication hubs. Specific art-teaching reconciliation belongs to369. |
| `tiltan_graphic_design`    | Neither design hub; no new award or Israeli recognition claim.                                          |
| `danon_culinary`           | No second culinary-arts hub card; keep `danon_culinary_arts` PRO.                                       |
| `reichman_infosystems`     | Not in information-systems hub; no substitute degree.                                                   |
| `hackeru_cs`               | Not in academic CS hub; existing vocational record stays reachable.                                     |
| `reidman_medicine`         | Complementary-medicine hub, never MD medicine.                                                          |

Old URLs remain addressable. No rows are deleted. The Bezalel institution gains the specific degree card while retaining all four existing programme links. Count wording and calculator-capability policy are unchanged.

## Verification and release

Focused tests cover the specific degree, unchanged ID, four-year credential, stale-DB serialization, exact hub link, seven dispositions and unchanged capability matrix. Browser1280/390: open visual-communication hub, click Bezalel, inspect qualification/requirements, follow institution and legacy enquiry links without submitting; compare unsupported Bezalel versus supported TAU calculator actions. Inspect the six mismatched hubs and retained complementary/Danon cards. Check natural counts, RTL and overflow.

Amit visual approval and Samuel QA on the published head remain before merge. Current images are embedded in the PR description. Mandatory standalone and tracked push guards run normally; no bypass, DB write, source transition or merge.
