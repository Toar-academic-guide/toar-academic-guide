import { allPrograms } from '@/data/degrees';
import { ISSUE_370_CORRECTIONS } from '@/data/admissions/issue370Corrections';
import { collegeProgrammes } from '@/data/degrees/collegeProgrammes';
import {
  buildFormulaBackedPairInventory,
  reconcileFormulaBackedSeedPairs,
} from '@/data/admissions/formulaBackedPairInventory';
import { UNIVERSITIES } from '@/data/degreesData';
import { INSTITUTION_BY_ID, INSTITUTIONS, type InstitutionId } from '@/data/institutions';
import type { Program } from '@/data/degrees/types';
import { buildCatalogueSeed, buildCatalogueSeedVerificationReport } from '@/db/seeds/catalogueSeed';
import { admissionThresholds } from '@/db/schema';

const verifiedKeeperProgramUrls = [
  ['tlvyaffo_cs', 'mta', 'https://www.mta.ac.il/program/bsc_computer_science'],
  ['colmgmt_law', 'colman', 'https://www.colman.ac.il/academics/ba/law/'],
  ['colmgmt_business', 'colman', 'https://www.colman.ac.il/academics/ba/business-administration/'],
  ['colmgmt_cs', 'colman', 'https://www.colman.ac.il/academics/ba/computer-science/'],
] as const;

function duplicatedValues(values: string[]): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  for (const value of values) {
    if (seen.has(value)) {
      duplicates.add(value);
    }
    seen.add(value);
  }

  return [...duplicates].sort();
}

