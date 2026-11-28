import 'server-only';
import { calculatorExamples } from '@/data/calculatorExamples';
import {
  findAdmissionsEvaluationProgram,
  resolveAdmissionsEvaluationInstitutions,
} from '@/lib/admissionsEvaluationProgram';
import { listCatalogueInstitutions, listCataloguePrograms } from '@/server/catalogue/queries';
import { loadFreshnessStatesBySourceIds, type FreshnessStatesLoadResult } from './capabilityMatrix';
import { evaluateAdmissionsForProgram, exactSourceIdsForEvaluation } from './evaluator';
import type { CatalogueProgram, CatalogueInstitution } from '@/types/catalogue';
import type { AdmissionsEvaluationResult } from '@/types/admissionsEvaluation';

const routes = [
  {
    id: 'haifa_cs',
    institution: 'haifa',
    name: 'מדעי המחשב',
    route: 'סכם',
    cycle: '2026–2027',
    condition:
      'מתמטיקה 5 יח״ל 75 או 4 יח״ל 90; אנגלית ברמת טרום בסיסי; עברית 120 או פטור. ההחלטה הסופית בידי האוניברסיטה.',
  },
  {
    id: 'haifa_psychology',
    institution: 'haifa',
    name: 'פסיכולוגיה',
    route: 'סכם',
    cycle: '2026–2027',
    condition:
      'אנגלית ברמת טרום בסיסי; עברית 90 בקבלה על תנאי עד השלמה ל־120, או פטור. ההרשמה למחזור זה נסגרה.',
  },
  {
    id: 'haifa_nursing',
    institution: 'haifa',
    name: 'אחיוּת',
    route: 'סכם ומיון',
    cycle: '2026–2027',
    condition: 'נדרשים תנאי שפה ושלבי המיון של החוג.',
  },
  {
    id: 'ono_cs',
    institution: 'ono',
    name: 'מדעי המחשב',
    route: 'פסיכומטרי',
    cycle: '2026–2027',
    condition:
      'דוגמה לסף הפסיכומטרי שפורסם. זו אינה החלטת קבלה; אישור התנאים והמסמכים בידי המכללה.',
  },
] as const;

export function exampleOutcome(result?: AdmissionsEvaluationResult) {
  if (
    !result ||
    !['exact', 'manual_gate', 'estimated'].includes(result.kind) ||
    result.score === undefined ||
    result.threshold == null
  )
    return 'אין די מידע לחישוב בדוגמה זו';
  if (result.decision === 'below' || result.score < result.threshold) return 'מתחת לסף';
  if (result.kind === 'estimated') return 'עומד בסף המספרי; נדרש אישור המוסד';
  return 'עומד בתנאי הציון; הקבלה אינה מובטחת';
}

