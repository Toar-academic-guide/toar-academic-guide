import type { Program } from './degrees/types';

export const FASHION_HUB_PATH = '/programs/fashion';
export const FASHION_HUB_LINK_LABEL = 'כל המסלולים ללימודי עיצוב אופנה';

const BEZALEL_DEADLINE_CUTOFF = '2027-01-20';

export const FASHION_PROGRAM_IDS = new Set(['shenkar_fashion', 'bezalel_fashion', 'haifa_fashion']);

export function isBeforeBezalelDeadline(now = new Date()): boolean {
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jerusalem',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  return today < BEZALEL_DEADLINE_CUTOFF;
}

export const fashionHubCopy = {
  title: 'לימודי אופנה ועיצוב אופנה: תנאי קבלה ומועדי מיון תשפ״ח | MyWay',
  description:
    'כל מה שצריך כדי להתקבל ללימודי אופנה ועיצוב אופנה: שלבי המיון, תיק עבודות, משך הלימודים ומועדי תשפ״ח בשנקר, בבצלאל ובאוניברסיטת חיפה. השוו ובדקו סיכויים.',
  heading: 'לימודי עיצוב אופנה',
  answerHeading: 'איך מתקבלים ללימודי עיצוב אופנה?',
  answerBeforeLink:
    'רוצים ללמוד עיצוב אופנה? הקבלה נשענת על תיק עבודות, מיונים וראיון, ובחלק מהמסלולים אפשר להתקבל ללא פסיכומטרי על סמך תעודת בגרות. כאן מחכים לכם שלבי המיון, משך הלימודים ומועדי תשפ״ח במקום אחד, כדי שתשוו בין המסלולים, תתכוננו נכון ותגיעו מוכנים לכל שלב. בדקו עכשיו את ',
  answerLinkLabel: 'סיכויי הקבלה שלכם',
  answerAfterLink: '.',
  tableHeading: 'השוואת מסלולי לימודי עיצוב אופנה: מיון ומועדי תשפ״ח',
  faqHeading: 'שאלות נפוצות על לימודי עיצוב אופנה',
  relatedLinks: [
    { href: '/programs/industrial_design', label: 'לימודי עיצוב תעשייתי: תנאי קבלה' },
    { href: '/programs/graphic_design', label: 'לימודי עיצוב גרפי ותקשורת חזותית' },
  ],
} as const;

export const shenkarFashionRequirements = [
  'זכאות לתעודת בגרות ומיונים',
  'שלב א׳: הגשת תיק עבודות ותרגיל בית – 4.3.2027',
  'שלב ב׳: ראיון והצגת תיק העבודות – 22–25.3.2027',
];

export const bezalelFashionBaseRequirements = [
  'תיק עבודות',
  'תהליך הקבלה מתעדכן בכל שנה וכולל לרוב בחינות מעשיות, ראיונות אישיים, הגשת תרגילי בית ותיק עבודות',
];

export const bezalelFashionDeadlineLine = 'ההרשמה לתשפ״ח נסגרת ביום רביעי, 20.1.2027';

export function getBezalelFashionRequirements(now = new Date()): string[] {
  return isBeforeBezalelDeadline(now)
    ? [...bezalelFashionBaseRequirements, bezalelFashionDeadlineLine]
    : [...bezalelFashionBaseRequirements];
}

export const haifaFashionRequirements = [
  'אפשרות קבלה ללא פסיכומטרי',
  'קבלה ללא פסיכומטרי על סמך תעודת בגרות: תעודת בגרות מלאה',
  'שלב א׳: מבחן מעשי – 25.02.2027',
  'שלב ב׳: ראיון קבלה והצגת תיק עבודות – 07.03.2027',
  'הרשמה לבחינות הכניסה החוגיות לאחר 24 שעות מיום הרישום לאוניברסיטה',
];

export const haifaFashionProgramUrl =
  'https://admissions.haifa.ac.il/nb-haifa-design/program/106575/';

export interface FashionRouteRow {
  id: 'shenkar_fashion' | 'bezalel_fashion' | 'haifa_fashion';
  institution: string;
  href: string;
  programme: string;
  duration: string;
  psychometric: string;
  stages: string;
  dates: string;
}

