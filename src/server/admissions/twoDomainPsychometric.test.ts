import { describe, expect, it, vi } from 'vitest';
import { getStaticCatalogueInstitutions, getStaticCataloguePrograms } from '@/lib/catalogueStatic';
import { technionEnglishGap, technionPsychometric } from '@/lib/technionPsychometric';
import { resultPresentation } from '@/lib/sekhemResultPresentation';
import { resultLabel } from '@/lib/studyJourney';
import {
  technionWinterSubjectRecord,
  technionWinterThresholdsHtml,
} from '@/test/technionWinterThresholds';
import { evaluateAdmissionsForProgram } from './evaluator';

vi.mock('server-only', () => ({}));

const sections = {
  psychometricVerbal: 130,
  psychometricMath: 140,
  psychometricEnglish: 100,
  bagrutSubjectRecord: technionWinterSubjectRecord,
};

describe('Technion two-domain scores', () => {
  it.each([
    [130, 140, 100, 659],
    [140, 130, 100, 659],
    [130, 100, 140, 614],
    [144, 144, 144, 750],
    [144, 144, 145, 751],
    [150, 150, 150, 800],
  ])('combines V %i, Q %i and English %i into %i', (v, q, e, total) => {
    expect(technionPsychometric(v, q, e)).toBe(total);
  });
  it('includes both English minima', () => {
    expect(technionEnglishGap(103, false)).toBe('חסרה לכם נקודה אחת באנגלית');
    expect(technionEnglishGap(104, false)).toBeUndefined();
    expect(technionEnglishGap(119, true)).toBe('חסרה לכם נקודה אחת באנגלית');
    expect(technionEnglishGap(120, true)).toBeUndefined();
  });
  it.each([
    ['technion_ee', 4],
    ['technion_medicine', 20],
    ['medicine', 20],
  ] as const)(
    'returns the English gap for %s before remote calculation or medicine screening',
    async (degreeId, gap) => {
      const program = getStaticCataloguePrograms().find((p) => p.id === degreeId)!;
      const fetcher = vi.fn<typeof fetch>();
      const report = await evaluateAdmissionsForProgram({
        input: { degreeId, extraInputs: { ...sections, psychometricFormat: 'two_domain' } },
        program: { ...program, linkedInstitutionIds: ['technion', 'huji', 'haifa', 'tau'] },
        institutions: getStaticCatalogueInstitutions(),
        freshnessStatesBySourceId: new Map(),
        fetcher,
      });
      const row = report.results.find((result) => result.linkedInstitutionId === 'technion')!;
      const text = `חסרות לכם ${gap} נקודות באנגלית`;
      expect(row).toMatchObject({ decision: 'below', explanation: text });
      expect(resultPresentation(row)).toMatchObject({ text, tone: 'negative' });
      expect(resultLabel(row, false, false, degreeId)).toEqual({ label: text, group: 'improve' });
      for (const id of ['huji', 'haifa', 'tau']) {
        const other = report.results.find((r) => r.linkedInstitutionId === id);
        expect(other).toMatchObject({
          kind: 'needs_input',
          decision: 'unknown',
          psychometricRequirement: 'reported_score',
        });
        expect(other?.score).toBeUndefined();
      }
      expect(fetcher).not.toHaveBeenCalled();
    },
  );
  it.each([
    ['classic', 700],
    ['two_domain', 664],
  ] as const)(
    'uses only the %s score for the existing Technion route',
    async (format, expected) => {
      const program = getStaticCataloguePrograms().find((p) => p.id === 'technion_ee')!;
      const fetcher = vi.fn<typeof fetch>(
        async (url) =>
          new Response(
            String(url).includes('technion-calculators-sum.php')
              ? 'הסכם לדיוני הקבלה הוא:91.5'
              : technionWinterThresholdsHtml,
          ),
      );
      const report = await evaluateAdmissionsForProgram({
        program,
        institutions: getStaticCatalogueInstitutions(),
        freshnessStatesBySourceId: new Map(),
        fetcher,
        input: {
          degreeId: program.id,
          bagrut: 110,
          ...(format === 'classic'
            ? { psychometric: 700, extraInputs: sections }
            : {
                extraInputs: { ...sections, psychometricFormat: format, psychometricEnglish: 104 },
              }),
        },
      });
      const request = fetcher.mock.calls.find(([url]) =>
        String(url).includes('technion-calculators-sum.php'),
      );
      expect(new URLSearchParams(String(request?.[1]?.body)).get('psychometry')).toBe(
        String(expected),
      );
      expect(report.results[0]).toMatchObject({
        decision: 'unknown',
        score: 91.5,
        requiredInputs: ['physics_units'],
      });
      expect(report.input.psychometric).toBe(format === 'classic' ? 700 : undefined);
    },
  );
});
