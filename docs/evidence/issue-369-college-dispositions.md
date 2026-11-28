# Issue 369 approved college dispositions

Scope: Mario's 19 November decision on issue 369. The prior 25-programme publication is not repeated. This change updates existing programme presentation in static and database catalogue modes and preserves identifiers.

## Source check — 28 November 2026

All five official pages returned HTTP 200 in ordinary Chromium; HTML/text/hash captures are in the external issue-queue evidence-369-dispositions/sources directory.

- https://schechter.ac.il/tracks/ — official M.A. offerings. Link from institution page with an explicit postgraduate label; no invented undergraduate programme or undergraduate calculator action.
- https://schechter.ac.il/diplomas/ — official certificate offerings; separate outbound action.
- https://www.beitberl.ac.il/academic/bedfa/ — art and art teaching B.Ed.F.A. This is the same offering represented by legacy `mon_12220696298_graphic_design` and canonical `beit_berl_art_teaching`.
- https://www.beitberl.ac.il/degree/bed-ba/ — identifies AI and Education B.A. No newly verified route admission cutoff or final CHE award authorization. Retain the approved conditional-award disclosure; do not infer accreditation from the B.A. title.
- https://dyellin.ac.il/bed/non_formal_education — B.Ed. and education-worker certificate in three years, with an optional fourth year for a teaching certificate. No route-specific admission block; do not borrow 92/95/540/110 from central or other routes.

The two source-incomplete programme rows use the exact approved phrase `לא מפורסם בעמוד הרשמי`. The Beit AI row additionally states `הענקת התואר מותנית באישור המועצה להשכלה גבוהה`. No visible verification date or source-review commentary is added.

## Compatibility and persistence

The legacy art ID remains stored/addressable. Its old programme URL receives a permanent 308 redirect to the canonical art programme, including existing query context. The exact legacy enquiry programme/institution pair resolves to that same canonical school. Active listing and sitemap use only the canonical art programme. No saved row or database row is deleted, and unrelated Tiltan design mappings remain unchanged.

Existing DB records pass through a narrowly scoped serializer correction: legacy art becomes unlisted, while AI/nonformal copy and requirements come from the reviewed rows. No missing database programme is fabricated by this correction. Future seeds contain 12 source candidates for the 25 college programmes, down from 13 because the unsupported nonformal central-admissions inheritance is removed; no numeric fact or threshold is added.

## Verification

170 focused tests cover static/database serializers, catalogue seed, programme pages, Schechter institution actions, permanent aliases and legacy enquiry compatibility. Another 114 existing SEO, subject-hub and capability assertions pass, including all 25 college evaluator rows retaining requirements-only/unknown and no inherited no-grade/interview claims. TypeScript, changed-file lint/format and whitespace checks pass.

Guest GET-only browser checks at 1280 and 390 cover Achva, Beit Berl, David Yellin and Schechter institution pages plus both source-incomplete programme pages. Verify one canonical art entry, old URL 308, old enquiry school, canonical sitemap, accurate degree identity and copy, no programme calculator CTA, 44px Schechter links, RTL and no overflow. No form, lead, evaluator or production database write is performed.

Required guard, exact-head CI, deployed-preview checks and human approval are recorded in the PR rather than inferred from this local evidence. Samuel exact-head QA and Amit visual approval remain before merge.
