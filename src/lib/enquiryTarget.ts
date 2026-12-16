import 'server-only';
import { canonicalInstitutionId } from '@/data/institutionAliases';

import { getPublicProgramPageData } from '@/lib/publicCataloguePages';
import { canonicalProgramId } from '@/lib/seo/programAliases';

/** Use the same provider registry as programme pages, including legacy URLs. */
export async function getEnquiryTarget(programId: string, institutionId: string) {
  // The old hub linked to ITC's vocational course, which is outside the degree list.
  if (programId === 'datascience' && institutionId === 'itc') {
    programId = 'itc_data_science';
  }
  // Old subject links to Ono must now resolve to its actual B.A. in
  // behavioural sciences, rather than presenting it as a psychology degree.
  const canonicalId =
    programId === 'psychology' && institutionId === 'ono'
      ? 'ono_psychology'
      : canonicalProgramId(programId);
  // Preserve enquiry links emitted before these schools received distinct IDs.
  // Scope the legacy institution lookup to its programme: `tiltan` is also a
  // separate design college and must not become a global institution alias.
  const resolvedInstitutionId =
    programId === 'givat_washington_medicine' && institutionId === 'givat_washington'
      ? 'mon_12341128804'
      : programId === 'tiltan_medicine' && institutionId === 'tiltan'
        ? 'mon_12341137918'
        : programId === 'mon_12220696298_graphic_design' && institutionId === 'mon_12220696298'
          ? 'beit_berl'
          : canonicalInstitutionId(institutionId);
  const page =
    (await getPublicProgramPageData(canonicalId)) ??
    (canonicalId !== programId ? await getPublicProgramPageData(programId) : null);
  const institution = page?.institutions.find((entry) => entry.id === resolvedInstitutionId);
  return page && institution ? { program: page.program, institution } : null;
}
