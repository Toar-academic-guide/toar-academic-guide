# Issue 395: two Haifa nursing pathways

Implements Amanda's approved 19 November replacement copy, with Amit's later #479 correction: no visible source labels, external source links or checked dates. Official URLs/check date remain in `src/data/haifaNursingPathways.ts`. No calculator, catalogue, threshold, metadata, primary CTA or other institution pathway changes.

## 28 November source verification

All five sources returned HTTP 200; full HTML/SHA 256 captures are in the external `evidence-395-current/sources` packet.

- Natural/life sciences mechina overview:9 months October–July,12 years schooling, subjects at 4/3/5-unit equivalent levels, certificate replaces Bagrut but degree admission is separate.
- Mechina entry page:Hebrew 90,90–119 course, English classification, psychometric 500 OR math 3 u 99/4 u 86/5 u 74. “No psychometric for degree admission” does not claim every mechina applicant can enter without a psychometric or mathematics result.
- Transition page:2026–27 mechina graduates/2027–28 degree cycle; Haifa-campus-only;85 including bonuses, biology/chemistry 80, basic English, Hebrew exemption 120, computerized emotional-intelligence test.
- Nursing programme:mechina 85,bio/chem 80,basic English; Hebrew 115 conditional until 120 OR successful university-mechina Hebrew course. The distinct health-track route requires full Bagrut 90 plus 90 in health subjects, same English/Hebrew conditions and computerized test.
- Bachelor-without-psychometric page corroborates that mechina can substitute for full Bagrut, subject to separate programme requirements.

The transition page's 120 and programme page's 115/conditional 120 remain different. The approved visible bullet explicitly names both pages' requirements; it does not silently reconcile them. No current open-intake claim or registration date is introduced. The OU transfer, YVC, TAU/HUJI and other Haifa alternatives remain outside this two-pathway section.

## Implementation and verification

The section is SSR after admission cards and immediately before the existing FAQ. Two existing phrases in the Haifa nursing hub card become same-page anchors; their text is unchanged. The link behavior is enabled only on that hub card, so other requirements/programme pages keep their existing rendering. Retired/unlisted programme admission-block suppression is preserved.

The original 15-row MoH table and three FAQs remain. One approved fourth FAQ is shared between visible copy and the existing single FAQPage node. No second FAQPage or external source button is added.

Focused page/components/SEO checks, TypeScript/lint/format and desktop/mobile GET-only browser evidence are recorded in report-395.md. Verify `/programs/nursing`: expand Haifa's additional conditions, click either linked phrase, inspect the two stages and full-Bagrut distinction, confirm the Hebrew conflict is legible, and open the existing Haifa programme page. At 1280/390 check RTL, numeric order and 44 px actionable links. Compare the unchanged title/H 1,15 MoH rows and first three FAQ answers. Amit visual approval and Samuel exact-head QA remain merge gates. No production mutation.
