import { applyEngineeringMathRequirements } from './engineeringMathRequirements';
import { canonicalInstitutionId } from '../institutionAliases';
import repair from './catalogueContentRepair.json';
import { INSTITUTION_BY_ID, INSTITUTION_BY_NAME, type InstitutionId } from '../institutions';
import type { Program } from '../degrees/types';
import { vocationalPrograms } from '../degrees/vocationalPrograms';
import { ISSUE_370_CORRECTIONS, ISSUE_370_HIDDEN_PROGRAM_IDS } from './issue370Corrections';

type ContentRepair = {
  programId: string;
  institutionId: string;
  notes: string[];
  sourceUrl: string;
  programUrl?: string;
  identity?: Pick<Program, 'name' | 'type'> &
    Partial<Pick<Program, 'institution' | 'category' | 'awardedCredential'>>;
  durationYears?: number;
  clearLegacyFacts?: boolean;
  clearAllFacts?: boolean;
  replaceRequirements?: boolean;
};

// BGU has no LL.B.: https://www.bgu.ac.il/welcome/ba/catalog/
// Capture: raw/official/bgu/sweep38_ba-catalog_20261025T163514.txt (checked 2026-10-25).
export const RETIRED_PROGRAM_IDS = [
  'bgu_law',
  'jerusalem_academy_graphic_design',
  'rubin_graphic_design',
  'spieldocs_graphic_design',
  'samspiegel_documentary',
];

const issue370Keys = new Set(
  ISSUE_370_CORRECTIONS.map((row) => `${row.programId}__${row.institutionId}`),
);
const requirements: ContentRepair[] = [
  ...ISSUE_370_CORRECTIONS,
  ...(repair.requirements as ContentRepair[]).filter(
    (row) => !issue370Keys.has(`${row.programId}__${row.institutionId}`),
  ),
];
const excludedIds = new Set([
  ...repair.excludedPrograms.map((row) => row.programId),
  ...ISSUE_370_HIDDEN_PROGRAM_IDS,
]);

