import { applyFineArtsCopy } from '@/data/degrees/fineArtsProgrammes';
import { HUJI_PSYCHOLOGY_DIRECT_ROUTE_PROGRAM_IDS } from '@/server/admissions/hujiPsychologyDirectRoutePolicy';
import { canonicalInstitutionId } from '@/data/institutionAliases';
import type { InstitutionDetail } from '@/data/degrees/types';
import { DANON_PROGRAM_NAMES } from '@/data/admissions/danon';
import { allPrograms } from '@/data/degrees';
import { applyCollegeProgrammeDispositions } from '@/data/degrees/collegeProgrammes';
import { applyJamdCurriculum } from '@/data/degrees/jamdCurriculum';
import { repairSamSpiegelUrls } from '@/data/admissions/samSpiegelUrls';
import { INSTITUTION_BY_ID } from '@/data/institutions';
import { applyCatalogueContentRepair } from '@/data/admissions/catalogueContentRepair';
import { ISSUE_370_REPAIR_IDS } from '@/data/admissions/issue370Corrections';
import { applyEngineeringMathRequirements } from '@/data/admissions/engineeringMathRequirements';
import { applyHaifaOfficialUrls } from '@/data/admissions/haifaOfficialUrls';
import type { CatalogueInstitution, CatalogueProgram } from '@/types/catalogue';
import type {
  AdmissionAlternativePathRow,
  AdmissionFactRow,
  AdmissionRequirementRow,
  AdmissionThresholdRow,
  AdmissionsSourceCandidateRow,
  InstitutionRow,
  ProgramInstitutionRow,
  ProgramRow,
  SourceUrlRow,
  UniversityCalculatorConfigRow,
} from '@/db/types';

const STATIC_PROGRAMS_BY_ID = new Map(allPrograms.map((program) => [program.id, program]));

function serializeCalculatorConfigRow(
  row: UniversityCalculatorConfigRow,
): NonNullable<CatalogueInstitution['calculatorConfig']> {
  return {
    formulaType: row.formulaType,
    scaleDescription: row.scaleDescription,
    ...(row.psyWeight !== null && row.bagrutWeight !== null
      ? {
          sekhemWeight: {
            psy: row.psyWeight,
            bag: row.bagrutWeight,
          },
        }
      : {}),
    ...(row.minPsychometric !== null ? { minPsychometric: row.minPsychometric } : {}),
    ...(row.minBagrut !== null ? { minBagrut: row.minBagrut } : {}),
  };
}

export function serializeInstitutionRow(
  row: InstitutionRow,
  calculatorConfig?: UniversityCalculatorConfigRow,
): CatalogueInstitution {
  const curatedBraude =
    canonicalInstitutionId(row.id) === 'braude' ? INSTITUTION_BY_ID.braude : undefined;
  const curatedColman = row.id === 'colman' ? INSTITUTION_BY_ID.colman : undefined;
  const institution: CatalogueInstitution = {
    updatedAt: row.updatedAt?.toISOString(),
    id: row.id as CatalogueInstitution['id'],
    name: curatedBraude?.name ?? curatedColman?.name ?? row.name,
    region: (curatedBraude?.region ?? row.region) as CatalogueInstitution['region'],
    domain:
      curatedBraude?.domain ??
      (row.id === 'spieldocs' ? INSTITUTION_BY_ID.spieldocs.domain : (row.domain ?? undefined)),
    logoUrl: row.logoUrl ?? undefined,
    programUrl:
      curatedBraude?.programUrl ??
      (row.id === 'spieldocs'
        ? INSTITUTION_BY_ID.spieldocs.programUrl
        : (row.programUrl ?? undefined)),
    calculatorUrl: row.calculatorUrl ?? undefined,
    universityId: (row.universityId ?? undefined) as CatalogueInstitution['universityId'],
    calculatorConfig: calculatorConfig ? serializeCalculatorConfigRow(calculatorConfig) : undefined,
  };
  return row.id === 'spieldocs' ? repairSamSpiegelUrls(institution) : institution;
}

