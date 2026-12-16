# Issue 366 approved provider dispositions

Implements Mario's 19 November decisions and Amit's later controlling wording: institution actions use `לאתר המוסד`; the removed NITE calculator help link is not restored. Prior MyWay contact and Hadassah work remains unchanged.

## Approved records

- `broshim`: remove from active institution discovery and unlist its three programme rows (`broshim_homeopathy`, `broshim_psychotherapy`, `broshim_naturopathy`) in static and database presentation. Preserve the institution/programme IDs and old pages; no successor redirect or data deletion. This implements the approved retirement decision based on the school's recorded 22 October 2024 closure announcement, not a new claim about another provider. The preserved pages become noindex/follow and leave the sitemap through existing listing policy.
- `mon_12341189852`: directory-action-only exception to the [Netanya municipal school profile](https://www.netanya.muni.il/Residents/Education/SecondaryEducation/SSchools/Pages/tichontelaviv.aspx). Ordinary Chromium on 28 November 2026 returned HTTP200 and rendered the exact תיכון תל אביב school identity. The municipal destination is not inserted into the shared institution website/admissions registry or treated as admissions evidence.
- Keep these eight visible and unlinked, without closure or successor claims: `mon_12341148232`, `mon_12341162554`, `mon_12220696299`, `pardeshana`, `mon_12341091770`, `mon_12341203595`, `mon_12341167263`, `mon_12341138306`.

Source captures and hash: external issue-queue `evidence-366-dispositions/sources/`. The approved closure announcement remains https://www.facebook.com/broshim/posts/pfbid07MMpqJWHPArHhhmnBedQewmTHXqKhYN4Ke6AtebYRVTMVVBqbnGWYNQZW53iuatFl . No unrelated school or social profile is substituted.

## Practical verification

At 1280 and 390, open `/institutions`, search תיכון תל אביב and activate `לאתר המוסד`: expect the municipality's exact school profile and a target at least44px high. Search ברושים: no active result. Search אבני and the seven other documented exceptions: still visible with no external action. Check Hadassah still links to jmc.ac.il and `/contact` retains MyWay with info@findmyway.co.il.

Directly load `/institutions/broshim` and its three old programme URLs: HTTP200, noindex/follow and no successor redirect. All four are absent from the sitemap. No form/lead/evaluation submission or production database write is part of verification.

Report actual current directory rows and rendered action coverage from the browser; do not reuse the historical 200/210 count or claim 100% link coverage. Samuel exact-head QA and Amit visual/review approval remain before merge. CI and hosted-preview evidence belong to the exact PR head.

Current browser measurement at both widths: production baseline has 211 rows / 200 rendered external institution actions; local corrected directory has 210 rows / 201 actions. The nine rows without an action comprise the eight approved unresolved providers plus ITC, whose operator link remains hidden under the later source-link policy. This is not a claim of universal school-owned-site coverage. Municipal click, retained old Broshim pages200/noindex, Hadassah and contact checks pass without overflow or browser errors.
