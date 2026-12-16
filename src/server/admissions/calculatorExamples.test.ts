import { expect, it, vi } from 'vitest';
vi.mock('server-only', () => ({}));
import { calculatorExamples } from '@/data/calculatorExamples';
import { buildCalculatorExamples, exampleOutcome } from './calculatorExamples';
import { haifaQaApplicant, haifaQaFreshness } from './haifaLegacyAverage.fixture';
import { gapApplicant } from '@/app/api/admissions/evaluate/sekhemCalculatorGap.fixture';
import { getStaticCataloguePrograms, getStaticCatalogueInstitutions } from '@/lib/catalogueStatic';
import {
  findAdmissionsEvaluationProgram,
  resolveAdmissionsEvaluationInstitutions,
} from '@/lib/admissionsEvaluationProgram';
import { evaluateAdmissionsForProgram } from './evaluator';

it('uses exactly the existing complete synthetic inputs without legacy averages', () => {
  expect(calculatorExamples[1].extraInputs).toEqual(haifaQaApplicant.extraInputs);
  expect(calculatorExamples[0].extraInputs).toEqual(
    gapApplicant({
      haifaBagrutYear: 2020,
      haifaPsychometricYear: 2025,
      haifaHebrewQualification: 'hebrew_school',
    }).extraInputs,
  );
  for (const example of calculatorExamples)
    expect(example.extraInputs.haifaBagrutAverage).toBeUndefined();
});

it('matches direct evaluator results for every displayed example at 650 and 670', async () => {
  const programs = getStaticCataloguePrograms(),
    institutions = getStaticCatalogueInstitutions();
  const freshnessLoad = { status: 'loaded' as const, states: haifaQaFreshness() };
  const now = new Date('2026-11-28T12:00:00Z');
  const data = await buildCalculatorExamples(programs, institutions, freshnessLoad, now);
  expect(data.rows).toHaveLength(6);
  for (const row of data.rows) {
    const example = calculatorExamples.find((x) => x.id === row.example)!;
    const program = findAdmissionsEvaluationProgram(programs, row.id)!;
    for (const psychometric of [650, 670]) {
      const report = await evaluateAdmissionsForProgram({
        program,
        institutions: resolveAdmissionsEvaluationInstitutions(program, institutions),
        input: { degreeId: row.id, psychometric, extraInputs: example.extraInputs },
        freshnessLoad,
        now,
      });
      expect(psychometric === 650 ? row.at650 : row.at670).toEqual(
        report.results.find((x) => x.linkedInstitutionId === row.institution),
      );
    }
  }
  const cs = data.rows.filter((row) => row.id === 'haifa_cs');
  expect(cs.map((row) => row.average)).toEqual([105.12, 108.87]);
  expect(cs.map((row) => row.at650?.decision)).toEqual(['below', 'eligible_to_apply']);
  expect(cs.every((row) => row.at650?.score === row.at670?.score)).toBe(true);
  expect(data.faq[1].answer).toContain('ההרשמה למחזור זה נסגרה');
  expect(data.faq[3].answer).toContain('ציוני הפרקים נשארים קבועים');
  expect(data.rows.every((row) => !['afeka_cs', 'bgu_psychology'].includes(row.id))).toBe(true);
});

it('withholds eligibility when source authority is unavailable and omits absent catalogue rows', async () => {
  const data = await buildCalculatorExamples(
    getStaticCataloguePrograms().filter((p) => p.id !== 'ono_cs'),
    getStaticCatalogueInstitutions(),
    { status: 'unavailable', states: new Map() },
    new Date('2026-11-28T12:00:00Z'),
  );
  expect(data.rows).toHaveLength(4);
  expect(
    data.rows.every((row) => exampleOutcome(row.at650) === 'אין די מידע לחישוב בדוגמה זו'),
  ).toBe(true);
  expect(data.faq[0].answer).not.toContain('עומדת בתנאי הציון');
});