export function getFashionTableRows(now = new Date()): FashionRouteRow[] {
  const showBezalelDeadline = isBeforeBezalelDeadline(now);
  return [
    {
      id: 'shenkar_fashion',
      institution: 'שנקר – הנדסה. עיצוב. אמנות',
      href: '/programs/shenkar_fashion',
      programme: 'עיצוב אופנה – בוגר בעיצוב אופנה (Bachelor of Fashion Design)',
      duration: '4 שנים (160 נקודות זכות)',
      psychometric: '',
      stages:
        'זכאות לתעודת בגרות ומיונים. שלב א׳: הגשת תיק עבודות ותרגיל בית. שלב ב׳: ראיון והצגת תיק העבודות',
      dates: 'שלב א׳: 4.3.2027 · שלב ב׳: 22–25.3.2027',
    },
    {
      id: 'bezalel_fashion',
      institution: 'בצלאל – אקדמיה לאמנות ועיצוב ירושלים',
      href: '/programs/bezalel_fashion',
      programme: 'צורפות ואופנה (B.F.A.)',
      duration: '',
      psychometric: '',
      stages:
        'תהליך הקבלה מתעדכן בכל שנה וכולל לרוב בחינות מעשיות, ראיונות אישיים, הגשת תרגילי בית ותיק עבודות',
      dates: showBezalelDeadline ? bezalelFashionDeadlineLine : '',
    },
    {
      id: 'haifa_fashion',
      institution: 'אוניברסיטת חיפה',
      href: '/programs/haifa_fashion',
      programme: 'עיצוב אופנה (B.Des.)',
      duration: 'ארבע שנים',
      psychometric: 'אפשרות קבלה ללא פסיכומטרי',
      stages:
        'קבלה ללא פסיכומטרי על סמך תעודת בגרות מלאה. מבחני מיון בשני שלבים: שלב א׳ מבחן מעשי; שלב ב׳ ראיון קבלה והצגת תיק עבודות',
      dates: 'שלב א׳: 25.02.2027 · שלב ב׳: 07.03.2027',
    },
  ];
}

export interface FashionFaqItem {
  question: string;
  answer: string;
  link?: { label: string; href: string };
}

export function getFashionFaq(now = new Date()): FashionFaqItem[] {
  const showBezalelDeadline = isBeforeBezalelDeadline(now);
  return [
    {
      question: 'אפשר להתקבל ללימודי עיצוב אופנה בלי פסיכומטרי?',
      answer:
        'כן. באוניברסיטת חיפה אפשר להתקבל לעיצוב אופנה ללא פסיכומטרי, על סמך תעודת בגרות מלאה, ולעבור את מבחני המיון של החוג. בשנקר המועמדים לתואר ראשון במחלקות העיצוב נדרשים לזכאות לתעודת בגרות ולמיונים. רוצים עוד אפשרויות? עברו לעמוד לימודים בלי פסיכומטרי.',
      link: { label: 'לימודים בלי פסיכומטרי', href: '/without-psychometric' },
    },
    {
      question: 'מה כוללים המיונים ללימודי עיצוב אופנה?',
      answer:
        'בשנקר מגישים בשלב א׳ תיק עבודות ותרגיל בית, ובשלב ב׳ עוברים ראיון ומציגים את תיק העבודות. באוניברסיטת חיפה שלב א׳ הוא מבחן מעשי, ושלב ב׳ הוא ראיון קבלה והצגת תיק עבודות. בבצלאל, במחלקה לצורפות ואופנה, תהליך הקבלה מתעדכן בכל שנה וכולל לרוב בחינות מעשיות, ראיונות אישיים, הגשת תרגילי בית ותיק עבודות. התחילו לבנות את תיק העבודות שלכם כבר עכשיו.',
    },
    {
      question: 'מהם מועדי המיון וההרשמה לעיצוב אופנה לתשפ״ח?',
      answer: showBezalelDeadline
        ? 'בבצלאל ההרשמה לתואר הראשון לתשפ״ח נסגרת ביום רביעי, 20.1.2027. בשנקר שלב א׳, הגשת תיק עבודות ותרגיל בית, מתקיים ב־4.3.2027, ושלב ב׳, ראיון והצגת תיק העבודות, ב־22–25.3.2027. באוניברסיטת חיפה המבחן המעשי מתקיים ב־25.02.2027, והראיון והצגת תיק העבודות ב־07.03.2027. סמנו את התאריכים והגישו בזמן.'
        : 'בשנקר שלב א׳, הגשת תיק עבודות ותרגיל בית, מתקיים ב־4.3.2027, ושלב ב׳, ראיון והצגת תיק העבודות, ב־22–25.3.2027. באוניברסיטת חיפה המבחן המעשי מתקיים ב־25.02.2027, והראיון והצגת תיק העבודות ב־07.03.2027. סמנו את התאריכים והגישו בזמן.',
    },
    {
      question: 'כמה שנים לומדים עיצוב אופנה?',
      answer:
        'בשנקר משך הלימודים לתואר בעיצוב אופנה הוא 4 שנים (160 נקודות זכות), ובאוניברסיטת חיפה התואר הראשון בעיצוב אופנה (B.Des.) נמשך ארבע שנים. השוו את המסלולים בטבלה ובחרו את המסלול שמתאים לכם.',
    },
  ];
}

