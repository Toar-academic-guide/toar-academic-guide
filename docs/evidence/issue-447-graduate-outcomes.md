# Issue 447: graduate outcomes, source check 28 November 2026

Approved scope: all institutions in the official CS and psychology comparisons, five outcome/admitted-average metrics. No accounting, rankings, salary promises, evaluator thresholds or database changes.

## Current source evidence

Both comparison pages and all 42 institution detail pages returned HTTP 200 in ordinary headed Chrome on 28 November. Raw captures, timestamps and reconciliation are in the issue-queue `evidence-447-current/` folder. Comparison pages: https://avodata.labor.gov.il/Academic/930 and https://avodata.labor.gov.il/Academic/430. Each data row retains its exact official institution URL; the file also retains publisher, checked date and per-metric year internally.

The embedded chart data and year panels were checked for all 210 metric cells, source order and all 13 small-sample flags. The 2023 salary/employment/completion and 2024 admitted-score years are unchanged. CS repeats Open University with identical visible values; one row remains in its first source position (26 unique CS rows, 16 psychology rows). Missing chart zeroes display as missing, not numeric zeroes. Missing/withheld cells total 55 after the two approved exceptions.

## Two explicit approved exceptions

Mario's controlling decision: https://github.com/Toar-academic-guide/toar-academic-guide/issues/447#issuecomment-7002024438. Fresh sources still disagree: the CS comparison publishes Reichman employment 94%, psychology 85%, while https://avodata.labor.gov.il/Academic/930/104 and https://avodata.labor.gov.il/Academic/430/104 each say unknown. Only those two values are withheld. The other 208 cells reconcile with the detail pages. A short visible explanation accurately describes the disagreement; it does not claim a figure was never published. No other value, row, order or flag was changed.

## Display and acceptance

Data years and small-sample markers remain visible. Generic source labels/links and checked dates remain internal under the current student-copy policy. Admitted averages are explicitly not admission thresholds; existing programme links and calculator link remain. Tables are SSR and have row/column headers; small screens use a contained horizontal table scroller with a sticky institution column, without page overflow. Numeric ranges use LTR isolation. No new salary/threshold structured data.

Focused acceptance checks 26/16 rows, 29/26 missing cells, both withheld employment cells and explanation, years, programme links, markers and RTL ranges. The pre-existing CS threshold test now scopes its no-108 assertion to the admissions table, and positively asserts the legitimate TAU admitted average 108 in the new outcomes table. The existing psychology test locates its named admissions table rather than assuming only one table.

Practical QA: open `/programs/cs` and `/programs/psychology`, scroll to graduate outcomes, read the years/average disclaimer and Reichman explanation. At 390px swipe the table to its final column; the institution name stays visible. Click a linked institution and the calculator link. Compare 1280/390 before/after screenshots. Source-data checks do not establish individual admission eligibility. Amit visual approval and exact-head hosted QA remain pre-merge gates.
