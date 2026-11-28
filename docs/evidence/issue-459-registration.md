# Issue459 registration and spring entry — 27 November 2026

Approved by Amit15November; Mario optionA19November clears work after PR467 merged. New registration page shares spring/autumn rows with SemesterValidity. No dates are fetched at build time. No database write or evaluator change.

## Current source checks

- Technion https://admissions.technion.ac.il/registeration-dates/ — spring5787 opens1Nov2026 at10:00, regular closes28Jan2027, late from31Jan on space, last psychometricDecember2026, term24March2027. Autumn5788 dates not published.
- Technion https://admissions.technion.ac.il/technion_psychometri/ — general April validity/medicine last sitting, July space-dependent, September invalid for autumn. Preserved existing psychometric-page rules; not a new programme-specific cutoff.
- Haifa https://admissions.haifa.ac.il/registration-deadlines-and-entrance-exams/ — spring opens29Nov2026; design-only autumn5788 opens1Nov2026. No university-wide autumn date inferred. Recheck before deployment because spring opens soon.
- HUJI https://info.huji.ac.il/registration-process/SecondSemester — current site notice opens3Jan2027, new programme list dueDecember; the list still expressly says5786. Only the undergraduate section is included, not the following master's section. https://info.huji.ac.il/registration-process/calendar remains the internal date reference. No autumn date from overseas English site.
- TAU https://go.tau.ac.il/he/reg-dates — undergraduate spring opens1Nov2026; programmes may close without notice. Psychometric cell remains deliberately blank. https://arts.tau.ac.il/events/SemesterB still shows15March2026: exactly three undergraduate arts choices retained and labelled5786; master's options excluded.
- BGU https://www.bgu.ac.il/welcome/contents/spring-semester/ba-spring-semester/ — spring opens3Jan2027, term28Feb2027. Programme list explicitly5786; excludes teaching certificate. The five prior-academic-background choices remain conditional. https://www.bgu.ac.il/events/registrastion-2027-2028/ —31Jan2027 all-programmes opening; autumnOctober2027, confirmed live browser200.
- OpenU https://www.openu.ac.il/registration/spring/pages/default.aspx — text extractor timed out; normal Chromium200 and actual expansion of the spring dates panel showed regular1Nov–29Dec2026, late30Dec2026–12Feb2027, term7March2027. Superscript footnote1 precedes12.2.2027 and is not part of the date. Footnote permits registration until5March if a class has space. Undergraduate/all-students heading distinguished from new graduate-applicant dates. Body capture in external evidence459-current/sources/openu-expanded.txt.

## Presentation and boundaries

Current source-display policy supersedes the older source-column/check-stamp packet: no generic source citations or visible check dates. Required course-list/registration action links remain, with exact destinations and a page-scoped test allowlist. Source URLs/check dates stay in typed internal data. Both pages share SpringRegistrationTable and autumnRegistration; FAQs derive date values from those rows. Unknowns stay unknown; TAU psychometric remains blank, OpenU displays a dash on the new registration page.

Existing `/psychometric-dates` values and ordering are retained. Concurrent PR510 adds a HUJI autumn validity row to SemesterValidity: preserve that approved row when integrating, and move it into the shared module then; this branch does not claim PR510 is already merged. Concurrent PR511 rewrites the open-days page: preserve its data/FAQ/filter changes together with this one inbound link. Authored lastModified for the new/changed pages is27November, not the runtime clock.

## Acceptance still separate

Focused tests,1280/390 before/after evidence, exact-head CI/Preview and protected guest QA are recorded in the PR. Amit visual approval before merge. Re-read source values immediately before deployment. URL Inspection and a28-day Search Console check are post-launch work, not completed by code or tests. No traffic or indexing result claimed.