export function getFashionPageCopy(programId: string, now = new Date()) {
  if (programId === 'fashion') {
    return {
      title: fashionHubCopy.title,
      description: fashionHubCopy.description,
      heading: fashionHubCopy.heading,
    };
  }
  if (programId === 'shenkar_fashion') {
    return {
      title: 'עיצוב אופנה בשנקר: תנאי קבלה ומועדי מיון תשפ״ח | MyWay',
      description:
        'תנאי קבלה לעיצוב אופנה בשנקר: זכאות לתעודת בגרות ומיונים, הגשת תיק עבודות ותרגיל בית ב־4.3.2027 וראיון ב־22–25.3.2027. 4 שנות לימוד. בדקו את הסיכויים שלכם.',
      heading: 'עיצוב אופנה בשנקר',
    };
  }
  if (programId === 'bezalel_fashion') {
    return {
      title: 'צורפות ואופנה בבצלאל (B.F.A.): תנאי קבלה והרשמה תשפ״ח | MyWay',
      description: isBeforeBezalelDeadline(now)
        ? 'קבלה לצורפות ואופנה בבצלאל (B.F.A.): תיק עבודות, בחינות מעשיות, תרגילי בית וראיונות, וההרשמה לתשפ״ח נסגרת ב־20.1.2027. בדקו את הסיכויים שלכם ב-MyWay.'
        : 'קבלה לצורפות ואופנה בבצלאל (B.F.A.): תיק עבודות, בחינות מעשיות, תרגילי בית וראיונות אישיים. בדקו את הסיכויים שלכם ב-MyWay.',
      heading: 'צורפות ואופנה בבצלאל',
    };
  }
  if (programId === 'haifa_fashion') {
    return {
      title: 'עיצוב אופנה באוניברסיטת חיפה (B.Des.): תנאי קבלה | MyWay',
      description:
        'תנאי קבלה לעיצוב אופנה באוניברסיטת חיפה (B.Des.): אפשרות קבלה ללא פסיכומטרי, מבחן מעשי ב־25.02.2027 וראיון ותיק עבודות ב־07.03.2027. ארבע שנות לימוד.',
      heading: 'עיצוב אופנה באוניברסיטת חיפה',
    };
  }
  return undefined;
}

/** Keep static and database-backed fashion records aligned with the approved copy. */
export function applyFashionCopy<T extends Program>(program: T, now = new Date()): T {
  if (program.id === 'shenkar_fashion') {
    const requirements = [...shenkarFashionRequirements];
    return {
      ...program,
      admissionRequirements: requirements,
      institutionDetails: program.institutionDetails?.map((detail) => ({
        ...detail,
        durationYears: 4,
        specificAdmissionNotes: requirements,
      })),
    };
  }
  if (program.id === 'bezalel_fashion') {
    const requirements = getBezalelFashionRequirements(now);
    return {
      ...program,
      awardedCredential: 'B.F.A.',
      admissionRequirements: requirements,
      institutionDetails: program.institutionDetails?.map((detail) => ({
        ...detail,
        durationYears: null,
        specificAdmissionNotes: requirements,
      })),
    };
  }
  if (program.id === 'haifa_fashion') {
    const requirements = [...haifaFashionRequirements];
    return {
      ...program,
      awardedCredential: 'B.Des.',
      admissionRequirements: requirements,
      institutionDetails: program.institutionDetails?.map((detail) => ({
        ...detail,
        durationYears: 4,
        specificAdmissionNotes: requirements,
        programUrl: haifaFashionProgramUrl,
      })),
    };
  }
  return program;
}
