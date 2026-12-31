export const MEDICINE_HUB_PATH = '/programs/medicine';
export const MEDICINE_HUB_LINK_LABEL = 'לימודי רפואה: תנאי קבלה, כמה פסיכומטרי צריך ומועדי הרשמה';
export const MEDICINE_PROGRAM_IDS = new Set([
  'tau_medicine',
  'technion_medicine',
  'huji_medicine',
  'biu_medicine',
  'bgu_medicine',
]);

const BANNED_META_DISCLAIMER = /\s*התנאים המחייבים באתר המוסד\./g;

export function stripMedicineDisclaimer(text: string | null | undefined): string | undefined {
  if (!text) return undefined;
  return text.replace(BANNED_META_DISCLAIMER, '').trim();
}

export const medicineMeta = {
  title: 'לימודי רפואה: כמה פסיכומטרי צריך, תנאי קבלה והרשמה תשפ״ח',
  ogTitle: 'לימודי רפואה: כמה פסיכומטרי צריך, תנאי קבלה והרשמה תשפ״ח',
  description:
    'כמה פסיכומטרי צריך לרפואה, כמה שנים לומדים ומתי נרשמים לתשפ״ח: תנאי קבלה וחלונות הרשמה לרפואה באוניברסיטאות, ובדיקת סיכויי קבלה בחינם ב-MyWay.',
} as const;

export const medicineAnswer = {
  beforeLink:
    'חולמים להיות רופאים? כאן מחכות לכם התשובות לשאלות הכי חשובות בדרך לרפואה: כמה פסיכומטרי צריך, כמה שנים נמשכים הלימודים ומתי נרשמים לשנת הלימודים תשפ״ח. השוו את תנאי הקבלה ואת חלונות ההרשמה, הכניסו את הציונים שלכם ל',
  linkLabel: 'מחשבון סיכויי הקבלה',
  afterLink: ' וגלו מיד איפה אתם עומדים.',
} as const;

export const medicineQuestionBlocks = [
  {
    id: 'psychometric',
    heading: 'כמה פסיכומטרי צריך לרפואה?',
    body: 'באוניברסיטת תל אביב נדרש פסיכומטרי 700 לפחות, ובאוניברסיטה העברית פסיכומטרי רב־תחומי 700 לפחות. באוניברסיטת בר־אילן נדרש פסיכומטרי ישראלי 680 לפחות, לצד בגרות משוקללת 101 ואנגלית 120 לפחות. בטכניון הקבלה נקבעת לפי ציון מו״ר, ובבן־גוריון ממשיכים אחרי תנאי הסף למבחן מיון ממוחשב ולשני ראיונות קבלה. בדקו את סיכויי הקבלה שלכם לרפואה בחינם.',
  },
  {
    id: 'duration',
    heading: 'כמה שנים לומדים רפואה?',
    body: 'המסלול הקלאסי לרפואה נמשך שש שנים: שלוש שנים של לימודים קדם־קליניים ושלוש שנים של לימודים קליניים, שבסופן מוענק התואר דוקטור לרפואה (M.D.). השנה השביעית מוקדשת לעבודה מעשית, הסטאז׳. כלומר, מהיום הראשון בלימודים ועד סיום הסטאז׳ מחכה לכם מסלול של שבע שנים. רוצים לדעת אם אתם בדרך הנכונה? בדקו את סיכויי הקבלה שלכם לרפואה בחינם.',
  },
  {
    id: 'registration',
    heading: 'מתי נרשמים ללימודי רפואה לתשפ״ח?',
    body: 'חלונות ההרשמה לתשפ״ח כבר נקבעו: באוניברסיטת בר־אילן ההרשמה לתוכנית השש־שנתית מתקיימת בין 01.01.2027 ל־28.02.2027. בטכניון ובאוניברסיטת בן־גוריון ההרשמה נפתחת ב־31.01.2027, ובאוניברסיטה העברית נרשמים עד 30.04.2027. כל המועדים שפורסמו מרוכזים בטבלה שלמטה, כדי שתתכננו את ההרשמה בזמן ותגיעו מוכנים לכל שלב.',
  },
] as const;

