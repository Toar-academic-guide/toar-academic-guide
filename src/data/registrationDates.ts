// Reviewed 27 November 2026. Evidence stays internal; do not render check-date stamps.
export const registrationCheckedOn = '2026-11-27';
export const semesterValiditySources = {
  technionDates: 'https://admissions.technion.ac.il/registeration-dates/',
  technionValidity: 'https://admissions.technion.ac.il/technion_psychometri/',
  haifa: 'https://admissions.haifa.ac.il/registration-deadlines-and-entrance-exams/',
  huji: 'https://info.huji.ac.il/registration-process/calendar',
  bgu: 'https://www.bgu.ac.il/events/registrastion-2027-2028/',
  tauSpring: 'https://go.tau.ac.il/he/reg-dates',
  bguSpring: 'https://www.bgu.ac.il/welcome/contents/spring-semester/ba-spring-semester/',
  openuSpring: 'https://www.openu.ac.il/registration/spring/pages/default.aspx',
};
export type RegistrationRow = {
  id: string;
  institution: string;
  opens: string | null;
  opensNotes?: string[];
  closes: string | null;
  closeNotes?: string[];
  lastPsychometric: string | null;
  semesterStart: string | null;
  sourceUrls: string[];
  checkedAt: string;
};
export const springRegistration: RegistrationRow[] = [
  {
    id: 'technion',
    institution: 'הטכניון',
    opens: '1.11.2026',
    opensNotes: ['בשעה 10:00'],
    closes: '28.1.2027',
    closeNotes: ['הרשמה מאוחרת מ־31.1.2027, על בסיס מקום פנוי'],
    lastPsychometric: 'דצמבר 2026',
    semesterStart: '24.3.2027',
    sourceUrls: [semesterValiditySources.technionDates],
    checkedAt: registrationCheckedOn,
  },
  {
    id: 'haifa',
    institution: 'אוניברסיטת חיפה',
    opens: '29.11.2026',
    closes: null,
    lastPsychometric: null,
    semesterStart: null,
    sourceUrls: [semesterValiditySources.haifa],
    checkedAt: registrationCheckedOn,
  },
  {
    id: 'huji',
    institution: 'האוניברסיטה העברית',
    opens: '03.01.2027',
    closes: null,
    lastPsychometric: null,
    semesterStart: null,
    sourceUrls: [semesterValiditySources.huji],
    checkedAt: registrationCheckedOn,
  },
  {
    id: 'tau',
    institution: 'אוניברסיטת תל אביב',
    opens: '1.11.2026',
    closes: 'התוכניות רשאיות לסגור את ההרשמה ללא הודעה מוקדמת.',
    lastPsychometric: null,
    semesterStart: null,
    sourceUrls: [semesterValiditySources.tauSpring],
    checkedAt: registrationCheckedOn,
  },
  {
    id: 'bgu',
    institution: 'אוניברסיטת בן־גוריון',
    opens: '3.1.2027',
    closes: null,
    lastPsychometric: null,
    semesterStart: '28.2.2027',
    sourceUrls: [semesterValiditySources.bguSpring],
    checkedAt: registrationCheckedOn,
  },
  {
    id: 'openu',
    institution: 'האוניברסיטה הפתוחה',
    opens: '1.11.2026',
    closes: '29.12.2026',
    closeNotes: [
      'הרשמה מאוחרת: 30.12.2026–12.2.2027',
      'הרשמה עד 5.3.2027 תתאפשר על בסיס מקום פנוי בקבוצת הלימוד.',
    ],
    lastPsychometric: null,
    semesterStart: '7.3.2027',
    sourceUrls: [semesterValiditySources.openuSpring],
    checkedAt: registrationCheckedOn,
  },
];
export const autumnRegistration = [
  {
    id: 'technion',
    institution: 'הטכניון',
    opens: null,
    note: 'לוחות הזמנים יתפרסמו בסמוך לפתיחת הרישום.',
    sourceUrls: [semesterValiditySources.technionDates, semesterValiditySources.technionValidity],
    checkedAt: registrationCheckedOn,
    psychometricRules: [
      "אפריל תקף לסמסטר א' — המועד האחרון לרפואה ולמסלולי רפואה.",
      "יולי: הדיון לסמסטר א' על בסיס מקום פנוי.",
      "ספטמבר אינו תקף לסמסטר א'.",
    ],
  },
  {
    id: 'bgu',
    institution: 'אוניברסיטת בן־גוריון',
    opens: '31.1.2027',
    note: 'לכל תוכניות הלימוד; שנת הלימודים מתחילה באוקטובר 2027.',
    sourceUrls: [semesterValiditySources.bgu],
    checkedAt: registrationCheckedOn,
  },
  {
    id: 'haifa-design',
    institution: 'בית הספר לעיצוב, אוניברסיטת חיפה',
    opens: '01.11.2026',
    note: 'בית הספר לעיצוב בלבד.',
    sourceUrls: [semesterValiditySources.haifa],
    checkedAt: registrationCheckedOn,
  },
];
export type SpringProgrammeList = {
  institution: string;
  year: 'תשפ״ו' | 'תשפ״ז';
  degree: 'BA';
  items: string[];
  academicBackgroundOnly?: string[];
  note?: string;
  sourceUrl: string;
  checkedAt: string;
};
export const springProgrammeLists: SpringProgrammeList[] = [
  {
    institution: 'האוניברסיטה העברית',
    year: 'תשפ״ו',
    degree: 'BA',
    items: [
      'בלשנות',
      'היסטוריה',
      'היסטוריה של עם ישראל ויהדות זמננו',
      'הלשון העברית',
      'התכנית הרב־תחומית במדעי הרוח',
      'לימודי אסיה',
      'לימודים ספרדיים ולטינו־אמריקניים',
      'לימודים קלאסיים',
      'לימודים רומאניים',
      'מדע הדתות',
      'מדעי היהדות',
      'מוסיקולוגיה (באישור החוג)',
      'מחשבת ישראל',
      'מקרא',
      'ספרות עברית',
      'ספרות כללית והשוואתית',
      'פילוסופיה',
      'שפה וספרות גרמנית',
      'שפה וספרות ערבית',
      'תולדות האמנות',
      'תולדות התאטרון',
      'תלמוד והלכה',
      'גאוגרפיה, סביבה וגאואינפורמטיקה',
      'מדע המדינה',
      'מדעי המחשב (חד־חוגי, עם חטיבה, דו־חוגי או בשילוב בלשנות)',
    ],
    note: 'רשימת תשפ״ז תפורסם במהלך דצמבר.',
    sourceUrl: 'https://info.huji.ac.il/registration-process/SecondSemester',
    checkedAt: registrationCheckedOn,
  },
  {
    institution: 'אוניברסיטת בן־גוריון',
    year: 'תשפ״ו',
    degree: 'BA',
    items: [
      'היסטוריה כללית',
      'לימודי מדינת ישראל',
      'מחשבת ישראל',
      'לשון עברית',
      'פוליטיקה וממשל',
      'לימודי אפריקה',
      'היסטוריה של עם ישראל',
      'ארכיאולוגיה',
      'לימודים רב־תחומיים במסלול הדו־מחלקתי',
      'אפיק מעבר למדעי האחיות (סיעוד), קמפוס אילת',
    ],
    academicBackgroundOnly: ['מתמטיקה', 'פיזיקה', 'כימיה', 'מדעי החיים', 'מדעי כדור הארץ והסביבה'],
    sourceUrl: semesterValiditySources.bguSpring,
    checkedAt: registrationCheckedOn,
  },
  {
    institution: 'אוניברסיטת תל אביב — הפקולטה לאמנויות',
    year: 'תשפ״ו',
    degree: 'BA',
    items: ['תולדות האמנות', 'התכנית הרב־תחומית באמנויות', 'אמנות התיאטרון'],
    sourceUrl: 'https://arts.tau.ac.il/events/SemesterB',
    checkedAt: registrationCheckedOn,
  },
];
const spring = (id: string) => springRegistration.find((row) => row.id === id)!;
const autumn = (id: string) => autumnRegistration.find((row) => row.id === id)!;
export const registrationFaq = [
  {
    question: 'מתי נפתחת ההרשמה לסמסטר ב׳ תשפ״ז?',
    answer: `בטכניון, באוניברסיטת תל אביב ובאוניברסיטה הפתוחה ההרשמה נפתחה ב־${spring('tau').opens}. באוניברסיטת חיפה היא נפתחת ב־${spring('haifa').opens}, באוניברסיטה העברית ב־${spring('huji').opens} ובאוניברסיטת בן־גוריון ב־${spring('bgu').opens}.`,
  },
  {
    question: 'אפשר להתחיל תואר ראשון במרץ 2027?',
    answer: `כן. סמסטר האביב מתחיל ב־${spring('bgu').semesterStart} בבן־גוריון, ב־${spring('openu').semesterStart} באוניברסיטה הפתוחה וב־${spring('technion').semesterStart} בטכניון. יש לבדוק שהחוג המבוקש פתוח להרשמה; הרשימות ההיסטוריות בהמשך אינן הבטחה לפתיחה השנה.`,
  },
  {
    question: 'מתי נפתחת ההרשמה לשנת תשפ״ח?',
    answer: `באוניברסיטת בן־גוריון ההרשמה נפתחת ב־${autumn('bgu').opens}. בבית הספר לעיצוב של אוניברסיטת חיפה היא נפתחה ב־${autumn('haifa-design').opens}. הטכניון יפרסם את לוחות הזמנים בסמוך לפתיחת הרישום.`,
  },
  {
    question: 'איזה מועד פסיכומטרי תקף לסמסטר ב׳ תשפ״ז?',
    answer: `בטכניון, מועד ${spring('technion').lastPsychometric} הוא המועד האחרון התקף. בשאר המוסדות צריך לבדוק את דרישות החוג ומועד מסירת הציונים לפני הרשמה לבחינה.`,
  },
];
