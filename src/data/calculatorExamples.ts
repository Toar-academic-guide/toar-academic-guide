import { buildBagrutSubjectRecord } from '@/utils/bagrutSubjectRecord';
import type { AdmissionsExtraInputs } from '@/types/admissionsEvaluation';

// Existing synthetic applicants, not real students. Provenance and parity checks:
// haifaLegacyAverage.fixture.ts and sekhemCalculatorGap.test.ts (haifaContinuation).
const subjects = [
  [
    { label: 'מתמטיקה', units: 5, grade: 90 },
    { label: 'אנגלית', units: 5, grade: 85 },
    { label: 'פיזיקה', units: 5, grade: 90 },
    { label: 'הבעה עברית', units: 2, grade: 88 },
    { label: 'היסטוריה', units: 2, grade: 85 },
    { label: 'אזרחות', units: 2, grade: 88 },
    { label: 'ספרות', units: 2, grade: 90 },
    { label: 'תנ״ך', units: 2, grade: 88 },
  ],
  [
    { label: 'מתמטיקה', units: 5, grade: 92 },
    { label: 'אנגלית', units: 5, grade: 95 },
    { label: 'הבעה עברית', units: 2, grade: 88 },
    { label: 'תנ״ך', units: 2, grade: 85 },
    { label: 'ספרות', units: 2, grade: 90 },
    { label: 'היסטוריה', units: 2, grade: 87 },
    { label: 'אזרחות', units: 2, grade: 93 },
    { label: 'פיזיקה', units: 5, grade: 90 },
    { label: 'מדעי המחשב', units: 5, grade: 94 },
  ],
];

export const calculatorExamples = subjects.map((rows, index) => {
  const strong = index === 1;
  const extraInputs: AdmissionsExtraInputs = {
    bagrutSubjectRecord: buildBagrutSubjectRecord({
      sectorLabel: 'יהודי',
      certificateType: 'other',
      complete: true,
      subjects: rows,
    }),
    ...(!strong ? { bagrutProfileSchemaVersion: 2 as const, bagrutSector: 'jewish' as const } : {}),
    mathUnits: 5,
    mathGrade: strong ? 92 : 90,
    englishUnits: 5,
    englishGrade: strong ? 95 : 85,
    physicsUnits: 5,
    physicsGrade: 90,
    ...(strong
      ? {
          csUnits: 5,
          csGrade: 94,
          haifaScienceUnits: 10,
          haifaInformationSystemsTrack: 'dual_major' as const,
          haifaInformationSystemsPartnerRequirementsConfirmed: true,
        }
      : {}),
    psychometricMath: strong ? 140 : 115,
    psychometricVerbal: strong ? 130 : 110,
    psychometricEnglish: strong ? 135 : 120,
    haifaBagrutYear: 2020,
    haifaPsychometricYear: strong ? 2024 : 2025,
    haifaHebrewQualification: 'hebrew_school',
  };
  return {
    id: strong ? 'haifa-qa' : 'gap-continuation',
    label: strong ? 'דוגמה ב׳' : 'דוגמה א׳',
    subjects: rows,
    extraInputs,
  };
});
