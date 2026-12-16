import { ISSUE_370_CORRECTIONS } from './admissions/issue370Corrections';
import repair from './admissions/catalogueContentRepair.json';

export const economicsTitle = 'לימודי כלכלה 2027: תנאי קבלה, סכם והשוואה בין מוסדות';
export const economicsDescription = (count: number) =>
  `השוואת תנאי הקבלה לכלכלה ב-${count} מוסדות: סכם וציון התאמה, ממוצע בגרות בלי פסיכומטרי, פסיכומטרי ודרישות מתמטיקה, ומחשבון סכם שמראה לכם איפה אתם עומדים.`;

export const economicsAnswer =
  'לימודי כלכלה (B.A.) פותחים לכם דלת לעולם הפיננסים, הבנקאות, ההייטק והמגזר הציבורי. כמעט בכל מוסד יש יותר מדרך אחת להתקבל: סכם או ציון התאמה שמשלב בגרות ופסיכומטרי, מסלול לפי ממוצע בגרות בלי פסיכומטרי, או פסיכומטרי גבוה לבדו. בטבלה תמצאו את הסף של כל מוסד ואת דרישת המתמטיקה, ובמחשבון הסכם תבדקו איפה אתם עומדים.';
export const economicsFaq = [
  {
    question: 'אפשר ללמוד כלכלה בלי פסיכומטרי?',
    answer:
      'כן. ברוב המוסדות בטבלה יש מסלול קבלה לפי ממוצע בגרות בלבד, לפעמים עם תנאי נוסף. בתל אביב משלימים גם שלושה קורסים מקוונים בציון 85, ובבן-גוריון מסלול הבגרות דורש רמת מתמטיקה גבוהה יותר ממסלול הפסיכומטרי.',
  },
  {
    question: 'כמה מתמטיקה צריך לכלכלה?',
    answer:
      'ברוב המוסדות שמפרסמים דרישת מתמטיקה נדרשות 4 יחידות לפחות, ובחלקם ציון בפרק הכמותי בפסיכומטרי משמש חלופה: 138 בתל אביב ו-130 בבן-גוריון. קורסי השנה הראשונה בכלכלה נשענים על מתמטיקה, כך שבסיס חזק עוזר לכם מהיום הראשון.',
  },
  {
    question: 'מה ההבדל בין סכם, ציון התאמה וציון מתואם?',
    answer:
      'כל מוסד קורא בשם אחר לציון שמשלב ממוצע בגרות ופסיכומטרי: בתל אביב "ציון התאמה", ברייכמן "ציון מתואם", באריאל "ציון קבלה משולב" ובחיפה "סכם". הנוסחה שונה ממוסד למוסד, ולכן משווים כל ציון לסף של אותו מוסד. הכניסו את הציונים שלכם למחשבון הסכם וראו איפה אתם עומדים.',
  },
];

// The December catalogue comparison rechecked the existing cards. Earlier
// source checks stay attached to the individual requirements.
export const economicsCheckedAt = '2026-12-10';

export const bguEconomics = {
  sourceUrl: 'https://www.bgu.ac.il/welcome/ba/catalog/categories/economics/',
  checkedAt: economicsCheckedAt,
  notes: [
    'פסיכומטרי 600 וסכם כמותי 620 לפחות; לחלופין סכם כמותי 640 ופסיכומטרי 570.',
    'ללא פסיכומטרי: ממוצע בגרות 107 ומתמטיקה 5 יחידות בציון 75 או 4 יחידות בציון 85.',
    'מתמטיקה במסלול הפסיכומטרי: 4 יחידות בציון 75 או 5 יחידות בציון 65. ציון 130 בפרק הכמותי מחליף את דרישת המתמטיקה בתנאי שיש ציון עובר ב-4 או 5 יחידות.',
  ],
};

type ComparisonRow = {
  sourceUrl: string;
  checkedAt: string;
  cells: [string, string, string, string];
};

const correction = (programId: string) =>
  ISSUE_370_CORRECTIONS.find((row) => row.programId === programId)!;

// Key by the catalogue's programme destination, never by its displayed name.
export const economicsComparison: Record<string, ComparisonRow> = {
  '/programs/tau_economics': {
    ...correction('tau_economics'),
    cells: [
      'ציון התאמה 610 (סף דחייה 609) וגם פסיכומטרי 620',
      'ממוצע בגרות 104 ושלושה קורסים מקוונים בציון 85',
      'פסיכומטרי 700 וזכאות לבגרות',
      '4 יחידות, או 138 בפרק הכמותי',
    ],
  },
  '/programs/huji_economics': {
    ...correction('huji_economics'),
    cells: [
      'ציון משוקלל 20.750',
      'ממוצע בגרות 11.00 בסולם האוניברסיטה (10.65 לראויים לקידום)',
      'פסיכומטרי 675 (640 לראויים לקידום)',
      '',
    ],
  },
  '/programs/bgu_economics': {
    ...bguEconomics,
    cells: [
      'פסיכומטרי 600 וסכם כמותי 620',
      'ממוצע בגרות 107',
      '',
      '4 יחידות בציון 75 או 5 יחידות בציון 65, או כמותי 130; במסלול הבגרות 5 יחידות בציון 75 או 4 יחידות בציון 85',
    ],
  },
  '/programs/haifa_economics': {
    ...correction('haifa_economics'),
    cells: ['סכם 660 (טווח המתנה 640–659)', '', '', '4 יחידות בציון 80 או 5 יחידות בציון 60'],
  },
  '/programs/ariel_economics': {
    ...repair.requirements.find((row) => row.programId === 'ariel_economics')!,
    cells: [
      'ציון קבלה משולב 580',
      'ממוצע בגרות 92',
      'פסיכומטרי 600 וזכאות לבגרות',
      'ציון עובר ב-4 או 5 יחידות, או 3 יחידות בציון 80',
    ],
  },
  '/programs/reichman_economics': {
    sourceUrl: 'https://www.runi.ac.il/schools/economics/undergraduate/',
    checkedAt: economicsCheckedAt,
    cells: [
      'ציון מתואם 600',
      'ממוצע בגרות 100',
      'פסיכומטרי 680 וכמותי 125',
      '4 יחידות בציון 75 או 5 יחידות בציון 60',
    ],
  },
  '/programs/tlvyaffo_economics': { ...correction('tlvyaffo_economics'), cells: ['', '', '', ''] },
  '/programs/colmgmt_economics': {
    sourceUrl: 'https://www.colman.ac.il/academics/ba/economy/',
    checkedAt: economicsCheckedAt,
    cells: ['', 'ממוצע בגרות משוקלל 85', 'פסיכומטרי 540 וכמותי 110', ''],
  },
};
