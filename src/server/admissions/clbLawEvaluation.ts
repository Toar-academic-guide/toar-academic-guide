import {
  CLB_LAW_CONDITIONAL_70_BAGRUT_MIN,
  CLB_LAW_CONDITIONAL_75_BAGRUT_MIN,
  CLB_LAW_DIRECT_BAGRUT_MIN,
  CLB_LAW_FOOTER,
  CLB_LAW_OFFICIAL_URL,
} from '@/data/admissions/clbLawRoutes';
import { evaluatePublishedNumericRoutes } from './publishedNumericRoutes';
import type {
  AdmissionsEvaluationInput,
  AdmissionsEvaluationResult,
} from '@/types/admissionsEvaluation';
import type { CatalogueInstitution } from '@/types/catalogue';

const MECHINA_ALTERNATIVES_EXPLANATION =
  'אפשר לפנות גם דרך מכינה ייעודית במדעי הרוח והחברה: מכינה ייעודית סמסטריאלית בממוצע 80 ומעלה וציון 60 לפחות בכל מקצוע, או מכינה ייעודית שנתית בממוצע 70 ומעלה וציון 60 לפחות בכל מקצוע.';

const ALL_ROUTES_CONDITION = {
  id: 'admissions_committee' as const,
  label: 'ריאיון אישי והגשת חיבור; למי שעברית אינה שפת האם — גם בחינת עברית',
  status: 'unconfirmed' as const,
};

export function evaluateClbLawRoutes({
  input,
  institution,
}: {
  input: AdmissionsEvaluationInput;
  institution: CatalogueInstitution;
}): AdmissionsEvaluationResult {
  const bagrut = input.bagrut;

  if (bagrut === undefined) {
    return {
      institution,
      linkedInstitutionId: institution.id,
      capability: 'needs_input',
      kind: 'needs_input',
      decision: 'unknown',
      confidence: 'high',
      sourceLabel: 'תנאי קבלה',
      requiredInputs: ['bagrut_average'],
      officialUrls: [CLB_LAW_OFFICIAL_URL],
      explanation: `לבדיקת ההתאמה למשפטים בלי פסיכומטרי הזינו ממוצע בגרות מלא. קבלה ישירה מממוצע ${CLB_LAW_DIRECT_BAGRUT_MIN}, קבלה על תנאי מממוצע ${CLB_LAW_CONDITIONAL_70_BAGRUT_MIN} או ${CLB_LAW_CONDITIONAL_75_BAGRUT_MIN}. ${MECHINA_ALTERNATIVES_EXPLANATION}`,
      nextAction: 'הזינו ממוצע בגרות מלא כדי לבדוק את מסלול הקבלה שמתאים לציונים שלכם.',
    };
  }

  if (bagrut >= CLB_LAW_DIRECT_BAGRUT_MIN) {
    return {
      institution,
      linkedInstitutionId: institution.id,
      capability: 'exact',
      kind: 'exact',
      decision: 'accepted',
      scoreAssessment: 'meets_threshold',
      confidence: 'high',
      sourceLabel: 'התאמה לפי הציונים',
      score: bagrut,
      threshold: CLB_LAW_DIRECT_BAGRUT_MIN,
      scoreLabel: 'ממוצע בגרות — קבלה ישירה',
      additionalConditions: [ALL_ROUTES_CONDITION],
      officialUrls: [CLB_LAW_OFFICIAL_URL],
      explanation: `תנאי הציונים לקבלה ישירה מתקיימים: תעודת בגרות מלאה בממוצע ${CLB_LAW_DIRECT_BAGRUT_MIN} ומעלה, בלי צורך בפסיכומטרי. ${CLB_LAW_FOOTER}`,
      nextAction: 'השלימו את הריאיון האישי והגשת החיבור במסגרת תהליך הקבלה.',
    };
  }

  if (bagrut >= CLB_LAW_CONDITIONAL_70_BAGRUT_MIN) {
    return evaluatePublishedNumericRoutes({
      institution,
      officialUrls: [CLB_LAW_OFFICIAL_URL],
      caveat: CLB_LAW_FOOTER,
      confidence: 'high',
      routes: [
        {
          label: 'ממוצע בגרות — קבלה על תנאי',
          score: bagrut,
          threshold: CLB_LAW_CONDITIONAL_70_BAGRUT_MIN,
          requirements: `תעודת בגרות מלאה בממוצע ${CLB_LAW_CONDITIONAL_70_BAGRUT_MIN} ומעלה. לצורך המשך הלימודים נדרש ממוצע לימודים שנתי 70`,
          below: false,
          missing: [],
          conditions: [
            {
              id: 'admissions_committee',
              label: 'ממוצע לימודים שנתי 70 לצורך המשך הלימודים; ריאיון אישי והגשת חיבור',
              status: 'unconfirmed',
            },
          ],
        },
      ],
    });
  }

  if (bagrut >= CLB_LAW_CONDITIONAL_75_BAGRUT_MIN) {
    return evaluatePublishedNumericRoutes({
      institution,
      officialUrls: [CLB_LAW_OFFICIAL_URL],
      caveat: CLB_LAW_FOOTER,
      confidence: 'high',
      routes: [
        {
          label: 'ממוצע בגרות — קבלה על תנאי',
          score: bagrut,
          threshold: CLB_LAW_CONDITIONAL_75_BAGRUT_MIN,
          requirements: `תעודת בגרות מלאה בממוצע ${CLB_LAW_CONDITIONAL_75_BAGRUT_MIN} ומעלה. לצורך המשך הלימודים נדרש ממוצע לימודים שנתי 75`,
          below: false,
          missing: [],
          conditions: [
            {
              id: 'admissions_committee',
              label: 'ממוצע לימודים שנתי 75 לצורך המשך הלימודים; ריאיון אישי והגשת חיבור',
              status: 'unconfirmed',
            },
          ],
        },
      ],
    });
  }

  return {
    institution,
    linkedInstitutionId: institution.id,
    capability: 'estimated',
    kind: 'estimated',
    decision: 'below',
    scoreAssessment: 'below_threshold',
    confidence: 'high',
    sourceLabel: 'התאמה לפי הציונים',
    score: bagrut,
    threshold: CLB_LAW_CONDITIONAL_75_BAGRUT_MIN,
    scoreLabel: 'ממוצע בגרות — קבלה על תנאי',
    additionalConditions: [
      {
        id: 'admissions_committee',
        label:
          'חלופת מכינה ייעודית סמסטריאלית במדעי הרוח והחברה (ממוצע 80 ומעלה וציון 60 לפחות בכל מקצוע)',
        status: 'unconfirmed',
      },
      {
        id: 'admissions_committee',
        label:
          'חלופת מכינה ייעודית שנתית במדעי הרוח והחברה (ממוצע 70 ומעלה וציון 60 לפחות בכל מקצוע)',
        status: 'unconfirmed',
      },
    ],
    officialUrls: [CLB_LAW_OFFICIAL_URL],
    explanation: `ממוצע הבגרות שהוזן נמוך מסף הקבלה על תנאי (${CLB_LAW_CONDITIONAL_75_BAGRUT_MIN}). ${MECHINA_ALTERNATIVES_EXPLANATION} ${CLB_LAW_FOOTER}`,
    nextAction:
      'אפשר לשפר את ממוצע הבגרות או לבחון את אחת משתי המכינות הייעודיות במדעי הרוח והחברה.',
  };
}