function buildInstitutionDetails(
  requirements: AdmissionRequirementRow[],
  urlsByRequirementId: Map<string, SourceUrlRow[]>,
  sourceCandidatesByRequirementId: Map<string, AdmissionsSourceCandidateRow[]>,
  factsByRequirementId: Map<string, AdmissionFactRow[]>,
  alternativePathsByRequirementId: Map<string, AdmissionAlternativePathRow[]>,
  institutionsById: Map<string, InstitutionRow>,
): InstitutionDetail[] | undefined {
  const details = requirements
    .map((requirement) => {
      const institution = institutionsById.get(requirement.institutionId);
      if (!institution) {
        return null;
      }

      const urls = urlsByRequirementId.get(requirement.id) ?? [];
      const sourceCandidates = sourceCandidatesByRequirementId.get(requirement.id) ?? [];
      const facts = factsByRequirementId.get(requirement.id) ?? [];
      const alternativePaths = alternativePathsByRequirementId.get(requirement.id) ?? [];
      const programUrl =
        urls.find((url) => url.kind === 'program')?.url ?? institution.programUrl ?? undefined;
      const calculatorUrl =
        urls.find((url) => url.kind === 'calculator')?.url ??
        institution.calculatorUrl ??
        undefined;

      const detail: InstitutionDetail = {
        institutionName:
          institution.id === 'colman' ? INSTITUTION_BY_ID.colman.name : institution.name,
        durationYears: requirement.durationYears,
        estimatedStudentsPerYear: requirement.estimatedStudentsPerYear ?? '',
        quantitativeMinRequirement: requirement.quantitativeMinRequirement ?? null,
        englishMinRequirement: requirement.englishMinRequirement ?? null,
        specificAdmissionNotes: requirement.specificAdmissionNotes,
        officialCalculatorUrl: calculatorUrl ?? '',
        ...(programUrl ? { programUrl } : {}),
        ...(calculatorUrl ? { calculatorUrl } : {}),
        ...(requirement.programDescription
          ? { programDescription: requirement.programDescription }
          : {}),
        ...(sourceCandidates.length > 0
          ? {
              admissionsSourceCandidates: sourceCandidates.map((source) => ({
                id: source.id,
                origin: source.origin,
                specificity: source.specificity,
                confidence: source.confidence,
                url: source.url,
                ...(source.title ? { title: source.title } : {}),
                ...(source.notes ? { notes: source.notes } : {}),
              })),
            }
          : {}),
        ...(facts.length > 0
          ? {
              admissionFacts: facts.map((fact) => ({
                id: fact.id,
                ...(fact.sourceCandidateId ? { sourceCandidateId: fact.sourceCandidateId } : {}),
                kind: fact.kind,
                field: fact.field,
                comparison: fact.comparison,
                valueNumber: fact.valueNumber,
                valueText: fact.valueText,
                unit: fact.unit,
                description: fact.description,
                confidence: fact.confidence,
                isRequired: fact.isRequired,
              })),
            }
          : {}),
        ...(alternativePaths.length > 0
          ? {
              admissionAlternativePaths: alternativePaths
                .map((path) => ({
                  id: path.id,
                  ...(path.sourceCandidateId ? { sourceCandidateId: path.sourceCandidateId } : {}),
                  kind: path.kind,
                  title: path.title,
                  description: path.description,
                  ...(path.url ? { url: path.url } : {}),
                  priority: path.priority,
                }))
                .sort((a, b) => a.priority - b.priority),
            }
          : {}),
      };

      return detail;
    })
    .filter((detail): detail is InstitutionDetail => detail !== null);

  return details.length > 0 ? details : undefined;
}

