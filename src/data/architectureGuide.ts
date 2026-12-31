// Official sources (metadata/comments only — never render visibly on the page):
// - Haifa B.Arch (read 2026-11-30, re-read 2026-12-30): https://admissions.haifa.ac.il/nb-haifa-design/program/3014/
// - SCE B.Arch (read 2026-11-30, re-read 2026-12-30): https://www.sce.ac.il/academic-units1/beersheva/design/architecture
// - Bezalel B.Arch (read 2026-11-30, re-read 2026-12-30): https://bezalel.ac.il/department/architecture/apply
// - TAU B.Arch (existing encoded card): https://go.tau.ac.il/he/arts/ba/arch?v=admission-requirements
// - Technion B.Arch (existing encoded card): https://admissions.technion.ac.il/architecture-info/

export const ARCHITECTURE_HUB_PATH = '/programs/architecture';

export const architectureMeta = {
  title: 'לימודי אדריכלות: תנאי קבלה, מבחני מיון ומועדים',
  ogTitle: 'לימודי אדריכלות: תנאי קבלה, מבחני מיון ומועדים | MyWay',
  description:
    'איפה לומדים אדריכלות ומה צריך כדי להתקבל: סכם, פסיכומטרי, מבחני מיון ומועדים בתל אביב, בטכניון, באריאל, בחיפה, בסמי שמעון ובבצלאל.',
} as const;

export const architectureAnswer = {
  heading: 'איפה לומדים אדריכלות ומה צריך כדי להתקבל?',
  body: 'אדריכלות (B.Arch) לומדים בישראל באוניברסיטאות, בבצלאל ובמכללות, ובכל מוסד הציונים הם רק חלק מהקבלה: ברוב המסלולים יש גם מבחן מיון, סדנת מיון, ריאיון או תיק עבודות. בחיפה נדרש סכם 560 ומעלה ויש גם מסלולים ללא פסיכומטרי, בסמי שמעון פסיכומטרי 560 ומעלה, ובתל אביב פסיכומטרי מעל 550. השוו את התנאים והמועדים בטבלה.',
} as const;

export const architectureTableHeading = 'השוואת תנאי קבלה ומבחני מיון לאדריכלות';

export interface ArchitectureTableRow {
  id: string;
  institution: string;
  href: string;
  admissionRoute: string;
  screening: string;
  dates: string;
}

export const architectureTableRows: readonly ArchitectureTableRow[] = [
  {
    id: 'tau',
    institution: 'אוניברסיטת תל אביב',
    href: '/institutions/tau',
    admissionRoute:
      'פסיכומטרי מעל 550 (551 ומעלה). בגרות במתמטיקה: 5 יח״ל בציון 70 ומעלה, או 4 יח״ל בציון 80 ומעלה, או 3 יח״ל בציון 90 ומעלה. אנגלית ברמת מתקדמים א׳ (100 ומעלה). ציון הקבלה: 50% ציון התאמה ו־50% ציון מבחן המיון.',
    screening: 'מבחן מיון אדריכלי — חובה',
    dates: 'טרם פורסם למחזור תשפ״ח',
  },
  {
    id: 'technion',
    institution: 'הטכניון',
    href: '/institutions/technion',
    admissionRoute:
      'בגרות מלאה: מתמטיקה 4 יח״ל בציון 70 או 5 יח״ל בציון 65, ואנגלית 4 יח״ל לפחות. סכם ארכיטקטורה 85 פורסם לסמסטר חורף תשפ״ז (משלב בגרות, פסיכומטרי ובחינת כניסה).',
    screening: 'בחינת כניסה בארכיטקטורה — חובה, נערכת בעברית ובודקת יכולות דו־ממדיות ותלת־ממדיות',
    dates: 'טרם פורסם למחזור תשפ״ח',
  },
  {
    id: 'ariel',
    institution: 'אוניברסיטת אריאל',
    href: '/programs/ariel_architecture',
    admissionRoute: 'מבחן קבלה באדריכלות ותיק עבודות',
    screening: 'מבחן קבלה באדריכלות — חובה; תיק עבודות — חובה',
    dates: '—',
  },
  {
    id: 'haifa',
    institution: 'אוניברסיטת חיפה',
    href: '/institutions/haifa',
    admissionRoute:
      'סכם 560 ומעלה (טווח המתנה 521–559). מסלולים ללא פסיכומטרי: ממוצע 85 ומעלה במכינת אוניברסיטת חיפה; אפיק מיוחד למשרתי מילואים, זרועות הביטחון ומפונים עם תעודת בגרות מלאה; תואר ראשון קודם ממוסד מוכר.',
    screening: 'מבחן מעשי וריאיון קבלה — בכל המסלולים',
    dates: 'מבחן מעשי: 23.02.2027; ריאיון: 2–3.03.2027',
  },
  {
    id: 'sce',
    institution: 'המכללה האקדמית להנדסה סמי שמעון',
    href: '/institutions/sce',
    admissionRoute:
      'זכאות לבגרות. פסיכומטרי או פסיכוטכני 560 ומעלה. מתמטיקה: 3 יח״ל בציון 90, או 4 יח״ל בציון 80, או 5 יח״ל בציון 70.',
    screening: 'סדנת מיון וריאיון אישי',
    dates: 'סדנת מיון: 3.2.2027',
  },
  {
    id: 'bezalel',
    institution: 'בצלאל',
    href: '/institutions/bezalel',
    admissionRoute: 'סף ציונים לא פורסם',
    screening: 'תהליך הקבלה כולל לרוב בחינות מעשיות וראיונות אישיים',
    dates: 'ההרשמה לתשפ״ח נסגרת ב־20.1.2027',
  },
];

