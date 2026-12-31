import { describe, expect, it, vi } from 'vitest';
import { evaluateClbLawRoutes } from './clbLawEvaluation';
import { evaluateAdmissionsForProgram } from './evaluator';
import { allowsNoPsychometric } from '@/lib/calculatorInputRequirements';
import { getStaticCatalogueInstitutions, getStaticCataloguePrograms } from '@/lib/catalogueStatic';
import type { CatalogueInstitution } from '@/types/catalogue';

vi.mock('server-only', () => ({}));

const ramatGan = getStaticCatalogueInstitutions().find(
  (institution) => institution.id === 'ramat_gan',
)! as CatalogueInstitution;
const ramatGanLaw = getStaticCataloguePrograms().find((program) => program.id === 'ramat_gan_law')!;

describe('CLB LL.B admission route evaluation (#634)', () => {
  it('allows omitting psychometric score for ramat_gan_law', () => {
    expect(allowsNoPsychometric('ramat_gan_law')).toBe(true);
  });

  it('asks for bagrut average when omitted', () => {
    const result = evaluateClbLawRoutes({
      institution: ramatGan,
      input: { degreeId: 'ramat_gan_law' },
    });
    expect(result).toMatchObject({
      kind: 'needs_input',
      decision: 'unknown',
      requiredInputs: ['bagrut_average'],
    });
  });

  it('returns green direct admission at bagrut 90 without psychometric', () => {
    const result = evaluateClbLawRoutes({
      institution: ramatGan,
      input: { degreeId: 'ramat_gan_law', bagrut: 90 },
    });
    expect(result).toMatchObject({
      kind: 'exact',
      decision: 'accepted',
      scoreAssessment: 'meets_threshold',
      score: 90,
      threshold: 90,
    });
    expect(result.explanation).toContain('בלי צורך בפסיכומטרי');
    expect(result.explanation).toContain('ריאיון אישי והגשת חיבור');
  });

  it.each([85, 89.9])(
    'returns conditional admission requiring annual average 70 at bagrut %s',
    (bagrut) => {
      const result = evaluateClbLawRoutes({
        institution: ramatGan,
        input: { degreeId: 'ramat_gan_law', bagrut },
      });
      expect(result).toMatchObject({
        kind: 'estimated',
        decision: 'pending',
        scoreAssessment: 'meets_threshold',
        scoreLabel: 'ממוצע בגרות — קבלה על תנאי',
        score: bagrut,
        threshold: 85,
      });
      expect(result.explanation).toContain('ממוצע לימודים שנתי 70');
      expect(
        result.additionalConditions?.every((condition) => condition.status === 'unconfirmed'),
      ).toBe(true);
    },
  );

  it.each([70, 84.9])(
    'returns conditional admission requiring annual average 75 at bagrut %s',
    (bagrut) => {
      const result = evaluateClbLawRoutes({
        institution: ramatGan,
        input: { degreeId: 'ramat_gan_law', bagrut },
      });
      expect(result).toMatchObject({
        kind: 'estimated',
        decision: 'pending',
        scoreAssessment: 'meets_threshold',
        scoreLabel: 'ממוצע בגרות — קבלה על תנאי',
        score: bagrut,
        threshold: 70,
      });
      expect(result.explanation).toContain('ממוצע לימודים שנתי 75');
      expect(
        result.additionalConditions?.every((condition) => condition.status === 'unconfirmed'),
      ).toBe(true);
    },
  );

  it('returns below with threshold 70 and both unconfirmed mechina alternatives at bagrut 69.9', () => {
    const result = evaluateClbLawRoutes({
      institution: ramatGan,
      input: { degreeId: 'ramat_gan_law', bagrut: 69.9 },
    });
    expect(result).toMatchObject({
      kind: 'estimated',
      decision: 'below',
      scoreAssessment: 'below_threshold',
      score: 69.9,
      threshold: 70,
    });
    expect(result.explanation).toContain('מכינה ייעודית סמסטריאלית');
    expect(result.explanation).toContain('80');
    expect(result.explanation).toContain('מכינה ייעודית שנתית');
    expect(result.explanation).toContain('70');
    expect(result.explanation).toContain('60');
    expect(result.additionalConditions).toHaveLength(1);
    expect(result.additionalConditions?.[0]).toMatchObject({
      id: 'admissions_committee',
      status: 'unconfirmed',
    });
    expect(result.additionalConditions?.[0].label).toContain('מכינה ייעודית סמסטריאלית');
    expect(result.additionalConditions?.[0].label).toContain('מכינה ייעודית שנתית');
  });

  it('repairs ramat_gan_law institutionDetails in place without duplicating or keeping no-bagrut facts', () => {
    expect(ramatGanLaw.institutionDetails).toHaveLength(1);
    const detail = ramatGanLaw.institutionDetails![0];
    expect(detail.specificAdmissionNotes.join(' ')).not.toContain('יש לבדוק באתר המוסד');
    expect(detail.admissionFacts ?? []).toEqual([]);
  });

  it('dispatches ramat_gan_law through evaluateAdmissionsForProgram without psychometric (including two_domain profiles)', async () => {
    for (const extraInputs of [undefined, { psychometricFormat: 'two_domain' as const }]) {
      const report = await evaluateAdmissionsForProgram({
        input: { degreeId: 'ramat_gan_law', bagrut: 90, extraInputs },
        program: ramatGanLaw,
        institutions: [ramatGan],
        freshnessStatesBySourceId: new Map(),
      });
      expect(report.results).toHaveLength(1);
      expect(report.results[0]).toMatchObject({
        kind: 'exact',
        decision: 'accepted',
        scoreAssessment: 'meets_threshold',
        score: 90,
        threshold: 90,
      });
    }
  });
});
