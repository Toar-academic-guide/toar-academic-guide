// @vitest-environment jsdom
import { FORMULA_BACKED_VERIFICATION_LEDGER } from '@/data/admissions/formulaBackedVerificationLedger';

import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import CalculatorResults from '@/components/CalculatorResults';
import { evaluateAdmissionsForProgram } from '@/server/admissions/evaluator';

vi.mock('server-only', () => ({}));
import { evaluateOnoPublishedRoutes } from '@/server/admissions/onoPublishedRoutesEvaluation';
import { evaluateBatchBManualPath } from '@/server/admissions/batchBManualPathEvaluation';
import { getStaticCatalogueInstitutions } from '@/lib/catalogueStatic';
import { evaluateColmanBagrutResult } from '@/server/admissions/colmanBagrutEvaluation';
import qaReplay from '../../docs/admissions-verification/evidence/2026-10-29-haifa-qa-replay.json';
import type {
  AdmissionsEvaluationInput as AdmissionsEvaluationRequest,
  AdmissionsEvaluationResult,
} from '@/types/admissionsEvaluation';
import type { AdmissionsEvaluationReport } from '@/types/admissionsEvaluation';
import { getStaticCataloguePrograms } from '@/lib/catalogueStatic';

const hoistedMocks = vi.hoisted(() => ({
  fetchAdmissionsEvaluation: vi.fn(),
  fetchTauComputerScienceRoutes: vi.fn(),
  push: vi.fn(),
  posthogCapture: vi.fn(),
  user: null as { id: string } | null,
}));

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: hoistedMocks.push }) }));
vi.mock('@/context/AuthContext', () => ({ useAuth: () => ({ user: hoistedMocks.user }) }));

vi.mock('@/lib/admissionsEvaluationClient', () => ({
  AdmissionsEvaluationApiError: class AdmissionsEvaluationApiError extends Error {
    code: string;

    constructor(message: string, code = 'ADMISSIONS_EVALUATION_REQUEST_FAILED') {
      super(message);
      this.code = code;
    }
  },
  fetchAdmissionsEvaluation: hoistedMocks.fetchAdmissionsEvaluation,
}));

vi.mock('@/lib/admissionsRouteClient', () => ({
  AdmissionsRouteApiError: class AdmissionsRouteApiError extends Error {
    code: string;
    constructor(message: string, code = 'ADMISSIONS_ROUTE_REQUEST_FAILED') {
      super(message);
      this.code = code;
    }
  },
  fetchComputerScienceRoutes: hoistedMocks.fetchTauComputerScienceRoutes,
}));

vi.mock('posthog-js', () => ({
  default: {
    capture: hoistedMocks.posthogCapture,
  },
}));

const programs = getStaticCataloguePrograms();