export function serializeProgramRow(args: {
  program: ProgramRow;
  relations: ProgramInstitutionRow[];
  requirements: AdmissionRequirementRow[];
  thresholds: AdmissionThresholdRow[];
  sourceUrls: SourceUrlRow[];
  admissionsSourceCandidates?: AdmissionsSourceCandidateRow[];
  admissionFacts?: AdmissionFactRow[];
  admissionAlternativePaths?: AdmissionAlternativePathRow[];
  institutionsById: Map<string, InstitutionRow>;
}): CatalogueProgram {
  const {
    program,
    relations,
    requirements,
    thresholds,
    sourceUrls,
    admissionsSourceCandidates = [],
    admissionFacts = [],
    admissionAlternativePaths = [],
    institutionsById,
  } = args;
  const urlsByRequirementId = new Map<string, SourceUrlRow[]>();
  const sourceCandidatesByRequirementId = new Map<string, AdmissionsSourceCandidateRow[]>();
  const factsByRequirementId = new Map<string, AdmissionFactRow[]>();
  const alternativePathsByRequirementId = new Map<string, AdmissionAlternativePathRow[]>();

  for (const sourceUrl of sourceUrls) {
    const existing = urlsByRequirementId.get(sourceUrl.admissionRequirementId) ?? [];
    existing.push(sourceUrl);
    urlsByRequirementId.set(sourceUrl.admissionRequirementId, existing);
  }

  for (const sourceCandidate of admissionsSourceCandidates) {
    const existing =
      sourceCandidatesByRequirementId.get(sourceCandidate.admissionRequirementId) ?? [];
    existing.push(sourceCandidate);
    sourceCandidatesByRequirementId.set(sourceCandidate.admissionRequirementId, existing);
  }

  for (const fact of admissionFacts) {
    const existing = factsByRequirementId.get(fact.admissionRequirementId) ?? [];
    existing.push(fact);
    factsByRequirementId.set(fact.admissionRequirementId, existing);
  }

  for (const path of admissionAlternativePaths) {
    const existing = alternativePathsByRequirementId.get(path.admissionRequirementId) ?? [];
    existing.push(path);
    alternativePathsByRequirementId.set(path.admissionRequirementId, existing);
  }

  const thresholdMap: Partial<Record<string, number | null>> = {};
  const directPsychometricMap: Partial<Record<string, number>> = {};

  for (const threshold of thresholds) {
    if (threshold.thresholdKind === 'sekhem') {
      thresholdMap[threshold.universityId] = threshold.thresholdValue;
    } else if (
      threshold.thresholdValue !== null &&
      program.id !== 'haifa_psychology' &&
      !(
        threshold.universityId === 'huji' &&
        HUJI_PSYCHOLOGY_DIRECT_ROUTE_PROGRAM_IDS.includes(program.id)
      )
    ) {
      directPsychometricMap[threshold.universityId] = threshold.thresholdValue;
    }
  }

  const staticProgram = STATIC_PROGRAMS_BY_ID.get(
    program.id === 'jerusalem_academy_graphic_design' ? 'jerusalem_academy_dance' : program.id,
  );

  const serialized: CatalogueProgram = {
    updatedAt: program.updatedAt?.toISOString(),
    id: program.id,
    name:
      (program.id === 'ruppin_marine_bio' ? staticProgram?.name : undefined) ??
      DANON_PROGRAM_NAMES[program.id] ??
      program.name,
    isListed:
      program.id === 'ono_medicine' || program.institutionId === 'broshim'
        ? false
        : program.isListed,
    institution:
      program.institutionId === 'colman' ? INSTITUTION_BY_ID.colman.name : program.institutionName,
    institutionId: (program.institutionId
      ? canonicalInstitutionId(program.institutionId)
      : undefined) as CatalogueProgram['institutionId'],
    type: program.type,
    category: program.category,
    profileScore: staticProgram?.profileScore ?? {
      AN: program.riasecR,
      TE: program.riasecI,
      CR: program.riasecA,
      SO: program.riasecS,
      LE: program.riasecE,
      OR: program.riasecC,
      DI: 0,
      ER: 0,
    },
    admissionType: program.admissionType,
    admissionRequirements: requirements.flatMap((requirement) => requirement.admissionRequirements),
    thresholds: (Object.keys(thresholdMap).length > 0
      ? thresholdMap
      : undefined) as CatalogueProgram['thresholds'],
    isTauEngineering: program.isTauEngineering || undefined,
    directPsychometric: (Object.keys(directPsychometricMap).length > 0
      ? directPsychometricMap
      : undefined) as CatalogueProgram['directPsychometric'],
    minimumPsychometric: staticProgram?.minimumPsychometric,
    minimumBagrut: staticProgram?.minimumBagrut,
    institutionDetails: buildInstitutionDetails(
      requirements,
      urlsByRequirementId,
      sourceCandidatesByRequirementId,
      factsByRequirementId,
      alternativePathsByRequirementId,
      institutionsById,
    ),
    linkedInstitutionIds: [
      ...new Set(relations.map((relation) => canonicalInstitutionId(relation.institutionId))),
    ],
  };
  const repaired =
    [
      'haifa_cs',
      'haifa_psychology',
      'mon_12220708942_cs',
      'huji_psychology',
      'afeka_ee',
      'afeka_softwareeng',
      'afeka_cs',
      'afeka_biomedical',
      'ruppin_marine_bio',
      'mon_12341092879_graphic_design',
      'mon_12341101957_graphic_design',
      'minshar_graphic_design',
      'mon_12341138289_cs',
      'johnbryce_cs',
      'jerusalem_academy_graphic_design',
      'jerusalem_academy_dance',
      'rubin_classical',
      'bezalel_graphic_design',
      'medicine',
    ].includes(program.id) || ISSUE_370_REPAIR_IDS.has(program.id)
      ? applyHaifaOfficialUrls(applyCatalogueContentRepair(serialized))
      : applyHaifaOfficialUrls(serialized);
  // Issue 370 copy is applied after the old mathematics overlay. Reapplying that overlay
  // would put the previous semester's requirements back before the reviewed route copy.
  const curriculum = applyJamdCurriculum(
    ISSUE_370_REPAIR_IDS.has(program.id) ? repaired : applyEngineeringMathRequirements(repaired),
  );
  return applyFineArtsCopy(
    applyCollegeProgrammeDispositions(
      curriculum.institutionId === 'spieldocs' ? repairSamSpiegelUrls(curriculum) : curriculum,
    ),
  );
}