/** Apply verified content after legacy normalization; maths facts use explicit source rules. */
export function applyCatalogueContentRepair<T extends Program>(program: T): T {
  program = applyEngineeringMathRequirements(program);
  if (program.id === 'jerusalem_academy_graphic_design') {
    program = { ...program, id: 'jerusalem_academy_dance' };
  }
  const rows = requirements.filter((row) => row.programId === program.id);
  if (rows.length === 0) {
    return excludedIds.has(program.id) ? { ...program, isListed: false } : program;
  }

  if (program.id === 'bezalel_graphic_design') {
    const institutionName = INSTITUTION_BY_ID.bezalel.name;
    program = {
      ...program,
      institution: institutionName,
      institutionDetails: program.institutionDetails?.map((detail) => ({
        ...detail,
        institutionName:
          detail.institutionName === program.institution ? institutionName : detail.institutionName,
      })),
    };
  }

  const identity = rows.find((row) => row.identity)?.identity;
  const verifiedArts = [
    'jerusalem_academy_dance',
    'rubin_classical',
    'bezalel_graphic_design',
  ].includes(program.id);
  const artsSource = verifiedArts
    ? vocationalPrograms.find((source) => source.id === program.id)
    : undefined;
  const afekaRoutes = rows.find(
    (row) =>
      row.institutionId === 'afeka' &&
      ['afeka_ee', 'afeka_softwareeng', 'afeka_cs', 'afeka_biomedical'].includes(row.programId),
  );
  const details = [...(program.institutionDetails ?? [])];
  const linkedInstitutionIds =
    'linkedInstitutionIds' in program && Array.isArray(program.linkedInstitutionIds)
      ? (program.linkedInstitutionIds as string[])
      : undefined;
  const resolveDetailInstitutionId = (institutionName: string) =>
    INSTITUTION_BY_NAME[institutionName]?.id ??
    (program.id === 'ramat_gan_law' && institutionName === 'המרכז האקדמי למשפט ולעסקים'
      ? 'ramat_gan'
      : undefined);
  for (const row of rows) {
    const institution = INSTITUTION_BY_ID[row.institutionId as InstitutionId];
    if (
      !institution ||
      (linkedInstitutionIds &&
        !program.institutionId &&
        !linkedInstitutionIds.some(
          (id) => canonicalInstitutionId(id) === canonicalInstitutionId(row.institutionId),
        )) ||
      details.some(
        (detail) =>
          resolveDetailInstitutionId(detail.institutionName) ===
          canonicalInstitutionId(row.institutionId),
      )
    )
      continue;
    details.push({
      institutionName: institution.name,
      durationYears: null,
      estimatedStudentsPerYear: '',
      quantitativeMinRequirement: null,
      englishMinRequirement: null,
      specificAdmissionNotes: [],
      officialCalculatorUrl: '',
    });
  }
  return {
    ...program,
    ...identity,
    ...(program.institutionId && rows.some((row) => row.replaceRequirements)
      ? {
          admissionRequirements: [],
          ...(program.admissionType === 'requirements'
            ? { admissionType: 'requirements' as const }
            : {}),
        }
      : {}),
    ...(afekaRoutes || verifiedArts
      ? {
          admissionType: 'requirements' as const,
          admissionRequirements: (afekaRoutes ?? rows[0]).notes,
          thresholds: undefined,
          directPsychometric: undefined,
          minimumBagrut: undefined,
          minimumPsychometric: undefined,
        }
      : {}),
    institutionDetails: details.map((detail) => {
      const institutionId = resolveDetailInstitutionId(detail.institutionName);
      const row = rows.find(
        (candidate) => canonicalInstitutionId(candidate.institutionId) === institutionId,
      );
      if (!row) return detail;
      return {
        ...detail,
        // Braude identity: https://w3.braude.ac.il/, captured 2026-10-28.
        // Requirement verification dates remain attached to the existing notes.
        institutionName:
          row.identity?.institution ??
          (program.id === 'ramat_gan_law' && institutionId === 'ramat_gan'
            ? INSTITUTION_BY_ID.ramat_gan.name
            : detail.institutionName),
        specificAdmissionNotes: row.notes,
        programUrl: row.programUrl ?? row.sourceUrl,
        ...(row.clearAllFacts
          ? { admissionFacts: [], admissionAlternativePaths: [] }
          : row.clearLegacyFacts
            ? {
                admissionFacts: detail.admissionFacts?.filter(
                  (fact) => fact.kind !== 'numeric_gate',
                ),
                admissionAlternativePaths: [],
              }
            : {}),
        ...(row.durationYears !== undefined ? { durationYears: row.durationYears } : {}),
        ...(verifiedArts ? { programDescription: undefined } : {}),
        ...(program.id === 'bezalel_graphic_design'
          ? { officialCalculatorUrl: '', calculatorUrl: undefined, admissionsSourceCandidates: [] }
          : {}),
        ...((afekaRoutes && row.institutionId === 'afeka') || verifiedArts
          ? {
              quantitativeMinRequirement: null,
              englishMinRequirement: null,
              admissionFacts: artsSource?.institutionDetails?.[0].admissionFacts ?? [],
              admissionAlternativePaths: [],
            }
          : {}),
        ...(row.programId === 'haifa_psychology' && row.institutionId === 'haifa'
          ? {
              admissionFacts: detail.admissionFacts?.filter(
                (fact) =>
                  !(
                    fact.kind === 'numeric_gate' &&
                    ((fact.field === 'psychometric' && fact.valueNumber === 680) ||
                      (fact.field === 'bagrut_average' && fact.valueNumber === 85))
                  ),
              ),
            }
          : {}),
        ...(row.programId === 'huji_psychology' && row.institutionId === 'huji'
          ? {
              admissionFacts: detail.admissionFacts?.filter(
                (fact) =>
                  !(
                    fact.kind === 'numeric_gate' &&
                    fact.field === 'psychometric' &&
                    fact.valueNumber === 660
                  ),
              ),
            }
          : {}),
      };
    }),
  };
}