export const medicineTableHeading = 'הרשמה לרפואה שש־שנתית — תשפ״ח';

export const medicineTableRows = [
  {
    id: 'tau_medicine',
    institution: 'אוניברסיטת תל אביב',
    href: '/programs/tau_medicine',
    opens: '',
    closes: '',
    lastPsychometric: '',
  },
  {
    id: 'technion_medicine',
    institution: 'הטכניון – מכון טכנולוגי לישראל',
    href: '/programs/technion_medicine',
    opens: '31.01.2027 בשעה 10:00',
    closes: '',
    lastPsychometric: '',
  },
  {
    id: 'huji_medicine',
    institution: 'האוניברסיטה העברית בירושלים',
    href: '/programs/huji_medicine',
    opens: '',
    closes: '30.04.2027',
    lastPsychometric: 'אפריל 2027',
  },
  {
    id: 'biu_medicine',
    institution: 'אוניברסיטת בר-אילן',
    href: '/programs/biu_medicine',
    opens: '01.01.2027',
    closes: '28.02.2027 בחצות',
    lastPsychometric: 'מרץ/אפריל',
  },
  {
    id: 'bgu_medicine',
    institution: 'אוניברסיטת בן-גוריון בנגב',
    href: '/programs/bgu_medicine',
    opens: '31.01.2027',
    closes: '',
    lastPsychometric: '',
  },
] as const;

export const medicineTableLinks = [
  { href: '/psychometric-dates', label: 'מועדי הבחינה הפסיכומטרית' },
  { href: '/sekhem-calculator', label: 'מחשבון סכם' },
  { href: '/calculator', label: 'מחשבון סיכויי הקבלה' },
] as const;

export interface MedicineFaqItem {
  question: string;
  answer: string;
  link?: { label: string; href: string };
}

export const medicineFaqHeading = 'שאלות נפוצות על לימודי רפואה';

export const medicineFaq: MedicineFaqItem[] = [
  {
    question: 'מה ציון הפסיכומטרי המינימלי לרפואה?',
    answer:
      'באוניברסיטת תל אביב נדרש פסיכומטרי 700 לפחות ואנגלית 120 לפחות. באוניברסיטה העברית נדרש פסיכומטרי רב־תחומי 700 לפחות. באוניברסיטת בר־אילן נדרשים פסיכומטרי ישראלי 680 לפחות, בגרות משוקללת 101 לפחות ואנגלית 120 לפחות. חשבו את סיכויי הקבלה שלכם במחשבון סיכויי הקבלה.',
    link: { label: 'מחשבון סיכויי הקבלה', href: '/calculator' },
  },
  {
    question: 'עד מתי נרשמים לרפואה באוניברסיטה העברית לתשפ״ח?',
    answer:
      'המועד האחרון להרשמה לרפואה באוניברסיטה העברית לשנת תשפ״ח הוא 30.04.2027, ומועד אפריל 2027 של הבחינה הפסיכומטרית הוא המועד האחרון התקף לצורך קבלה לשנה זו. את מועדי הפסיכומטרי הקרובים תמצאו בעמוד מועדי הבחינה הפסיכומטרית.',
    link: { label: 'מועדי הבחינה הפסיכומטרית', href: '/psychometric-dates' },
  },
  {
    question: 'מתי נפתחת ההרשמה לרפואה בבר־אילן לתשפ״ח?',
    answer:
      'הרישום לשנת הלימודים תשפ״ח למסלול השש־שנתי ברפואה באוניברסיטת בר־אילן מתקיים בין 01.01.2027 ל־28.02.2027 בחצות. הכינו מראש את ציוני הפסיכומטרי, הבגרות והאנגלית, והשוו את התנאים והמועדים של כל האוניברסיטאות בעמוד לימודי רפואה.',
  },
];