describe('catalogueSeed', () => {
  it('persists the fractional EE cutoff without integer coercion', () => {
    const row = buildCatalogueSeed().admissionThresholds.find(
      (entry) => entry.programId === 'technion_ee' && entry.universityId === 'technion',
    )!;
    expect(row.thresholdValue).toBe(91.5);
    expect(admissionThresholds.thresholdValue.getSQLType()).toBe('numeric');
    expect(admissionThresholds.thresholdValue.mapFromDriverValue('91.50')).toBe(91.5);
    expect(admissionThresholds.thresholdValue.mapToDriverValue(row.thresholdValue!)).toBe('91.5');
    expect(admissionThresholds.thresholdValue.mapFromDriverValue(94)).toBe(94);
  });

  it('preserves every seed row when the Danon culinary detail name is corrected', () => {
    const beforeNameCorrection = allPrograms.map((program) =>
      program.id === 'danon_culinary'
        ? {
            ...program,
            institutionDetails: program.institutionDetails?.map((detail) => ({
              ...detail,
              institutionName: 'דנון - קולינריה',
            })),
          }
        : program,
    );
    expect(buildCatalogueSeed()).toEqual(buildCatalogueSeed(beforeNameCorrection));
  });

  it.each(verifiedKeeperProgramUrls)(
    'preserves the verified programme source URL for %s',
    (programId, institutionId, url) => {
      const payload = buildCatalogueSeed();
      expect(
        payload.sourceUrls.find((row) => row.id === `${programId}:${institutionId}:program`),
      ).toEqual({
        id: `${programId}:${institutionId}:program`,
        admissionRequirementId: `${programId}:${institutionId}`,
        programId,
        institutionId,
        kind: 'program',
        url,
      });
    },
  );

  it('changes only keeper programme URLs and their version source snapshots', () => {
    const urlsByProgramId = new Map<string, string>(
      verifiedKeeperProgramUrls.map(([programId, , url]) => [programId, url]),
    );
    const withoutKeeperUrls = allPrograms.map((program) =>
      urlsByProgramId.has(program.id)
        ? {
            ...program,
            institutionDetails: program.institutionDetails?.map((detail) => {
              const previous = { ...detail };
              delete previous.programUrl;
              return previous;
            }),
          }
        : program,
    );
    const before = buildCatalogueSeed(withoutKeeperUrls);
    const urlsByRequirementId = new Map<string, string>(
      verifiedKeeperProgramUrls.map(([programId, institutionId, url]) => [
        `${programId}:${institutionId}`,
        url,
      ]),
    );
    expect(buildCatalogueSeed()).toEqual({
      ...before,
      sourceUrls: before.sourceUrls.map((row) =>
        row.kind === 'program' && row.programId && urlsByProgramId.has(row.programId)
          ? { ...row, url: urlsByProgramId.get(row.programId) }
          : row,
      ),
      requirementVersions: before.requirementVersions.map((row) =>
        urlsByRequirementId.has(row.admissionRequirementId)
          ? {
              ...row,
              sourceSnapshot: {
                ...(row.sourceSnapshot as Record<string, unknown>),
                program: urlsByRequirementId.get(row.admissionRequirementId),
              },
            }
          : row,
      ),
    });
  });

  it('keeps TAU Management and other Information Systems options without the extra TAU listing', () => {
    const payload = buildCatalogueSeed();

    expect(payload.programs.some((row) => row.id === 'tau_infosystems')).toBe(false);
    expect(payload.programs.find((row) => row.id === 'tau_business')).toMatchObject({
      name: 'מנהל עסקים',
      institutionId: 'tau',
    });
    expect(payload.programInstitutions).toContainEqual({
      programId: 'business',
      institutionId: 'tau',
    });
    expect(payload.programInstitutions).toContainEqual({
      programId: 'tau_business',
      institutionId: 'tau',
    });
    for (const id of ['haifa_infosystems', 'reichman_infosystems', 'colmgmt_infosystems']) {
      expect(payload.programs.some((row) => row.id === id)).toBe(true);
    }
  });

  it('preserves valid Physiotherapy options without a HUJI listing', () => {
    const payload = buildCatalogueSeed();

    expect(payload.programs.find((row) => row.id === 'physiotherapy')).toMatchObject({
      institutionId: 'tau',
    });
    expect(
      payload.programInstitutions
        .filter((row) => row.programId === 'physiotherapy')
        .map((row) => row.institutionId)
        .sort(),
    ).toEqual(['bgu', 'haifa', 'tau']);
    expect(
      payload.admissionRequirements
        .filter((row) => row.programId === 'physiotherapy')
        .map((row) => row.institutionId)
        .sort(),
    ).toEqual(['bgu', 'haifa', 'tau']);
    expect(
      payload.admissionThresholds
        .filter((row) => row.programId === 'physiotherapy')
        .map((row) => [row.institutionId, row.thresholdValue])
        .sort(),
    ).toEqual([
      ['bgu', 667],
      ['haifa', 680],
      ['tau', 660],
    ]);
  });

  it('keeps supported Nutrition options without TAU or BGU listings', () => {
    const payload = buildCatalogueSeed();

    expect(payload.programs.find((row) => row.id === 'nutrition')).toMatchObject({
      institutionId: 'huji',
      institutionName: 'האוניברסיטה העברית בירושלים',
    });
    expect(
      payload.programInstitutions
        .filter((row) => row.programId === 'nutrition')
        .map((row) => row.institutionId)
        .sort(),
    ).toEqual(['ariel', 'huji']);
    expect(
      payload.admissionThresholds
        .filter((row) => row.programId === 'nutrition')
        .map((row) => row.institutionId)
        .sort(),
    ).toEqual(['ariel', 'huji']);
    expect(payload.programs.find((row) => row.id === 'ariel_nutrition')).toMatchObject({
      institutionId: 'ariel',
    });
  });

  it('reconciles the DB seed payload with the canonical formula-backed pair inventory', () => {
    const inventory = buildFormulaBackedPairInventory(allPrograms);
    const payload = buildCatalogueSeed();
    const reconciliation = reconcileFormulaBackedSeedPairs(inventory, {
      programs: payload.programs,
      programInstitutions: payload.programInstitutions,
    });

    expect(reconciliation).toEqual({
      isMatching: true,
      missingPairIds: [],
      unexpectedPairIds: [],
    });
  });

  it('maps every institution and program into exactly one seed row', () => {
    const payload = buildCatalogueSeed();

    expect(payload.institutions).toHaveLength(INSTITUTIONS.length);
    expect(payload.universityCalculatorConfigs).toHaveLength(UNIVERSITIES.length);
    expect(payload.universityCalculatorConfigs.map((row) => row.institutionId).sort()).toEqual(
      UNIVERSITIES.map((row) => row.id).sort(),
    );
    expect(payload.programs).toHaveLength(allPrograms.length);
  });

  it('emits conflict-safe seed rows for repeatable remote upserts', () => {
    const payload = buildCatalogueSeed();

    expect(duplicatedValues(payload.institutions.map((row) => row.id))).toEqual([]);
    expect(duplicatedValues(payload.programs.map((row) => row.id))).toEqual([]);
    expect(
      duplicatedValues(
        payload.programInstitutions.map((row) => `${row.programId}:${row.institutionId}`),
      ),
    ).toEqual([]);
    expect(duplicatedValues(payload.admissionRequirements.map((row) => row.id))).toEqual([]);
    expect(duplicatedValues(payload.admissionThresholds.map((row) => row.id))).toEqual([]);
    expect(duplicatedValues(payload.sourceUrls.map((row) => row.id))).toEqual([]);
    expect(duplicatedValues(payload.requirementVersions.map((row) => row.id))).toEqual([]);
    expect(duplicatedValues(payload.admissionsSourceCandidates.map((row) => row.id))).toEqual([]);
    expect(duplicatedValues(payload.admissionFacts.map((row) => row.id))).toEqual([]);
    expect(duplicatedValues(payload.admissionAlternativePaths.map((row) => row.id))).toEqual([]);
  });

  it('keeps every threshold scoped to the programme institution that owns its university id', () => {
    const payload = buildCatalogueSeed();

    expect(
      payload.admissionThresholds.filter((threshold) => {
        const expectedUniversityId =
          INSTITUTION_BY_ID[threshold.institutionId as InstitutionId]?.universityId ??
          threshold.institutionId;

        return expectedUniversityId !== threshold.universityId;
      }),
    ).toEqual([]);
  });

  it('canonicalizes Monday-only institution ids before creating database rows', () => {
    const payload = buildCatalogueSeed();
    const institutionIds = new Set(payload.institutions.map((row) => row.id));
    const referencedInstitutionIds = [
      ...payload.programs.map((row) => row.institutionId),
      ...payload.programInstitutions.map((row) => row.institutionId),
      ...payload.admissionRequirements.map((row) => row.institutionId),
      ...payload.admissionThresholds.map((row) => row.institutionId),
      ...payload.sourceUrls.map((row) => row.institutionId),
      ...payload.admissionsSourceCandidates.map((row) => row.institutionId),
      ...payload.admissionFacts.map((row) => row.institutionId),
      ...payload.admissionAlternativePaths.map((row) => row.institutionId),
    ].filter((value): value is string => Boolean(value));

    expect(
      referencedInstitutionIds.filter((institutionId) => !institutionIds.has(institutionId)),
    ).toEqual([]);
    expect(payload.programs.find((row) => row.id === 'sapir_law')?.institutionId).toBe('sapir');
    expect(
      payload.programInstitutions.some(
        (row) => row.programId === 'sapir_law' && row.institutionId === 'sapir',
      ),
    ).toBe(true);
  });

  it('creates requirement and source candidates for programs with institution details', () => {
    const payload = buildCatalogueSeed();
    const targetProgram = allPrograms.find((program) => program.id === 'tau_cs');

    expect(targetProgram?.institutionDetails?.length).toBeGreaterThan(0);
    expect(payload.admissionRequirements.some((row) => row.programId === 'tau_cs')).toBe(true);
    expect(payload.sourceUrls.some((row) => row.programId === 'tau_cs')).toBe(true);
  });

  it('keeps college-wide admissions sources distinct from route-specific sources', () => {
    const payload = buildCatalogueSeed();
    const ids = new Set(collegeProgrammes.map((program) => program.id));
    const sources = payload.admissionsSourceCandidates.filter((row) => ids.has(row.programId));
    const centralBeitIds = [
      'beit_berl_early_childhood',
      'beit_berl_primary_education',
      'beit_berl_secondary_education',
      'beit_berl_special_education',
      'beit_berl_special_early_childhood',
      'beit_berl_english_teaching',
      'beit_berl_non_formal_education',
      'beit_berl_youth_advancement',
    ];
    const centralYellinIds = [
      'david_yellin_special_education',
      'david_yellin_non_formal_education',
    ];
    expect(sources).toHaveLength(13);
    for (const id of centralBeitIds) {
      expect(sources.find((row) => row.programId === id)).toMatchObject({
        specificity: 'institution_admissions',
        confidence: 'high',
        url: 'https://www.beitberl.ac.il/admission/b-ed/',
      });
    }
    for (const id of centralYellinIds) {
      expect(sources.find((row) => row.programId === id)).toMatchObject({
        specificity: 'institution_admissions',
        confidence: 'high',
        url: 'https://dyellin.ac.il/prerequisites',
      });
    }
    for (const id of [
      'beit_berl_art_teaching',
      'beit_berl_film_education',
      'beit_berl_criminology',
    ]) {
      expect(sources.find((row) => row.programId === id)).toMatchObject({
        specificity: 'program_admissions',
        confidence: 'high',
      });
    }
    expect(payload.admissionThresholds.filter((row) => ids.has(row.programId))).toEqual([]);
    expect(payload.admissionFacts.filter((row) => ids.has(row.programId))).toEqual([]);
    expect(payload.admissionAlternativePaths.filter((row) => ids.has(row.programId))).toEqual([]);
  });

  it('seeds representative admissions facts with source provenance', () => {
    const payload = buildCatalogueSeed();

    expect(payload.programs.some((row) => row.id === 'open_university_cs')).toBe(true);
    expect(
      payload.admissionsSourceCandidates.some(
        (row) => row.id === 'ono_nursing:ono:program-source' && row.origin === 'catalogue_url',
      ),
    ).toBe(true);
    expect(
      payload.admissionsSourceCandidates.some(
        (row) =>
          row.id === 'kinneret_sound_eng:kinneret:board-source' &&
          row.origin === 'board_column' &&
          row.confidence === 'low',
      ),
    ).toBe(true);
    expect(
      payload.admissionsSourceCandidates.find(
        (row) => row.id === 'sapir_law:sapir:source:monday-evidence',
      ),
    ).toMatchObject({
      origin: 'board_column',
      confidence: 'high',
      programId: 'sapir_law',
      institutionId: 'sapir',
      url: 'https://www.sapir.ac.il/ba/law#collapse-accordion-798-3',
    });
  });

  it('distinguishes explicit absence, unknown facts, manual gates, and alternatives', () => {
    const payload = buildCatalogueSeed();

    expect(
      payload.admissionFacts.find(
        (row) => row.id === 'open_university_cs:open_university:fact:no-psychometric',
      ),
    ).toMatchObject({
      kind: 'explicit_absence',
      field: 'psychometric',
      comparison: 'not_required',
    });
    expect(
      payload.admissionFacts.find(
        (row) => row.id === 'kinneret_sound_eng:kinneret:fact:unknown-score',
      ),
    ).toMatchObject({
      kind: 'unknown',
      confidence: 'low',
    });
    expect(
      payload.admissionFacts.find((row) => row.id === 'ono_nursing:ono:fact:interview'),
    ).toMatchObject({
      kind: 'manual_gate',
      field: 'interview',
    });
    expect(
      payload.admissionAlternativePaths.find((row) => row.id === 'ono_nursing:ono:alt:bridge'),
    ).toBeUndefined();
    expect(
      payload.admissionFacts.find((row) => row.id === 'sapir_law:sapir:fact:no-psychometric'),
    ).toMatchObject({
      kind: 'explicit_absence',
      field: 'psychometric',
      comparison: 'not_required',
      sourceCandidateId: 'sapir_law:sapir:source:monday-evidence',
    });
  });

  it('keeps the Haifa programmes as sekhem seed records with thresholds', () => {
    const payload = buildCatalogueSeed();
    const notes = ISSUE_370_CORRECTIONS.find((row) => row.programId === 'haifa_economics')!.notes;
    expect(
      payload.admissionRequirements.find((row) => row.id === 'haifa_economics:haifa')
        ?.specificAdmissionNotes,
    ).toEqual(notes);
    expect(
      payload.requirementVersions.find((row) => row.id === 'haifa_economics:haifa:v1')
        ?.specificAdmissionNotes,
    ).toEqual(notes);
    const haifaProgramIds = [
      'haifa_cs',
      'haifa_psychology',
      'haifa_law',
      'haifa_economics',
      'haifa_biology',
    ];

    expect(
      payload.programs
        .filter((program) => haifaProgramIds.includes(program.id))
        .map((program) => ({ id: program.id, admissionType: program.admissionType })),
    ).toEqual(
      haifaProgramIds.map((programId) => ({
        id: programId,
        admissionType: 'sekhem',
      })),
    );
    expect(
      payload.admissionThresholds.some((threshold) =>
        haifaProgramIds.includes(threshold.programId),
      ),
    ).toBe(true);
  });

  it('keeps College of Management tourism requirements-based without threshold rows', () => {
    const payload = buildCatalogueSeed();

    expect(payload.programs.find((program) => program.id === 'colman_tourism')).toMatchObject({
      admissionType: 'requirements',
      institutionId: 'colman',
    });
    expect(
      payload.admissionThresholds.some((threshold) => threshold.programId === 'colman_tourism'),
    ).toBe(false);
  });

  it('is deterministic across repeated runs', () => {
    const first = buildCatalogueSeed();
    const second = buildCatalogueSeed();

    expect(first.programs.map((row) => row.id)).toEqual(second.programs.map((row) => row.id));
    expect(first.admissionRequirements.map((row) => row.id)).toEqual(
      second.admissionRequirements.map((row) => row.id),
    );
    expect(first.admissionThresholds.map((row) => row.id)).toEqual(
      second.admissionThresholds.map((row) => row.id),
    );
  });

  it('reports unknown institution mappings before writing', () => {
    const invalidProgram: Program = {
      id: 'invalid_program',
      name: 'תוכנית ניסוי',
      institution: 'מוסד לא קיים',
      type: 'academic',
      category: 'מדעי החברה',
      profileScore: { AN: 1, TE: 0, CR: 1, SO: 3, LE: 1, OR: 1, DI: 0, ER: 2 },
      admissionType: 'requirements',
      admissionRequirements: [],
    };

    const payload = buildCatalogueSeed([invalidProgram]);

    expect(payload.validationErrors).toHaveLength(1);
    expect(payload.validationErrors[0]?.programId).toBe('invalid_program');
  });

  it('reports stale Haifa requirements state during seed verification', () => {
    const payload = buildCatalogueSeed();

    const verification = buildCatalogueSeedVerificationReport(payload, {
      programs: [
        { id: 'haifa_cs', admissionType: 'requirements' },
        ...payload.programs
          .filter((program) => program.id !== 'haifa_cs')
          .map((program) => ({ id: program.id, admissionType: program.admissionType })),
      ],
      programInstitutions: payload.programInstitutions.map((row) => ({
        programId: row.programId,
        institutionId: row.institutionId,
      })),
      admissionThresholds: payload.admissionThresholds.map((row) => ({
        id: row.id,
        programId: row.programId,
      })),
      universityCalculatorConfigs: payload.universityCalculatorConfigs.map((row) => ({
        institutionId: row.institutionId,
      })),
    });

    expect(verification.isMatching).toBe(false);
    expect(verification.admissionTypeMismatches).toEqual([
      {
        programId: 'haifa_cs',
        expected: 'sekhem',
        actual: 'requirements',
      },
    ]);
    expect(verification.issues).toContain(
      'Program admissionType mismatches: haifa_cs (requirements -> sekhem)',
    );
  });
});