export async function buildCalculatorExamples(
  programs: CatalogueProgram[],
  institutions: CatalogueInstitution[],
  freshnessLoad: FreshnessStatesLoadResult,
  now = new Date(),
) {
  const rows: ((typeof routes)[number] & {
    example: string;
    exampleLabel: string;
    institutionName: string;
    average: number | undefined;
    at650: AdmissionsEvaluationResult | undefined;
    at670: AdmissionsEvaluationResult | undefined;
  })[] = [];
  for (const example of calculatorExamples)
    for (const route of routes) {
      const program = findAdmissionsEvaluationProgram(programs, route.id);
      if (!program || program.isListed === false) continue;
      const results = await Promise.all(
        [650, 670].map(async (psychometric) => {
          const report = await evaluateAdmissionsForProgram({
            program,
            institutions: resolveAdmissionsEvaluationInstitutions(program, institutions),
            input: { degreeId: program.id, psychometric, extraInputs: example.extraInputs },
            freshnessLoad,
            now,
          });
          return report.results.find((result) => result.linkedInstitutionId === route.institution);
        }),
      );
      rows.push({
        ...route,
        example: example.id,
        exampleLabel: example.label,
        institutionName: institutions.find((i) => i.id === route.institution)?.name ?? '',
        average: results[0]?.calculatedBagrutAverage,
        at650: results[0],
        at670: results[1],
      });
    }
  const eligible = (id: string) =>
    rows.filter(
      (r) =>
        r.id === id &&
        r.at650?.scoreAssessment === 'meets_threshold' &&
        ['exact', 'manual_gate'].includes(r.at650.kind) &&
        ['accepted', 'eligible_to_apply'].includes(r.at650.decision),
    );
  const cs = eligible('haifa_cs'),
    psychology = eligible('haifa_psychology'),
    nursing = eligible('haifa_nursing');
  const changes = rows.filter(
    (r) =>
      r.id !== 'haifa_nursing' &&
      r.at650?.score !== undefined &&
      r.at670?.score !== undefined &&
      ['exact', 'manual_gate'].includes(r.at650.kind) &&
      ['exact', 'manual_gate'].includes(r.at670.kind),
  );
  const faq = [
    {
      question: 'האם פסיכומטרי 650 מספיק למדעי המחשב?',
      answer: cs.length
        ? `בדוגמאות האלה ${cs.map((r) => r.exampleLabel).join(' ו־')} עומדת בתנאי הציון של מדעי המחשב בחיפה. התוצאה תלויה גם במקצועות הבגרות ובציון הכמותי; אין כאן הבטחת קבלה או התאמה לכל מוסד.`
        : '650 לבדו אינו קובע התאמה למדעי המחשב. בדוגמאות הזמינות אין תוצאה שמבססת עמידה בכל תנאי הציון; נדרשים ציוני המקצועות והפרקים ותנאי המסלול.',
    },
    {
      question: 'האם 650 מספיק לפסיכולוגיה?',
      answer: psychology.length
        ? `${psychology.map((r) => r.exampleLabel).join(' ו־')} עומדות בתנאי הציון של פסיכולוגיה בחיפה למחזור 2026–2027. ההרשמה למחזור זה נסגרה, והדוגמאות אינן מעידות על אפשרות להירשם כעת.`
        : 'אין בדוגמאות הזמינות תוצאה שמבססת עמידה בתנאי הציון לפסיכולוגיה. יש לחשב לפי הבגרות ותנאי המסלול, ולא לפי הפסיכומטרי לבדו.',
    },
    {
      question: 'ומה לגבי לימודי אחיוּת?',
      answer: nursing.length
        ? `${nursing.map((r) => r.exampleLabel).join(' ו־')} עומדות בתנאי הציון של אחיוּת בחיפה למחזור 2026–2027. זו אינה קבלה סופית: נדרשים גם תנאי השפה ושלבי המיון של החוג.`
        : 'הדוגמאות הזמינות אינן קובעות התאמה לאחיוּת. פסיכומטרי 650 לבדו אינו מספיק להכרעה: יש להזין בגרות מלאה ונתוני שפה, ולבדוק גם את שלבי המיון במסלול שבחרתם.',
    },
    {
      question: 'מה משתנה אם משפרים מ־650 ל־670?',
      answer: changes.length
        ? `בהשוואה הזו משנים רק את הציון הכללי; ציוני הפרקים נשארים קבועים. ${changes.map((r) => `${r.exampleLabel}, ${r.name} בחיפה: ${r.at650!.score} לעומת ${r.at670!.score}`).join('; ')}. שיפור בפרק הכמותי עצמו דורש חישוב אחר.`
        : 'בהשוואה משנים רק את הציון הכללי, ומשאירים את ציוני הפרקים והבגרות קבועים. כרגע אין מספיק תוצאות לחישוב השינוי בדוגמאות; אין להניח שתוספת 20 נקודות פותחת מסלול נוסף.',
    },
  ];
  return { rows: rows.filter((row) => row.id !== 'haifa_nursing'), faq };
}

export async function loadCalculatorExamples() {
  const [programs, institutions] = await Promise.all([
    listCataloguePrograms(),
    listCatalogueInstitutions(),
  ]);
  const ids = routes.flatMap((route) => {
    const program = findAdmissionsEvaluationProgram(programs.data, route.id);
    return program
      ? calculatorExamples.flatMap((example) =>
          exactSourceIdsForEvaluation(program, {
            degreeId: program.id,
            psychometric: 650,
            extraInputs: example.extraInputs,
          }),
        )
      : [];
  });
  return buildCalculatorExamples(
    programs.data,
    institutions.data,
    await loadFreshnessStatesBySourceIds([...new Set(ids)]),
  );
}