export const architectureFaqHeading = 'שאלות נפוצות';

export interface ArchitectureFaqItem {
  question: string;
  answer: string;
}

export const architectureFaq: readonly ArchitectureFaqItem[] = [
  {
    question: 'אפשר ללמוד אדריכלות בלי פסיכומטרי?',
    answer:
      'כן, באוניברסיטת חיפה. לצד קבלה לפי סכם 560 ומעלה, חיפה מקבלת לארכיטקטורה גם בוגרי מכינת אוניברסיטת חיפה בממוצע 85 ומעלה, משרתי מילואים, זרועות הביטחון ומפונים עם תעודת בגרות מלאה, ובעלי תואר ראשון קודם ממוסד מוכר. בכל המסלולים עוברים מבחן מעשי וריאיון קבלה, ונדרש גם סיווג באנגלית ובעברית. בתל אביב ובסמי שמעון נדרש פסיכומטרי (בסמי שמעון פסיכומטרי או פסיכוטכני).',
  },
  {
    question: 'איזה מבחן מיון יש באדריכלות?',
    answer:
      'בתל אביב יש מבחן מיון אדריכלי, והוא 50% מציון הקבלה. בטכניון יש בחינת כניסה בארכיטקטורה שנערכת בעברית ובודקת יכולות דו־ממדיות ותלת־ממדיות. באריאל יש מבחן קבלה באדריכלות ותיק עבודות. בחיפה יש מבחן מעשי ואחריו ריאיון קבלה. בסמי שמעון יש סדנת מיון וריאיון אישי. בבצלאל תהליך הקבלה כולל לרוב בחינות מעשיות וראיונות אישיים.',
  },
  {
    question: 'מתי מבחני המיון לאדריכלות?',
    answer:
      'באוניברסיטת חיפה המבחן המעשי ב־23.02.2027 והריאיונות ב־2–3.03.2027. בסמי שמעון סדנת המיון ב־3.2.2027. בבצלאל ההרשמה לתשפ״ח נסגרת ב־20.1.2027. בתל אביב ובטכניון מועדי המבחנים למחזור תשפ״ח טרם פורסמו.',
  },
];

export const architectureInstitutionLinks: Readonly<
  Record<string, { label: string; href: string }>
> = {
  haifa: { label: 'לימודי אדריכלות באוניברסיטת חיפה', href: ARCHITECTURE_HUB_PATH },
  sce: { label: 'אדריכלות בסמי שמעון', href: ARCHITECTURE_HUB_PATH },
  bezalel: { label: 'ארכיטקטורה בבצלאל', href: ARCHITECTURE_HUB_PATH },
};
