import 'server-only';
import { BATCH_C_UNSUPPORTED_PROGRAM_INSTITUTIONS } from '@/data/admissions/batchCUnsupportedProgramIds';
import { RETIRED_PROGRAM_IDS } from '@/data/admissions/catalogueContentRepair';
import { CLB_LAW_INSTITUTION_ID, CLB_LAW_PROGRAM_ID } from '@/data/admissions/clbLawRoutes';
import { getStaticCatalogueInstitutions, getStaticCataloguePrograms } from '@/lib/catalogueStatic';
import { canonicalProgramId } from '@/lib/seo/programAliases';
import { BATCH_B_PROGRAMS } from '@/server/admissions/batchBManualPathEvaluation';
import type { CatalogueInstitution, CatalogueProgram } from '@/types/catalogue';

export const BATCH_C_CATALOGUE_FALLBACK_PROGRAM_IDS = [
  'huji_engineering',
  'tau_engineering',
  'technion_engineering',
  'bgu_engineering',
  'haifa_engineering',
  'shenkar_engineering',
  'azrieli_engineering',
  'braude_engineering',
  'ruppin_engineering',
  'tech_management_engineering',
  'kinneret_engineering',
] as const;

/** Published calculator-evaluated programmes kept available when absent from DB catalogue rows. */
export const PUBLISHED_CALCULATOR_FALLBACK_PROGRAM_INSTITUTIONS: Readonly<Record<string, string>> =
  {
    [CLB_LAW_PROGRAM_ID]: CLB_LAW_INSTITUTION_ID,
  };

const catalogueFallbackProgramIds = new Set<string>(BATCH_C_CATALOGUE_FALLBACK_PROGRAM_IDS);

function appendCodeCatalogueFallbackPrograms(
  programs: CatalogueProgram[],
  shouldInclude: (program: CatalogueProgram) => boolean,
): CatalogueProgram[] {
  const seen = new Set(
    programs.map((program) => canonicalProgramId(program.id, program.institutionId)),
  );
  const retired = new Set(RETIRED_PROGRAM_IDS);
  const result = [...programs];

  for (const program of getStaticCataloguePrograms()) {
    const canonicalId = canonicalProgramId(program.id, program.institutionId);
    if (
      !shouldInclude(program) ||
      retired.has(program.id) ||
      retired.has(canonicalId) ||
      seen.has(canonicalId)
    ) {
      continue;
    }
    result.push(program);
    seen.add(canonicalId);
  }

  return result;
}

/** Append approved Batch C engineering identities for the calculator API without changing DB rows. */
export function withBatchCCatalogueFallback(programs: CatalogueProgram[]): CatalogueProgram[] {
  return appendCodeCatalogueFallbackPrograms(
    programs,
    (program) =>
      catalogueFallbackProgramIds.has(program.id) &&
      Object.hasOwn(BATCH_C_UNSUPPORTED_PROGRAM_INSTITUTIONS, program.id),
  );
}

/** Append both Batch C engineering identities and published calculator-evaluated code programmes. */
export function withCalculatorCodeCatalogueFallback(
  programs: CatalogueProgram[],
): CatalogueProgram[] {
  return appendCodeCatalogueFallbackPrograms(withBatchCCatalogueFallback(programs), (program) =>
    Object.hasOwn(PUBLISHED_CALCULATOR_FALLBACK_PROGRAM_INSTITUTIONS, program.id),
  );
}

/** Ensure institutions required by published calculator fallback programmes exist in API responses. */
export function withCalculatorCodeInstitutionFallback(
  institutions: CatalogueInstitution[],
): CatalogueInstitution[] {
  const requiredIds = new Set(Object.values(PUBLISHED_CALCULATOR_FALLBACK_PROGRAM_INSTITUTIONS));
  const seen = new Set<string>(institutions.map((institution) => institution.id));
  const missingIds = [...requiredIds].filter((id) => !seen.has(id));
  if (missingIds.length === 0) {
    return institutions;
  }

  const missingSet = new Set(missingIds);
  const result = [...institutions];
  for (const institution of getStaticCatalogueInstitutions()) {
    if (!missingSet.has(institution.id) || seen.has(institution.id)) {
      continue;
    }
    result.push(institution);
    seen.add(institution.id);
  }
  return result;
}

/** The evaluate route's identity lookup, shared with calculator offering selection. */
export function findAdmissionsEvaluationProgram(
  programs: CatalogueProgram[],
  degreeId: string,
): CatalogueProgram | undefined {
  const resolvedId = BATCH_B_PROGRAMS[degreeId] ? degreeId : canonicalProgramId(degreeId);
  const program = programs.find((program) => program.id === resolvedId);
  if (
    program ||
    (!Object.hasOwn(BATCH_C_UNSUPPORTED_PROGRAM_INSTITUTIONS, resolvedId) &&
      !Object.hasOwn(PUBLISHED_CALCULATOR_FALLBACK_PROGRAM_INSTITUTIONS, resolvedId))
  ) {
    return program;
  }
  // Keep known fallback identities resolvable when the runtime catalogue omits them.
  return getStaticCataloguePrograms().find((entry) => entry.id === resolvedId);
}

export function resolveAdmissionsEvaluationInstitutions(
  program: CatalogueProgram,
  institutions: CatalogueInstitution[],
): CatalogueInstitution[] {
  const institutionId =
    BATCH_C_UNSUPPORTED_PROGRAM_INSTITUTIONS[program.id] ??
    PUBLISHED_CALCULATOR_FALLBACK_PROGRAM_INSTITUTIONS[program.id];
  if (
    !institutionId ||
    !program.linkedInstitutionIds.includes(institutionId) ||
    institutions.some((institution) => institution.id === institutionId)
  ) {
    return institutions;
  }
  // The evaluator skips missing institutions; fall back to the static institution identity.
  const institution = getStaticCatalogueInstitutions().find((entry) => entry.id === institutionId);
  return institution ? [...institutions, institution] : institutions;
}