// Amit ruling 2026-10-25 07:30 via Jorje
it.each([
  // Approved test update, Jorje 2026-10-29
  [95, 'ציון הקבלה שלכם 95, מעל סף הזימון המשוער (92)', 'text-green-700'],
  // Approved test update, Jorje 2026-10-29
  [84.5, 'ציון הקבלה שלכם 84.5, מתחת לסף הזימון המשוער (92)', 'text-slate-500'],
  // Approved test update, Jorje 2026-10-28
  // Approved test update, Jorje 2026-10-29
  [92, 'ציון הקבלה שלכם 92, בסף הזימון המשוער (92)', 'text-green-700'],
] as const)(
  'renders one medicine comparison for sekem %s without an admission verdict',
  async (score, comparison, color) => {
    hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(
      report([
        {
          institution: {
            id: 'technion',
            name: 'הטכניון – מכון טכנולוגי לישראל',
            region: 'north',
            domain: 'technion.ac.il',
          },
          linkedInstitutionId: 'technion',
          capability: 'score_only',
          kind: 'exact',
          decision: 'unknown',
          confidence: 'medium',
          score,
          scoreLabel: 'סכם',
          sourceLabel: 'סכם לרפואה',
          explanation:
            'סף זימון משוער למבחן המו"ר: 92 (הערכה). זהו סף זימון משוער בלבד, ולא סף קבלה לרפואה.',
          nextAction: 'בדקו באתר הטכניון את תנאי המיון והקבלה העדכניים לרפואה.',
          officialUrls: ['https://admissions.technion.ac.il/calculator/'],
        },
      ]),
    );
    render(
      <CalculatorResults
        degreeId="technion_medicine"
        programs={programs}
        psychometric={720}
        bagrut={110}
        onBack={() => {}}
      />,
    );
    expect(await screen.findByText('קבלה דרך מבחני מו"ר')).toBeTruthy();
    // Amit ruling 2026-10-25 08:01 via Jorje
    const chip = screen.getByLabelText('הטכניון – מכון טכנולוגי לישראל: קבלה דרך מבחני מו"ר');
    expect(chip.classList.contains('bg-[#34D399]')).toBe(true);
    expect(chip.className).not.toMatch(/violet|purple/);
    const line = screen.getByText(comparison, { exact: true });
    expect(line.classList.contains(color)).toBe(true);
    expect(line.className).not.toMatch(/red|rose|amber|yellow|danger|warning/);
    // Approved test update, Jorje 2026-10-29
    expect(screen.getAllByText(/ציון הקבלה שלכם/)).toHaveLength(1);
    expect(screen.queryByText('אין הכרעת קבלה')).toBeNull();
    expect(screen.queryByText(/סף זימון משוער למבחן המו"ר/)).toBeNull();
    expect(screen.queryByText(/סכם לרפואה|סכם 84\.5|סכם 95|סכם 92/)).toBeNull();
    expect(screen.queryByLabelText(/הטכניון.*(?:מתחת לסף|מתקבל\/ת|אפשר להגיש מועמדות)/)).toBeNull();
    expect(screen.getByRole('link', { name: 'לאתר המוסד' }).getAttribute('href')).toBe(
      'https://admissions.technion.ac.il/calculator/?utm_source=myway&utm_medium=referral',
    );
  },
);

function report(results: AdmissionsEvaluationReport['results']): AdmissionsEvaluationReport {
  return {
    generatedAt: '2026-06-27T00:00:00.000Z',
    evaluatorVersion: 'admissions-evaluator-v1',
    inputDigest: 'sha256:test',
    input: {
      degreeId: 'tau_cs',
      psychometric: 700,
      bagrut: 110,
    },
    program: {
      id: 'tau_cs',
      name: 'מדעי המחשב',
    },
    results,
  };
}

function route(id: string, durationWeeks: number, effortPoints: number) {
  return {
    id,
    actions: [
      {
        id,
        kind: id.startsWith('psychometric')
          ? ('psychometric' as const)
          : ('improve_grade' as const),
        ...(id.startsWith('psychometric')
          ? { from: 680, to: 700 }
          : { subjectId: 'history', fromGrade: 80, toGrade: 95 }),
      },
    ],
    afterProfile: { psychometric: 700, subjects: [] },
    estimate: {
      durationWeeks,
      effortPoints,
      estimateVersion: 'standard-estimates-test',
      owner: 'Toar admissions editorial',
      effectiveDate: '2026-07-20',
      eligibility: 'Test estimate.',
      rationale: 'Test estimate.',
    },
    verification: { eligible: true, margin: 1, score: 707, cutoff: 706 },
  };
}

describe('CalculatorResults', () => {
  it('shows follow links after the institution results', async () => {
    const result = qaReplay.h1.result as AdmissionsEvaluationResult;
    hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(report([result]));
    render(
      <CalculatorResults
        degreeId="haifa_psychology"
        programs={programs}
        psychometric={700}
        bagrut={86}
        onBack={() => {}}
      />,
    );
    const resultExplanation = await screen.findByText(result.explanation, { exact: true });
    const instagram = screen.getByRole('link', { name: 'אינסטגרם של MyWay' });
    const tiktok = screen.getByRole('link', { name: 'טיקטוק של MyWay' });
    expect(instagram.getAttribute('href')).toBe('https://www.instagram.com/findmyway_il/');
    expect(tiktok.getAttribute('href')).toBe('https://www.tiktok.com/@myway_study');
    expect(
      resultExplanation.compareDocumentPosition(instagram) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it.each([
    ['haifa', 'authority_unavailable'],
    ['haifa', 'tracked_missing_rule'],
    ['bgu', 'tracked_missing_rule'],
  ] as const)(
    'H1 hides the no-calculation status chip only for Haifa (%s, %s)',
    async (institutionId, kind) => {
      const captured = institutionId === 'haifa' ? qaReplay.h1.result : qaReplay.h1.bgu.result;
      const result = { ...captured, kind, capability: kind } as AdmissionsEvaluationResult;
      hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(report([result]));
      render(
        <CalculatorResults
          degreeId={institutionId === 'haifa' ? 'haifa_psychology' : qaReplay.h1.bgu.programId}
          programs={programs}
          psychometric={700}
          bagrut={86}
          onBack={() => {}}
        />,
      );
      expect(await screen.findByText(result.explanation, { exact: true })).toBeTruthy();
      expect(screen.getByRole('link', { name: 'לאתר המוסד' })).toBeTruthy();
      if (institutionId === 'haifa') {
        expect(screen.queryByLabelText(/^אוניברסיטת חיפה: /)).toBeNull();
        expect(screen.queryByText('האימות טרם הושלם')).toBeNull();
        expect(screen.queryByText('חסר אימות רשמי')).toBeNull();
      } else {
        expect(screen.getByLabelText(`${result.institution.name}: חסר אימות רשמי`)).toBeTruthy();
        expect(screen.getByText('חסר אימות רשמי')).toBeTruthy();
      }
    },
  );

  it.each([
    ['haifa', 'authority_unavailable', true],
    ['haifa', 'tracked_missing_rule', true],
    ['bgu', 'authority_unavailable', true],
    ['bgu', 'tracked_missing_rule', true],
    ['bgu', 'authority_unavailable', false],
    ['bgu', 'tracked_missing_rule', false],
  ] as const)(
    'H1 shows %s %s API explanation and all links (sources=%s)',
    async (institutionId, kind, hasSources) => {
      const captured = institutionId === 'haifa' ? qaReplay.h1.result : qaReplay.h1.bgu.result;
      const result = {
        ...captured,
        kind,
        capability: kind,
        officialUrls: hasSources ? captured.officialUrls : [],
      } as AdmissionsEvaluationResult;
      const degreeId = institutionId === 'haifa' ? 'haifa_psychology' : qaReplay.h1.bgu.programId;
      hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(report([result]));
      render(
        <CalculatorResults
          degreeId={degreeId}
          programs={programs}
          psychometric={700}
          bagrut={qaReplay.h1.request.bagrut}
          onBack={() => {}}
        />,
      );
      expect(await screen.findByText(result.explanation, { exact: true })).toBeTruthy();
      if (hasSources) {
        for (const source of captured.officialUrls) {
          const expected = new URL(source);
          const link = screen.getAllByRole('link').find((element) => {
            const actual = new URL(element.getAttribute('href')!, window.location.origin);
            return actual.origin === expected.origin && actual.pathname === expected.pathname;
          });
          expect(link, source).toBeTruthy();
          expect(link!.textContent).not.toContain('מקור');
          expect(new URL(link!.getAttribute('href')!).searchParams.get('utm_source')).toBe('myway');
        }
      } else {
        expect(screen.getByRole('link', { name: 'לאתר המוסד' }).getAttribute('href')).toMatch(
          /^https:\/\//,
        );
      }
    },
  );

  it.each([
    ['medicine', 'tau', 'authority_unavailable'],
    ['tau_medicine', 'tau', 'authority_unavailable'],
    ['physiotherapy', 'tau', 'authority_unavailable'],
    ['colmgmt_cs', 'colman', 'authority_unavailable'],
    ['colmgmt_cs', 'colman', 'tracked_missing_rule'],
  ] as const)(
    'H1 Latin fallback on CalculatorResults for %s at %s (%s) retains official links',
    async (programId, institutionId, kind) => {
      const program = getStaticCataloguePrograms().find((p) => p.id === programId)!;
      const institution = getStaticCatalogueInstitutions().find((i) => i.id === institutionId)!;
      const evaluation = await evaluateAdmissionsForProgram({
        program: { ...program, linkedInstitutionIds: [institutionId] },
        institutions: [institution],
        input: {
          ...qaReplay.h1.request,
          degreeId: programId,
        } as unknown as AdmissionsEvaluationRequest,
        freshnessStatesBySourceId: new Map(),
        fetcher: vi
          .fn<typeof fetch>()
          .mockRejectedValue(new Error('No live requests in H1 regression')),
        now: new Date('2026-10-29T00:00:00Z'),
      });
      // The named routes currently hit earlier Hebrew requirements/policy gates.
      // Retain the evaluator's result shape and real links; replay the existing English
      // ledger note as an unavailable API result, without inventing prose or live evidence.
      const apiResult: AdmissionsEvaluationResult = {
        ...evaluation.results[0],
        kind,
        capability: kind,
        degradationReason: undefined,
        officialUrls: evaluation.results[0].officialUrls ?? [
          FORMULA_BACKED_VERIFICATION_LEDGER.find(
            (row) => row.pairId === `${programId}__${institutionId}`,
          )!.sourceUrl,
        ],
        explanation: FORMULA_BACKED_VERIFICATION_LEDGER.find(
          (row) => row.pairId === `${programId}__${institutionId}`,
        )!.reason,
      };
      expect(apiResult.kind).toBe(kind);
      expect(apiResult.explanation).toMatch(/[a-zA-Z]/);
      expect(apiResult.officialUrls?.length).toBeGreaterThan(0);
      const generic =
        kind === 'authority_unavailable'
          ? 'נתוני הקבלה הדרושים לחישוב אינם זמינים כרגע. אפשר לבדוק ישירות באתר המוסד.'
          : // Approved copy update, Amit via Jorje 2026-10-29 (sales-copy rows 6)
            'תנאי הקבלה כאן למטה. רוצים תשובה אישית? השאירו פרטים והמוסד יחזור אליכם.';

      hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(report([apiResult]));
      render(
        <CalculatorResults
          degreeId={programId}
          programs={programs}
          psychometric={700}
          bagrut={86}
          onBack={() => {}}
        />,
      );
      expect(await screen.findByText(generic, { exact: true })).toBeTruthy();
      expect(screen.queryByText(apiResult.explanation, { exact: true })).toBeNull();
      for (const source of apiResult.officialUrls!) {
        const expected = new URL(source);
        expect(
          screen.getAllByRole('link').some((element) => {
            const actual = new URL(element.getAttribute('href')!, window.location.origin);
            return actual.origin === expected.origin && actual.pathname === expected.pathname;
          }),
          source,
        ).toBe(true);
      }
    },
  );
  it.each([
    // Approved copy update, Amit via Jorje 2026-10-29 (sales-copy rows 1)
    [85, 'עוברים את הסף ✓'],
    // Approved copy update, Amit via Jorje 2026-10-29 (sales-copy rows 2)
    [84.99, 'חסרות לכם 0.01 נקודות בממוצע בגרות משוקלל — מסלול בגרות (84.99 לעומת סף של 85)'],
  ])(
    'labels the Colman route for average %s and provides profile editing',
    async (average, label) => {
      const onCompleteAcademicProfile = vi.fn();
      const result = evaluateColmanBagrutResult({
        institution: { id: 'colman', name: 'מכללת ניהול – לימודים אקדמיים', region: 'center' },
        input: {
          degreeId: 'colmgmt_cs',
          extraInputs: {
            colmanBagrutAverage: average as number,
            colmanBagrutCertificateConfirmed: true,
            mathUnits: 5,
            mathGrade: 70,
          },
        },
      });
      hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(report([result]));
      render(
        <CalculatorResults
          degreeId="colmgmt_cs"
          programs={programs}
          onBack={vi.fn()}
          onCompleteAcademicProfile={onCompleteAcademicProfile}
        />,
      );
      expect(await screen.findByText(label)).toBeTruthy();
      if (average === 84.99) expect(screen.getByText(/מסלול בגרות 84.99/)).toBeTruthy();
      fireEvent.click(
        screen.getByRole('button', { name: 'עדכון נתוני מסלול הבגרות בפרופיל האקדמי' }),
      );
      expect(onCompleteAcademicProfile).toHaveBeenCalledOnce();
    },
  );
  it('sends an explicit Haifa track, clears partner confirmation when switching and labels the unverified option', async () => {
    hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(report([]));
    render(
      <CalculatorResults
        degreeId="haifa_infosystems"
        programs={programs}
        psychometric={800}
        bagrut={120}
        onBack={() => {}}
      />,
    );
    const selector = screen.getByLabelText('מסלול מערכות מידע בחיפה');
    expect(selector).toHaveProperty('value', '');
    fireEvent.change(selector, { target: { value: 'computer_science' } });
    fireEvent.change(screen.getByLabelText('האם אתם עומדים בתנאי הקבלה של החוג השני?'), {
      target: { value: 'true' },
    });
    await waitFor(() =>
      expect(hoistedMocks.fetchAdmissionsEvaluation).toHaveBeenLastCalledWith(
        expect.objectContaining({
          extraInputs: expect.objectContaining({
            haifaInformationSystemsTrack: 'computer_science',
            haifaInformationSystemsPartnerRequirementsConfirmed: true,
          }),
        }),
      ),
    );
    fireEvent.change(selector, { target: { value: 'mathematics' } });
    expect(screen.getByLabelText('האם אתם עומדים בתנאי הקבלה של החוג השני?')).toHaveProperty(
      'value',
      '',
    );
    await waitFor(() =>
      expect(hoistedMocks.fetchAdmissionsEvaluation).toHaveBeenLastCalledWith(
        expect.objectContaining({
          extraInputs: expect.objectContaining({
            haifaInformationSystemsTrack: 'mathematics',
            haifaInformationSystemsPartnerRequirementsConfirmed: undefined,
          }),
        }),
      ),
    );
    fireEvent.change(selector, { target: { value: 'single_major' } });
    expect(await screen.findByText(/המיפוי של המסלול החד־חוגי הרגיל/)).toBeTruthy();
    expect(screen.queryByLabelText('האם אתם עומדים בתנאי הקבלה של החוג השני?')).toBeNull();
  });
  it.each([
    [680, 110, 'אפשר להגיש מועמדות', 'עומדים', 'עומדים'],
    [680, 90, 'לא עומד/ת בתנאי הסף', 'עומדים', 'לא עומדים'],
    [500, 110, 'לא עומד/ת בתנאי הסף', 'לא עומדים', 'עומדים'],
  ])(
    'renders TAU architecture screening and checked floors for %s / English %s',
    async (psychometric, english, label, psychStatus, englishStatus) => {
      const program = {
        ...programs.find((row) => row.id === 'architecture')!,
        linkedInstitutionIds: ['tau'],
      };
      const evaluation = await evaluateAdmissionsForProgram({
        program,
        institutions: getStaticCatalogueInstitutions(),
        input: {
          degreeId: 'architecture',
          psychometric,
          bagrut: 110,
          extraInputs: { psychometricEnglish: english, mathUnits: 5, mathGrade: 70 },
        },
        freshnessStatesBySourceId: new Map(),
        fetcher: vi.fn<typeof fetch>(),
      });
      hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(evaluation);
      render(
        <CalculatorResults
          degreeId="architecture"
          programs={[program]}
          psychometric={psychometric}
          bagrut={110}
          onBack={() => {}}
        />,
      );
      expect(await screen.findByText('נדרש מיון נוסף', { exact: true })).toBeTruthy();
      expect(screen.getByLabelText(`אוניברסיטת תל אביב: ${label}`)).toBeTruthy();
      expect(screen.getByText(/אוניברסיטת תל אביב מחליטה על הקבלה לאחריו/)).toBeTruthy();
      const table = screen.getByRole('table', { name: 'בדיקת תנאי הסף לפי הציונים שלכם' });
      const studentMathsValue = within(table).getByRole('cell', {
        name: (name) => name.replace(/\u00a0/g, ' ') === '5 יח״ל, 70',
      });
      expect(studentMathsValue.className).not.toMatch(
        /whitespace-nowrap|break-all|break-words|\[overflow-wrap:anywhere\]|wrap-anywhere/,
      );
      expect(studentMathsValue.textContent).toBe('5\u00a0יח״ל, 70');
      expect(
        within(table).getByRole('columnheader', { name: 'שלכם' }).classList.contains('w-[25%]'),
      ).toBe(true);
      expect(
        within(table).getByRole('columnheader', { name: 'בדיקה' }).classList.contains('w-[30%]'),
      ).toBe(true);
      expect(
        within(table).getByRole('row', { name: `פסיכומטרי 551 ${psychometric} ${psychStatus}` }),
      ).toBeTruthy();
      expect(
        within(table).getByRole('row', {
          name: `אנגלית בפסיכומטרי 100 ${english} ${englishStatus}`,
        }),
      ).toBeTruthy();
      expect(screen.queryByRole('link', { name: 'תנאי קבלה' })).toBeNull();
      expect(screen.queryByText(/האימות.*טרם הושלם|בר-אילן|679|629/)).toBeNull();
      expect(screen.queryByText(/הערכה: חישבנו לפי הממוצע הכללי/)).toBeNull();
      expect(screen.queryByText('מתקבלים', { exact: true })).toBeNull();
      expect(evaluation.results[0].decision).toBe(
        english < 100 || psychometric < 551 ? 'below' : 'unknown',
      );
    },
  );

  it('renders BIU CS student values with wrapping only between whole unit tokens', async () => {
    const program = programs.find((row) => row.id === 'biu_cs')!;
    const evaluation = await evaluateAdmissionsForProgram({
      program,
      institutions: getStaticCatalogueInstitutions(),
      input: {
        degreeId: 'biu_cs',
        bagrut: 105,
        psychometric: 700,
        extraInputs: {
          psychometricEnglish: 110,
          bagrutSubjectRecord: {
            schemaVersion: 1,
            sector: 'jewish',
            subjects: [{ subjectId: 'mathematics', units: 4, grade: 100 }],
          },
        },
      },
      freshnessStatesBySourceId: new Map(),
      fetcher: vi.fn<typeof fetch>(),
    });
    hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(evaluation);
    render(
      <CalculatorResults
        degreeId="biu_cs"
        programs={[program]}
        psychometric={700}
        bagrut={105}
        onBack={() => {}}
      />,
    );
    const table = await screen.findByRole('table', { name: 'בדיקת תנאי הסף לפי הציונים שלכם' });
    const studentMathsValues = within(table).getAllByRole('cell', {
      name: (name) => name.replace(/\u00a0/g, ' ') === '4 יח״ל בציון 100',
    });
    for (const cell of studentMathsValues) {
      expect(cell.className).not.toMatch(
        /whitespace-nowrap|break-all|break-words|\[overflow-wrap:anywhere\]|wrap-anywhere/,
      );
      expect(cell.textContent).toBe('4\u00a0יח״ל בציון\u00a0100');
    }
  });

  it.each([
    [680, 110, 90],
    [500, 110, 110],
  ])(
    'never shows "אפשר להגיש מועמדות" for TAU architecture when a floor fails (psy %s, bagrut %s, English %s)',
    async (psychometric, bagrut, english) => {
      const program = {
        ...programs.find((row) => row.id === 'architecture')!,
        linkedInstitutionIds: ['tau'],
      };
      const evaluation = await evaluateAdmissionsForProgram({
        program,
        institutions: getStaticCatalogueInstitutions(),
        input: {
          degreeId: 'architecture',
          psychometric,
          bagrut,
          extraInputs: { psychometricEnglish: english, mathUnits: 5, mathGrade: 70 },
        },
        freshnessStatesBySourceId: new Map(),
        fetcher: vi.fn<typeof fetch>(),
      });
      expect(evaluation.results[0].linkedInstitutionId).toBe('tau');
      expect(evaluation.results[0].decision).toBe('below');
      hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(evaluation);
      render(
        <CalculatorResults
          degreeId="architecture"
          programs={[program]}
          psychometric={psychometric}
          bagrut={bagrut}
          onBack={() => {}}
        />,
      );
      expect(await screen.findByLabelText('אוניברסיטת תל אביב: לא עומד/ת בתנאי הסף')).toBeTruthy();
      expect(screen.getByText('לא עומד/ת בתנאי הסף', { exact: true })).toBeTruthy();
      expect(screen.queryByText('אפשר להגיש מועמדות')).toBeNull();
      expect(screen.queryByLabelText(/אפשר להגיש מועמדות/)).toBeNull();
    },
  );

  it.each([
    ['maths', 'מתמטיקה', { psychometricEnglish: 110 }],
    ['English', 'אנגלית בפסיכומטרי', { mathUnits: 5, mathGrade: 70 }],
  ] as const)(
    'never shows "אפשר להגיש מועמדות" for TAU architecture when %s is missing',
    async (_missingInput, floorLabel, extraInputs) => {
      const program = {
        ...programs.find((row) => row.id === 'architecture')!,
        linkedInstitutionIds: ['tau'],
      };
      const evaluation = await evaluateAdmissionsForProgram({
        program,
        institutions: getStaticCatalogueInstitutions(),
        input: {
          degreeId: 'architecture',
          psychometric: 680,
          bagrut: 110,
          extraInputs,
        },
        freshnessStatesBySourceId: new Map(),
        fetcher: vi.fn<typeof fetch>(),
      });
      const result = evaluation.results[0];
      expect(result.linkedInstitutionId).toBe('tau');
      expect(result.kind).toBe('manual_gate');
      expect(result.decision).toBe('unknown');
      expect(result.floorChecks?.find((floor) => floor.label === floorLabel)?.status).toBe(
        'missing',
      );
      hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(evaluation);
      render(
        <CalculatorResults
          degreeId="architecture"
          programs={[program]}
          psychometric={680}
          bagrut={110}
          onBack={() => {}}
        />,
      );
      expect(await screen.findByText('נדרש מיון נוסף', { exact: true })).toBeTruthy();
      expect(screen.queryByText('אפשר להגיש מועמדות')).toBeNull();
      expect(screen.queryByLabelText(/אפשר להגיש מועמדות/)).toBeNull();
      expect(screen.getByLabelText('אוניברסיטת תל אביב: נדרשים נתונים')).toBeTruthy();
    },
  );

  it('renders TAU architecture maths as three whole lines with a non-wrapping needs-input badge', async () => {
    const program = {
      ...programs.find((row) => row.id === 'architecture')!,
      linkedInstitutionIds: ['tau'],
    };
    const evaluation = await evaluateAdmissionsForProgram({
      program,
      institutions: getStaticCatalogueInstitutions(),
      input: {
        degreeId: 'architecture',
        psychometric: 680,
        bagrut: 110,
        extraInputs: { psychometricEnglish: 110 },
      },
      freshnessStatesBySourceId: new Map(),
      fetcher: vi.fn<typeof fetch>(),
    });
    hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(evaluation);
    render(
      <CalculatorResults
        degreeId="architecture"
        programs={[program]}
        psychometric={680}
        bagrut={110}
        onBack={() => {}}
      />,
    );
    const badge = await screen.findByLabelText('אוניברסיטת תל אביב: נדרשים נתונים');
    expect(badge.classList.contains('whitespace-nowrap')).toBe(true);
    expect(badge.classList.contains('shrink-0')).toBe(true);

    const table = screen.getByRole('table', { name: 'בדיקת תנאי הסף לפי הציונים שלכם' });
    const mathsRow = within(table).getByRole('rowheader', { name: 'מתמטיקה' }).closest('tr')!;
    const mathsRequirement = within(mathsRow).getAllByRole('cell')[0];
    expect(table.querySelectorAll('td[colspan]')).toHaveLength(0);
    const lines = [...mathsRequirement.children];
    expect(lines.map((line) => line.textContent)).toEqual([
      '5 יח״ל: 70',
      '4 יח״ל: 80',
      '3 יח״ל: 90',
    ]);
    for (const line of lines) {
      expect(line.classList.contains('block')).toBe(true);
      expect(line.classList.contains('whitespace-nowrap')).toBe(true);
    }
  });

  it('allows the TAU architecture apply badge with no verdict when every floor passes', async () => {
    const program = {
      ...programs.find((row) => row.id === 'architecture')!,
      linkedInstitutionIds: ['tau'],
    };
    const evaluation = await evaluateAdmissionsForProgram({
      program,
      institutions: getStaticCatalogueInstitutions(),
      input: {
        degreeId: 'architecture',
        psychometric: 680,
        bagrut: 110,
        extraInputs: { psychometricEnglish: 110, mathUnits: 5, mathGrade: 70 },
      },
      freshnessStatesBySourceId: new Map(),
      fetcher: vi.fn<typeof fetch>(),
    });
    const result = evaluation.results[0];
    expect(result.linkedInstitutionId).toBe('tau');
    expect(result.decision).toBe('unknown');
    expect(result.floorChecks).toHaveLength(3);
    expect(result.floorChecks!.every((floor) => floor.status === 'pass')).toBe(true);
    hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(evaluation);
    render(
      <CalculatorResults
        degreeId="architecture"
        programs={[program]}
        psychometric={680}
        bagrut={110}
        onBack={() => {}}
      />,
    );
    expect(await screen.findByLabelText('אוניברסיטת תל אביב: אפשר להגיש מועמדות')).toBeTruthy();
    const table = screen.getByRole('table', { name: 'בדיקת תנאי הסף לפי הציונים שלכם' });
    const englishCondition = within(table).getByRole('rowheader', { name: 'אנגלית בפסיכומטרי' });
    for (const className of [
      '[overflow-wrap:anywhere]',
      'break-all',
      'break-words',
      'wrap-anywhere',
      'wrap-break-word',
    ]) {
      expect([...englishCondition.classList]).not.toContain(className);
    }
    for (const property of ['word-break', 'overflow-wrap', 'word-wrap']) {
      expect(englishCondition.style.getPropertyValue(property)).toBe('');
    }
  });

  it('labels Technion Architecture eligibility as conditional on available places', async () => {
    hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(
      report([
        {
          institution: { id: 'technion', name: 'הטכניון', region: 'north' },
          linkedInstitutionId: 'technion',
          capability: 'exact',
          kind: 'manual_gate',
          decision: 'eligible_to_apply',
          confidence: 'high',
          score: 97.5,
          threshold: 85,
          sourceLabel: 'עמידה בתנאים — על בסיס מקום פנוי',
          explanation: 'הקבלה תלויה במקום פנוי ובהחלטה הסופית של הטכניון.',
          nextAction: 'בדקו מקום פנוי עם הטכניון.',
        },
      ]),
    );
    render(
      <CalculatorResults
        degreeId="architecture"
        programs={programs}
        psychometric={730}
        bagrut={100}
        onBack={() => {}}
      />,
    );
    expect(await screen.findByText('עמידה בתנאים — בכפוף למקום פנוי')).toBeTruthy();
    expect(screen.queryByText('מתקבל/ת')).toBeNull();
  });

  beforeEach(() => {
    vi.restoreAllMocks();
    hoistedMocks.user = null;
    hoistedMocks.fetchAdmissionsEvaluation.mockReset();
    hoistedMocks.fetchTauComputerScienceRoutes.mockReset();
    hoistedMocks.posthogCapture.mockReset();
  });
  it.each(['tau', 'bgu'] as const)(
    'preserves the %s alert target through signup',
    async (institution) => {
      hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(
        report([
          {
            institution: {
              id: institution,
              name: institution === 'tau' ? 'אוניברסיטת תל אביב' : 'אוניברסיטת בן גוריון',
              region: institution === 'tau' ? 'center' : 'south',
            },
            linkedInstitutionId: institution,
            capability: 'exact',
            kind: 'exact',
            decision: 'below',
            confidence: 'high',
            sourceLabel: 'אימות רשמי',
            explanation: 'מתחת לסף',
            nextAction: 'השלימו נתונים',
            score: 690,
            threshold: 706,
          },
        ]),
      );
      render(
        <CalculatorResults
          degreeId={`${institution}_cs`}
          programs={programs}
          psychometric={680}
          bagrut={108}
          onBack={() => {}}
        />,
      );
      fireEvent.click(await screen.findByRole('button', { name: 'אשרו והפעילו מעקב' }));
      expect(hoistedMocks.push).toHaveBeenCalledWith(expect.stringContaining(`${institution}_cs`));
    },
  );

  it('labels exact Management eligibility as eligible to apply, without asking for more data', async () => {
    hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(
      report([
        {
          institution: { id: 'tau', name: 'אוניברסיטת תל אביב', region: 'center' },
          linkedInstitutionId: 'tau',
          capability: 'exact',
          kind: 'exact',
          decision: 'eligible_to_apply',
          confidence: 'high',
          score: 639,
          threshold: 610,
          sourceLabel: 'תנאי קבלה רשמיים לניהול',
          explanation: 'עומדים בתנאי אפיק PMA (PMA 835).',
          nextAction: 'בדקו את תנאי החוג השני.',
        },
      ]),
    );
    render(
      <CalculatorResults
        degreeId="tau_business"
        programs={programs}
        psychometric={605}
        bagrut={100}
        onBack={() => {}}
      />,
    );
    expect(await screen.findByLabelText('אוניברסיטת תל אביב: אפשר להגיש מועמדות')).toBeTruthy();
    expect(screen.queryByText('נדרשים נתונים')).toBeNull();
    expect(screen.queryByText('מתקבל/ת')).toBeNull();
  });

  it('shows accepted Ono nursing scores with a small interview footnote', async () => {
    const result = evaluateBatchBManualPath({
      input: { degreeId: 'ono_nursing', psychometric: 520, bagrut: 85 },
      institution: getStaticCatalogueInstitutions().find((i) => i.id === 'ono')!,
    })!;
    hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(report([result]));
    render(
      <CalculatorResults
        degreeId="ono_nursing"
        programs={programs}
        psychometric={520}
        bagrut={85}
        onBack={vi.fn()}
      />,
    );
    expect(await screen.findByText('מתקבלים')).toBeTruthy();
    // Approved copy update, Amit via Jorje 2026-10-29 (sales-copy rows 11)
    const footnote = screen.getByText('השלב הבא: ריאיון קבלה.');
    expect(footnote.className).toContain('text-slate-400');
    expect(footnote.className).toContain('text-xs');
    expect(screen.getByText(result.explanation)).toBeTruthy();
    expect(screen.queryByText('תנאים נוספים לבדיקה')).toBeNull();
    expect(screen.queryByText('בהמתנה לעדכון')).toBeNull();
  });

  it.each([
    ['ono_cs', 100],
    ['ono_business', 80],
  ] as const)(
    'keeps %s pending scores and its outstanding conditions unchanged',
    async (degreeId, bagrut) => {
      const result = evaluateOnoPublishedRoutes({
        input: { degreeId, bagrut, psychometric: 420 },
        institution: getStaticCatalogueInstitutions().find((i) => i.id === 'ono')!,
      });
      expect(result.decision).toBe('pending');
      hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(report([result]));
      render(
        <CalculatorResults
          degreeId={degreeId}
          programs={programs}
          bagrut={bagrut}
          psychometric={420}
          onBack={vi.fn()}
        />,
      );
      // Approved copy update, Amit via Jorje 2026-10-29 (sales-copy rows 1)
      expect(await screen.findByText('עוברים את הסף ✓')).toBeTruthy();
      // Approved test update, Jorje 2026-10-25: bagrut_average condition removed (option A)
      expect(screen.queryByText('תנאים נוספים לבדיקה') !== null).toBe(degreeId === 'ono_business');
      expect(screen.queryByText('מתקבלים')).toBeNull();
      // Approved copy update, Amit via Jorje 2026-10-29 (sales-copy rows 11)
      expect(screen.queryByText('השלב הבא: ריאיון קבלה.')).toBeNull();
    },
  );

  it('renders a pending official verdict as waiting, not missing input', async () => {
    hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(
      report([
        {
          institution: { id: 'tau', name: 'אוניברסיטת תל אביב', region: 'center' },
          linkedInstitutionId: 'tau',
          capability: 'exact',
          kind: 'exact',
          decision: 'pending',
          confidence: 'high',
          sourceLabel: 'טווח המתנה רשמי',
          explanation: 'הציון נמצא בטווח המתנה.',
          nextAction: 'המתינו לעדכון.',
          score: 700,
          threshold: 705,
        },
      ]),
    );

    render(
      <CalculatorResults
        degreeId="tau_cs"
        programs={programs}
        psychometric={700}
        bagrut={110}
        onBack={() => {}}
      />,
    );

    expect(await screen.findByText('בהמתנה לעדכון')).toBeTruthy();
    expect(screen.queryByText('נדרשים נתונים')).toBeNull();
  });

  it('withholds route cards until the structured Bagrut profile is complete', async () => {
    hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(
      report([
        {
          institution: { id: 'tau', name: 'אוניברסיטת תל אביב', region: 'center' },
          linkedInstitutionId: 'tau',
          capability: 'exact',
          kind: 'exact',
          decision: 'below',
          confidence: 'high',
          sourceLabel: 'אימות רשמי',
          explanation: 'מתחת לסף',
          nextAction: 'השלימו נתונים',
          score: 690,
          threshold: 706,
        },
      ]),
    );

    render(
      <CalculatorResults
        degreeId="tau_cs"
        programs={programs}
        psychometric={680}
        bagrut={108}
        onBack={() => {}}
        onCompleteAcademicProfile={() => {}}
        academicScores={{
          psychometric: { overall: 680 },
          bagrut: { weightedAverage: 108 },
          admissions: { tauBagrutAverage: 108 },
        }}
      />,
    );

    expect(await screen.findByText('השלמת פרופיל אקדמי')).toBeTruthy();
    expect(hoistedMocks.fetchTauComputerScienceRoutes).not.toHaveBeenCalled();
  });

  it('withholds route cards until the official TAU Bagrut average is available', async () => {
    hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(
      report([
        {
          institution: { id: 'tau', name: 'אוניברסיטת תל אביב', region: 'center' },
          linkedInstitutionId: 'tau',
          capability: 'exact',
          kind: 'exact',
          decision: 'below',
          confidence: 'high',
          sourceLabel: 'אימות רשמי',
          explanation: 'מתחת לסף',
          nextAction: 'השלימו נתונים',
          score: 690,
          threshold: 706,
        },
      ]),
    );

    render(
      <CalculatorResults
        degreeId="tau_cs"
        programs={programs}
        psychometric={680}
        bagrut={108}
        onBack={() => {}}
        onCompleteAcademicProfile={() => {}}
        academicScores={{
          psychometric: { overall: 680 },
          bagrut: {
            weightedAverage: 108,
            subjectRecord: {
              schemaVersion: 1,
              sector: 'jewish',
              subjects: [{ subjectId: 'mathematics', units: 5, grade: 80 }],
            },
          },
        }}
      />,
    );

    expect(await screen.findByText(/ממוצע הבגרות הרשמי של אוניברסיטת תל אביב/)).toBeTruthy();
    expect(hoistedMocks.fetchTauComputerScienceRoutes).not.toHaveBeenCalled();
  });

  it('requires the saved profile scores to match the calculation before requesting a route', async () => {
    hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(
      report([
        {
          institution: { id: 'tau', name: 'אוניברסיטת תל אביב', region: 'center' },
          linkedInstitutionId: 'tau',
          capability: 'exact',
          kind: 'exact',
          decision: 'below',
          confidence: 'high',
          sourceLabel: 'אימות רשמי',
          explanation: 'מתחת לסף',
          nextAction: 'השלימו נתונים',
          score: 690,
          threshold: 706,
        },
      ]),
    );

    render(
      <CalculatorResults
        degreeId="tau_cs"
        programs={programs}
        psychometric={680}
        bagrut={108}
        onBack={() => {}}
        onCompleteAcademicProfile={() => {}}
        academicScores={{
          psychometric: { overall: 690 },
          admissions: { tauBagrutAverage: 108 },
          bagrut: {
            weightedAverage: 108,
            subjectRecord: {
              schemaVersion: 1,
              sector: 'jewish',
              subjects: [{ subjectId: 'mathematics', units: 5, grade: 80 }],
            },
          },
        }}
      />,
    );

    expect(
      await screen.findByText(/יש לעדכן את הפרופיל כך שיתאים לציונים שחושבו כאן/),
    ).toBeTruthy();
    expect(hoistedMocks.fetchTauComputerScienceRoutes).not.toHaveBeenCalled();
  });

  it('renders separate official fastest and lowest-effort route cards', async () => {
    hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(
      report([
        {
          institution: { id: 'tau', name: 'אוניברסיטת תל אביב', region: 'center' },
          linkedInstitutionId: 'tau',
          capability: 'exact',
          kind: 'exact',
          decision: 'below',
          confidence: 'high',
          sourceLabel: 'אימות רשמי',
          explanation: 'מתחת לסף',
          nextAction: 'השלימו נתונים',
          score: 690,
          threshold: 706,
        },
      ]),
    );
    hoistedMocks.fetchTauComputerScienceRoutes.mockResolvedValue({
      status: 'complete',
      fastest: route('psychometric_680_700', 10, 5),
      lowestEffort: route('grade_history_80_95', 12, 3),
    });

    render(
      <CalculatorResults
        degreeId="tau_cs"
        programs={programs}
        psychometric={680}
        bagrut={108}
        onBack={() => {}}
        academicScores={{
          psychometric: { overall: 680 },
          admissions: { tauBagrutAverage: 108 },
          bagrut: {
            weightedAverage: 108,
            subjectRecord: {
              schemaVersion: 1,
              sector: 'jewish',
              subjects: [
                { subjectId: 'mathematics', units: 5, grade: 80 },
                { subjectId: 'physics', units: 5, grade: 80 },
              ],
            },
          },
        }}
      />,
    );

    expect(await screen.findByText(/בלי שם, דוא״ל או מזהה משתמש/)).toBeTruthy();
    expect(hoistedMocks.fetchTauComputerScienceRoutes).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'בדיקת מסלולים מאומתים' }));
    expect(await screen.findByText('המהיר ביותר')).toBeTruthy();
    expect(screen.getByText('הכי מעט מאמץ')).toBeTruthy();
    expect(screen.getByText(/לשפר פסיכומטרי מ-680 ל-700/)).toBeTruthy();
  });

  it('requests and renders verified BGU route winners from a complete profile', async () => {
    hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(
      report([
        {
          institution: { id: 'bgu', name: 'אוניברסיטת בן־גוריון', region: 'south' },
          linkedInstitutionId: 'bgu',
          capability: 'exact',
          kind: 'exact',
          decision: 'below',
          confidence: 'high',
          sourceLabel: 'אימות רשמי',
          explanation: 'מתחת לסף',
          nextAction: 'בדקו מסלול שיפור',
          score: 636,
          threshold: 681,
        },
      ]),
    );
    hoistedMocks.fetchTauComputerScienceRoutes.mockResolvedValue({
      status: 'complete',
      fastest: route('grade_history_80_95', 12, 3),
      lowestEffort: route('grade_history_80_95', 12, 3),
    });

    render(
      <CalculatorResults
        degreeId="bgu_cs"
        programs={programs}
        psychometric={610}
        bagrut={105}
        onBack={() => {}}
        academicScores={{
          psychometric: { overall: 610, quantitative: 125, verbal: 110, english: 115 },
          admissions: {
            bguBagrutAverage: 105,
            bguLanguageRequirementsConfirmed: true,
          },
          bagrut: {
            weightedAverage: 105,
            subjectRecord: {
              schemaVersion: 2,
              sector: 'jewish',
              certificateType: 'internal',
              complete: true,
              subjects: [
                {
                  subjectId: 'mathematics',
                  units: 4,
                  grade: 90,
                  assessmentKind: 'exam',
                },
              ],
            },
          },
        }}
      />,
    );

    expect(await screen.findByText(/להתקבל למדעי המחשב בבן־גוריון/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'בדיקת מסלולים מאומתים' }));
    expect(await screen.findByText('המהיר ביותר')).toBeTruthy();
    expect(hoistedMocks.fetchTauComputerScienceRoutes).toHaveBeenCalledWith(
      'bgu_cs',
      expect.any(Object),
    );
    expect(hoistedMocks.posthogCapture).toHaveBeenCalledWith('admissions_route_outcome', {
      degree_id: 'bgu_cs',
      outcome: 'complete',
    });
    const routeAnalytics = hoistedMocks.posthogCapture.mock.calls.find(
      ([event]) => event === 'admissions_route_outcome',
    );
    expect(JSON.stringify(routeAnalytics)).not.toMatch(/grade|subject|profile|psychometric/i);
  });

  it('renders an exact accepted result from the admissions evaluation route', async () => {
    hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(
      report([
        {
          institution: {
            id: 'tau',
            name: 'אוניברסיטת תל אביב',
            region: 'center',
            domain: 'tau.ac.il',
            universityId: 'tau',
          },
          linkedInstitutionId: 'tau',
          capability: 'exact',
          kind: 'exact',
          decision: 'accepted',
          confidence: 'high',
          sourceLabel: 'אימות רשמי',
          explanation: 'מקור רשמי של אוניברסיטת תל אביב סיפק ציון וסף קבלה מעודכנים למסלול זה.',
          nextAction: 'בדקו את דף ההרשמה הרשמי והשלימו כל דרישה ידנית נוספת.',
          score: 712,
          scoreLabel: 'ציון התאמה',
          threshold: 700,
        },
      ]),
    );

    render(
      <CalculatorResults
        degreeId="tau_cs"
        programs={programs}
        psychometric={700}
        bagrut={110}
        onBack={() => {}}
      />,
    );

    expect(await screen.findByLabelText('אוניברסיטת תל אביב: מתקבל/ת')).toBeTruthy();
    expect(screen.getByText('אימות רשמי')).toBeTruthy();
    expect(screen.getByText(/ציון התאמה 712 · סף 700/)).toBeTruthy();
  });

  it('renders an unproved formula pair as unavailable without an admission verdict', async () => {
    hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(
      report([
        {
          institution: {
            id: 'tau',
            name: 'אוניברסיטת תל אביב',
            region: 'center',
            domain: 'tau.ac.il',
            universityId: 'tau',
          },
          linkedInstitutionId: 'tau',
          capability: 'authority_unavailable',
          kind: 'authority_unavailable',
          decision: 'unknown',
          confidence: 'low',
          sourceLabel: 'האימות הרשמי טרם הושלם',
          explanation: 'עדיין אין למסלול זה שתי דוגמאות גבול והשוואה חיה מול המקור הרשמי.',
          nextAction: 'בדקו בינתיים ישירות במחשבון הרשמי של המוסד.',
        },
      ]),
    );

    render(
      <CalculatorResults
        degreeId="tau_cs"
        programs={programs}
        psychometric={700}
        bagrut={110}
        onBack={() => {}}
      />,
    );

    expect(await screen.findByLabelText('אוניברסיטת תל אביב: האימות טרם הושלם')).toBeTruthy();
    expect(screen.queryByText('מתקבל/ת')).toBeNull();
    expect(screen.queryByText('מתחת לסף')).toBeNull();
  });

  it('sends saved psychometric subscores and structured Bagrut subjects to the evaluator', async () => {
    hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(report([]));

    render(
      <CalculatorResults
        degreeId="haifa_cs"
        programs={programs}
        psychometric={700}
        bagrut={110}
        onBack={() => {}}
        academicScores={{
          psychometric: { overall: 700, quantitative: 125, verbal: 120, english: 118 },
          bagrut: {
            weightedAverage: 110,
            subjectRecord: {
              schemaVersion: 1,
              sector: 'jewish',
              subjects: [
                { subjectId: 'mathematics', units: 5, grade: 93 },
                { subjectId: 'english', units: 5, grade: 90 },
              ],
            },
          },
        }}
      />,
    );

    await waitFor(() =>
      expect(hoistedMocks.fetchAdmissionsEvaluation).toHaveBeenCalledWith({
        degreeId: 'haifa_cs',
        psychometric: 700,
        bagrut: 110,
        extraInputs: {
          psychometricMath: 125,
          psychometricVerbal: 120,
          psychometricEnglish: 118,
          bagrutProfileSchemaVersion: 1,
          bagrutSector: 'jewish',
          bagrutSubjectRecord: {
            schemaVersion: 1,
            sector: 'jewish',
            subjects: [
              { subjectId: 'mathematics', units: 5, grade: 93 },
              { subjectId: 'english', units: 5, grade: 90 },
            ],
          },
          mathUnits: 5,
          mathGrade: 93,
          englishUnits: 5,
          englishGrade: 90,
        },
      }),
    );
  });

  it('does not combine structured profile details with a different manual calculation', async () => {
    hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(report([]));

    render(
      <CalculatorResults
        degreeId="haifa_cs"
        programs={programs}
        psychometric={680}
        bagrut={108}
        onBack={() => {}}
        academicScores={{
          psychometric: { overall: 700, quantitative: 125, verbal: 120, english: 118 },
          bagrut: { weightedAverage: 110 },
        }}
      />,
    );

    await waitFor(() =>
      expect(hoistedMocks.fetchAdmissionsEvaluation).toHaveBeenCalledWith({
        degreeId: 'haifa_cs',
        psychometric: 680,
        bagrut: 108,
      }),
    );
  });

  it('renders mapped formula and needs-input states with distinct labels', async () => {
    hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(
      report([
        {
          institution: {
            id: 'technion',
            name: 'הטכניון – מכון טכנולוגי לישראל',
            region: 'north',
            domain: 'technion.ac.il',
            universityId: 'technion',
          },
          linkedInstitutionId: 'technion',
          capability: 'estimated',
          kind: 'estimated',
          decision: 'below',
          confidence: 'high',
          sourceLabel: 'כלל קבלה ממופה',
          explanation: 'התוצאה מבוססת על נוסחת סכם וסף קבלה שמופו ממקור מוסדי ונבדקו בקטלוג.',
          nextAction: 'שפרו את הנתונים שמופיעים בפער או השוו למסלולים אחרים שבהם אתם עומדים בסף.',
          score: 88.2,
          scoreLabel: 'סכם',
          threshold: 90,
          deltaNeeded: {
            psychometric: 12,
            bagrut: 1,
          },
        },
        {
          institution: {
            id: 'haifa',
            name: 'אוניברסיטת חיפה',
            region: 'north',
            domain: 'haifa.ac.il',
            universityId: 'haifa',
          },
          linkedInstitutionId: 'haifa',
          capability: 'needs_input',
          kind: 'needs_input',
          decision: 'unknown',
          confidence: 'low',
          sourceLabel: 'נדרשים נתונים נוספים',
          explanation: 'כדי לחשב מסלול זה דרך המקור הרשמי צריך גם תתי-ציונים בפסיכומטרי.',
          nextAction: 'השלימו ציוני כמותי, מילולי ואנגלית כדי לקבל אימות רשמי.',
          requiredInputs: ['psychometric_math', 'psychometric_verbal', 'psychometric_english'],
        },
      ]),
    );

    render(
      <CalculatorResults
        degreeId="tau_cs"
        programs={programs}
        psychometric={700}
        bagrut={110}
        onBack={() => {}}
      />,
    );

    expect(await screen.findByLabelText('הטכניון – מכון טכנולוגי לישראל: מתחת לסף')).toBeTruthy();
    expect(screen.getByLabelText('אוניברסיטת חיפה: נדרשים נתונים')).toBeTruthy();
    expect(screen.getByText('נדרשים נתונים נוספים')).toBeTruthy();
    expect(
      screen.getByText('כדי לחשב מסלול זה דרך המקור הרשמי צריך גם תתי-ציונים בפסיכומטרי.'),
    ).toBeTruthy();
    expect(screen.queryByText('אימות רשמי')).toBeNull();
  });

  it('summarizes institution-specific inputs as official averages or confirmed requirements', async () => {
    hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(
      report([
        {
          institution: { id: 'tau', name: 'אוניברסיטת תל אביב', region: 'center' },
          linkedInstitutionId: 'tau',
          capability: 'needs_input',
          kind: 'needs_input',
          decision: 'unknown',
          confidence: 'low',
          sourceLabel: 'נדרשים נתונים נוספים',
          explanation: 'חסרים ממוצע רשמי ואישור תנאי קבלה.',
          nextAction: 'עדכנו את הנתונים.',
          requiredInputs: ['tau_bagrut_average', 'tau_application_requirements'],
        },
        {
          institution: { id: 'bgu', name: 'אוניברסיטת בן־גוריון', region: 'south' },
          linkedInstitutionId: 'bgu',
          capability: 'needs_input',
          kind: 'needs_input',
          decision: 'unknown',
          confidence: 'low',
          sourceLabel: 'נדרשים נתונים נוספים',
          explanation: 'חסר ציון סיווג במתמטיקה.',
          nextAction: 'עדכנו את הנתון.',
          requiredInputs: ['tau_math_placement_score'],
        },
      ]),
    );

    render(
      <CalculatorResults
        degreeId="tau_cs"
        programs={programs}
        psychometric={700}
        bagrut={110}
        onBack={() => {}}
      />,
    );

    expect(await screen.findByLabelText('אוניברסיטת תל אביב: נדרשים נתונים')).toBeTruthy();
    expect(screen.getByText(/נדרשים ממוצעים רשמיים או אישור תנאי קבלה/)).toBeTruthy();
    expect(screen.getByText(/נדרש ציון סיווג במתמטיקה/)).toBeTruthy();
  });

  it('renders the official link for mapped estimated results when the official source is currently blocked', async () => {
    hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(
      report([
        {
          institution: {
            id: 'ariel',
            name: 'אוניברסיטת אריאל',
            region: 'center',
            domain: 'ariel.ac.il',
            universityId: 'ariel',
          },
          linkedInstitutionId: 'ariel',
          capability: 'score_only',
          kind: 'estimated',
          decision: 'accepted',
          confidence: 'medium',
          sourceLabel: 'כלל קבלה ממופה, מקור רשמי חסום',
          explanation:
            'המקור הרשמי חסום כרגע, לכן התוצאה מבוססת על נוסחת סכם ממופה ועל סף קבלה שנשמר בקטלוג, בלי אימות חי של אתר המוסד.',
          nextAction:
            'Move Ariel to a browser-automation lane that can actually clear the current Radware challenge.',
          score: 707,
          scoreLabel: 'סכם',
          threshold: 600,
          officialUrls: ['https://pniot.ariel.ac.il/projects/tzmm/NewCalcMark/'],
        },
      ]),
    );

    render(
      <CalculatorResults
        degreeId="ariel_cs"
        programs={programs}
        psychometric={680}
        bagrut={110}
        onBack={() => {}}
      />,
    );

    expect(await screen.findByLabelText('אוניברסיטת אריאל: מתקבל/ת')).toBeTruthy();
    expect(screen.getByText('כלל קבלה ממופה, מקור רשמי חסום')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'לאתר המוסד' }).getAttribute('href')).toBe(
      'https://pniot.ariel.ac.il/projects/tzmm/NewCalcMark/?utm_source=myway&utm_medium=referral',
    );
  });

  it('renders manual-gate results as eligible to apply', async () => {
    hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(
      report([
        {
          institution: {
            id: 'bezalel',
            name: 'בצלאל',
            region: 'center',
            domain: 'bezalel.ac.il',
            universityId: 'bezalel',
          },
          linkedInstitutionId: 'bezalel',
          capability: 'manual_gate',
          kind: 'manual_gate',
          decision: 'eligible_to_apply',
          confidence: 'high',
          sourceLabel: 'אפשר להגיש מועמדות',
          explanation:
            'לפי תנאי הקבלה שמופו, אין סף ציונים אוטומטי שמונע הגשה. עדיין צריך להשלים: תיק עבודות; ראיון קבלה',
          nextAction: 'הגישו מועמדות ובדקו את מועדי תיק העבודות, המבחנים או הראיונות באתר המוסד.',
        },
      ]),
    );

    render(
      <CalculatorResults
        degreeId="tau_cs"
        programs={programs}
        psychometric={700}
        bagrut={110}
        onBack={() => {}}
      />,
    );

    expect(await screen.findByLabelText('בצלאל: אפשר להגיש מועמדות')).toBeTruthy();
    expect(screen.getByText(/אין סף ציונים אוטומטי שמונע הגשה/)).toBeTruthy();
  });

  // Jorje ruling 2026-10-25: 92 is Technion's estimated MOR invitation threshold, not an admission threshold
  // Amit ruling 2026-10-25 07:30 via Jorje
  it('renders the estimated medicine MOR invitation threshold without an admission verdict or improvement gap', async () => {
    hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(
      report([
        {
          institution: {
            id: 'technion',
            name: 'הטכניון – מכון טכנולוגי לישראל',
            region: 'north',
            domain: 'technion.ac.il',
            universityId: 'technion',
          },
          linkedInstitutionId: 'technion',
          capability: 'score_only',
          kind: 'exact',
          decision: 'unknown',
          confidence: 'medium',
          sourceLabel: 'סכם לרפואה',
          explanation:
            'סף זימון משוער למבחן המו"ר: 92 (הערכה). זהו סף זימון משוער בלבד, ולא סף קבלה לרפואה.',
          nextAction: 'בדקו באתר הטכניון את תנאי המיון והקבלה העדכניים לרפואה.',
          score: 84.5,
          scoreLabel: 'סכם',
        },
      ]),
    );

    render(
      <CalculatorResults
        degreeId="technion_medicine"
        programs={programs}
        psychometric={700}
        bagrut={100}
        onBack={() => {}}
      />,
    );

    // Approved test update, Jorje 2026-10-29
    expect(
      await screen.findByText('ציון הקבלה שלכם 84.5, מתחת לסף הזימון המשוער (92)'),
    ).toBeTruthy();
    expect(screen.getByText('קבלה דרך מבחני מו"ר')).toBeTruthy();
    expect(screen.queryByText(/סף זימון משוער למבחן המו"ר/)).toBeNull();
    expect(screen.queryByLabelText(/הטכניון.*(?:מתחת לסף|מתקבל\/ת|אפשר להגיש מועמדות)/)).toBeNull();
    expect(screen.queryByText(/סכם 84\.5 · סף 92/)).toBeNull();
    expect(screen.queryByText(/\+100 פסיכומטרי|\+15 בגרות|שפרו את הנתונים/)).toBeNull();
  });

  it('renders a recoverable error state when the route request fails', async () => {
    hoistedMocks.fetchAdmissionsEvaluation.mockRejectedValue(
      new Error('Unable to evaluate admissions right now.'),
    );

    render(
      <CalculatorResults
        degreeId="tau_cs"
        programs={programs}
        psychometric={700}
        bagrut={110}
        onBack={() => {}}
      />,
    );

    await waitFor(() => expect(screen.getByText('לא הצלחנו לחשב את התוצאות כרגע')).toBeTruthy());
    expect(screen.getByRole('button', { name: 'נסו שוב' })).toBeTruthy();
  });
});

it('forwards degree-route profile inputs when optional generic scores are omitted', async () => {
  hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(report([]));
  const admissions = {
    bguOccupationalTherapyRoute: 'academic' as const,
    bguOccupationalTherapyRequirementsConfirmed: true,
    bguBachelorsDegreeCompleted: true,
    bguBachelorsDegreeAverage: 85.25,
    bguPhysiotherapyRequirementsConfirmed: false,
  };
  render(
    <CalculatorResults
      degreeId="occupational_therapy"
      programs={programs}
      onBack={() => {}}
      academicScores={{
        psychometric: { overall: 700 },
        bagrut: { weightedAverage: 100 },
        admissions,
      }}
    />,
  );
  await waitFor(() =>
    expect(hoistedMocks.fetchAdmissionsEvaluation).toHaveBeenCalledWith(
      expect.objectContaining({
        degreeId: 'occupational_therapy',
        psychometric: undefined,
        bagrut: undefined,
        extraInputs: expect.objectContaining(admissions),
      }),
    ),
  );
});

it('keeps the subject profile when the displayed average was derived from that record', async () => {
  hoistedMocks.fetchAdmissionsEvaluation.mockResolvedValue(report([]));
  const subjectRecord = {
    schemaVersion: 1 as const,
    sector: 'jewish' as const,
    subjects: [{ subjectId: 'mathematics', units: 5, grade: 90 }],
  };
  render(
    <CalculatorResults
      degreeId="tau_cs"
      programs={programs}
      psychometric={650}
      bagrut={90}
      onBack={() => {}}
      academicScores={{ psychometric: { overall: 650 }, bagrut: { subjectRecord } }}
    />,
  );
  await waitFor(() =>
    expect(hoistedMocks.fetchAdmissionsEvaluation).toHaveBeenCalledWith(
      expect.objectContaining({
        bagrut: 90,
        bagrutAverageEstimated: true,
        extraInputs: expect.objectContaining({ bagrutSubjectRecord: subjectRecord }),
      }),
    ),
  );
});
