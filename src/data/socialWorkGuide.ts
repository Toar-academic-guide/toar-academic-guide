// Official sources (metadata/comments only — never render visibly on the page):
// - TAU (2026-11-27, 2026-11-29 online courses, re-read 2027-01-01 base page): https://go.tau.ac.il/he/social-sciences/ba/social-work
// - HUJI (2026-11-27, re-read 2027-01-01): https://info.huji.ac.il/bachelor/social-work
// - BGU (2026-12-04 ruling; feed unreadable via browse 2027-01-01): https://www.bgu.ac.il/welcome/ba/catalog/categories/social-work/
// - Haifa (2026-11-27, re-read 2027-01-01): https://admissions.haifa.ac.il/social-welfare-health-sciences/program/3082/
// - BIU: not probed (standing rule)
// - Ariel (2026-11-27, re-read 2027-01-01 via search snippets — updated to תשפ״ח): https://www.ariel.ac.il/wp/socialwork/%D7%AA%D7%A0%D7%90%D7%99-%D7%94%D7%A7%D7%91%D7%9C%D7%94-%D7%91%D7%A2%D7%91%D7%95%D7%93%D7%94-%D7%A1%D7%95%D7%A6%D7%99%D7%90%D7%9C%D7%99%D7%AA/
// - Tel-Hai (2026-11-27; admission tab truncated 2027-01-01): https://www.telhai.ac.il/BA_%D7%A2%D7%91%D7%95%D7%93%D7%94_%D7%A1%D7%95%D7%A6%D7%99%D7%90%D7%9C%D7%99%D7%AA
// - Ashkelon (2026-11-27, re-read 2027-01-01): https://www.aac.ac.il/social-work/%D7%91%D7%99%D7%94%D7%A1-%D7%9C%D7%A2%D7%91%D7%95%D7%93%D7%94-%D7%A1%D7%95%D7%A6%D7%99%D7%90%D7%9C%D7%99%D7%AA/%D7%AA%D7%95%D7%90%D7%A8-%D7%A8%D7%90%D7%A9%D7%95%D7%9F-b-s-w-%D7%91%D7%A2%D7%91%D7%95%D7%93%D7%94-%D7%A1%D7%95%D7%A6%D7%99%D7%90%D7%9C%D7%99%D7%AA/%D7%AA%D7%A0%D7%90%D7%99-%D7%A7%D7%91%D7%9C%D7%94/
// - Ruppin (2026-11-27, re-read 2027-01-01 — updated to תשפ״ח, mandatory interview all tracks, closes 30.04.2027): https://www.ruppin.ac.il/faculties/ba/social-work/application-requirements/
// - Sapir (2026-11-27, re-read 2027-01-01): https://www.sapir.ac.il/ba/social_work-ba
// - YVC (2026-11-27, re-read 2027-01-01): https://www.yvc.ac.il/2registration-for-bachelor-degree/
// - Zefat (2026-11-27; unreadable via browse 2027-01-01): https://landing.zefat.ac.il/%D7%93%D7%A3-%D7%A0%D7%97%D7%99%D7%AA%D7%94-%D7%A2%D7%91%D7%95%D7%93%D7%94-%D7%A1%D7%95%D7%A6%D7%99%D7%90%D7%9C%D7%99%D7%AA/
// - JMC (2026-11-27, re-read 2027-01-01 via search snippets): https://www.jmc.ac.il/%D7%AA%D7%95%D7%9B%D7%A0%D7%99%D7%95%D7%AA-%D7%9C%D7%99%D7%9E%D7%95%D7%93/%D7%91%D7%99%D7%94-%D7%A1-%D7%94%D7%91%D7%99%D7%A0%D7%AA%D7%97%D7%95%D7%9E%D7%99-%D7%9C%D7%97%D7%91%D7%A8%D7%94-%D7%95%D7%A7%D7%94%D7%99%D7%9C%D7%94/%D7%A2%D7%91%D7%95%D7%93%D7%94-%D7%A1%D7%95%D7%A6%D7%99%D7%90%D7%9C%D7%99%D7%AA-bsw/%D7%A7%D7%91%D7%9C%D7%94-%D7%95%D7%A8%D7%99%D7%A9%D7%95%D7%9D/%D7%AA%D7%A0%D7%90%D7%99-%D7%A7%D7%91%D7%9C%D7%94/
// - Western Galilee: Cloudflare blocked (not probed)

export const SOCIAL_WORK_HUB_PATH = '/programs/social_work';

export const socialWorkMeta = {
  title: 'לימודי עבודה סוציאלית: תנאי קבלה, עם ובלי פסיכומטרי',
  ogTitle: 'לימודי עבודה סוציאלית: תנאי קבלה, עם ובלי פסיכומטרי | MyWay',
  description:
    'תנאי הקבלה לעבודה סוציאלית באוניברסיטאות ובמכללות: איפה מתקבלים לפי ממוצע בגרות בלבד, מה הסף בסכם ובפסיכומטרי ואיפה יש ראיון. בדקו את הסיכויים שלכם בחינם.',
  h1: 'עבודה סוציאלית: תנאי קבלה באוניברסיטאות ובמכללות',
} as const;

export const SOCIAL_WORK_HUJI_NOTES = [
  'בתשפ״ז: סף הקבלה לחוג 20.250 (ציון משוקלל בסולם האוניברסיטה). קבלה ישירה לפי ממוצע בגרות בלבד: 10.75 בסולם האוניברסיטה, או לפי פסיכומטרי: 675 לבעלי זכאות לבגרות. לראויים לקידום ולבעלי רקע יש ספים נפרדים. נדרשת אנגלית ברמת ״בסיסי״ (85). ההרשמה לתשפ״ז נסגרה ותנאי תשפ״ח טרם פורסמו.',
];

export const SOCIAL_WORK_ARIEL_NOTES = [
  'בתשפ״ח: קבלה לפי בגרות בלבד בממוצע 105 (103–104: רשימת המתנה), או ציון קבלה משולב 600 עם פסיכומטרי 550 לפחות. נדרשים גיל 20 ומעלה בעת ההרשמה ואנגלית 85 לפחות. ראיון אישי או קבוצתי לפי שיקול דעת ועדת הקבלה.',
];

export const SOCIAL_WORK_BGU_NOTES = [
  'בתשפ״ז, במסלול הרגיל ובמסלול לימודי נוער בבאר שבע: סכם 580 וגם פסיכומטרי 550, או ממוצע בגרות 108, או פסיכומטרי 630.',
  'נדרשות אנגלית ברמת בסיסי ועברית ברמה ו׳ למי שחייבים בסיווג. קבלה בעדיפות ראשונה, או בעדיפות שנייה אחרי המסלול האחר בעבודה סוציאלית.',
  'ראיון אינו נדרש במסלול הרגיל. זימון לראיון אפשרי רק בדיון חריגים, אחרי שליחת קו״ח והצהרת כוונות.',
  'בקמפוס אילת: סכם 500 וגם פסיכומטרי 500, או ממוצע בגרות 95 בסתיו תשפ״ז (100 באביב תשפ״ז), או פסיכומטרי 520. במכינת 30+ ובדיון חריגים ייתכן זימון לראיון.',
  'משך הלימודים: 3 שנים בבאר שבע, שנתיים באילת.',
];

export const SOCIAL_WORK_TELHAI_NOTES = [
  'ציון משוקלל 605 (טווח ועדה מ-595), או פסיכומטרי גולמי 615 (טווח ועדה מ-605). נדרשת אנגלית ברמת ״בסיסי״; מי שאין לו פסיכומטרי נדרש לאמירנט בציון 85 לפחות.',
];

export const SOCIAL_WORK_TAU_WITHOUT_PSYCHO_CONDITIONS =
  'ארבע חלופות קבלה ללא פסיכומטרי: (1) ממוצע בגרות משוקלל 95 ומעלה ושלושה קורסים מקוונים בממוצע כללי 82 לפחות (מבוא למדעי הפסיכולוגיה, צמיחה כלכלית וצדק חלוקתי, וקורס לבחירה אישית מרשימת הקורסים המקוונים); (2) ממוצע בגרות משוקלל 102 ומעלה והקורס המקוון "מבוא למדעי הפסיכולוגיה" בציון 85 לפחות; (3) תואר ראשון או שני ממוסד מוכר על ידי המל״ג בממוצע 85 ומעלה; (4) תואר שלישי. בבחינות הקורסים המקוונים נחשב רק מועד א׳. בית הספר רשאי לזמן לריאיון ולעדכן את הסף בהתרעה של שבועיים.';

export interface SocialWorkTableRow {
  id: string;
  institution: string;
  href?: string;
  psychometricOrSekhem: string;
  withoutPsychometric: string;
  interview: string;
  academicYear: string;
  bagrutOnly: boolean;
  answerName?: string;
  bagrutFaqSummary?: string;
  sekhemFaqSummary?: string;
}

export const socialWorkTableHeading = 'תנאי קבלה לעבודה סוציאלית לפי מוסד';
export const socialWorkTableCaption =
  'התנאים כפי שכל מוסד מפרסם אותם, בסולם של המוסד. סכם של מוסד אחד אינו בר השוואה לסכם של מוסד אחר. חלק מהמוסדות מציגים את תנאי תשפ״ז וחלק כבר פרסמו תנאים לתשפ״ח. כשמוסד לא פרסם נתון, כתוב ״לא פורסם״ או ״בדקו באתר המוסד״.';

export const socialWorkTableRows: readonly SocialWorkTableRow[] = [
  {
    id: 'tau',
    institution: 'אוניברסיטת תל אביב',
    href: '/programs/tau_socialwork',
    psychometricOrSekhem:
      'ציון התאמה: סף קבלה 580, סף דחייה 579. או פסיכומטרי 680 לפחות עם זכאות לבגרות, או בגרות משוקללת 102 ומעלה עם פרק מילולי 130 לפחות.',
    withoutPsychometric:
      'ממוצע בגרות משוקלל 95 ומעלה ושלושה קורסים מקוונים בממוצע 82 לפחות (מבוא למדעי הפסיכולוגיה, צמיחה כלכלית וצדק חלוקתי וקורס לבחירה), או ממוצע בגרות משוקלל 102 ומעלה וקורס מקוון "מבוא למדעי הפסיכולוגיה" בציון 85 לפחות, או תואר ראשון או שני ממוסד מוכר על ידי המל״ג בממוצע 85 ומעלה, או תואר שלישי. בבחינות הקורסים המקוונים נחשב רק מועד א׳.',
    interview: 'בית הספר רשאי לזמן לראיון אישי או קבוצתי.',
    academicYear: 'סמסטר א׳ תשפ״ז',
    bagrutOnly: false,
    sekhemFaqSummary: 'בתל אביב סף הקבלה בציון התאמה היה 580 בתשפ״ז',
  },
  {
    id: 'huji',
    institution: 'האוניברסיטה העברית',
    href: '/programs/huji_socialwork',
    psychometricOrSekhem:
      'סף הקבלה לחוג 20.250 (ציון משוקלל בסולם האוניברסיטה). קבלה ישירה לפי פסיכומטרי: 675 לבעלי זכאות לבגרות.',
    withoutPsychometric:
      'קבלה ישירה לפי ממוצע בגרות 10.75 בסולם האוניברסיטה. לראויים לקידום ולבעלי רקע יש ספים נפרדים.',
    interview: 'לא צוין בעמוד התוכנית.',
    academicYear: 'תשפ״ז (ההרשמה נסגרה; תנאי תשפ״ח טרם פורסמו)',
    bagrutOnly: true,
    answerName: 'באוניברסיטה העברית',
    bagrutFaqSummary: 'באוניברסיטה העברית בממוצע 10.75 בסולם האוניברסיטה (תשפ״ז)',
  },
  {
    id: 'bgu',
    institution: 'אוניברסיטת בן-גוריון בנגב',
    href: '/programs/bgu_socialwork',
    psychometricOrSekhem:
      'באר שבע (מסלול רגיל ומסלול לימודי נוער): סכם 580 וגם פסיכומטרי 550, או פסיכומטרי 630. קמפוס אילת: סכם 500 וגם פסיכומטרי 500, או פסיכומטרי 520. בכל המסלולים: אנגלית ברמת בסיסי, עברית ברמה ו׳ למי שחייבים בסיווג, קבלה בעדיפות ראשונה או שנייה אחרי המסלול האחר בעבודה סוציאלית.',
    withoutPsychometric:
      'באר שבע: ממוצע בגרות 108. קמפוס אילת: ממוצע בגרות 95 בסתיו תשפ״ז (100 באביב תשפ״ז). בכל המסלולים: אנגלית ברמת בסיסי, עברית ברמה ו׳ למי שחייבים בסיווג, קבלה בעדיפות ראשונה או שנייה אחרי המסלול האחר בעבודה סוציאלית.',
    interview:
      'ראיון אינו נדרש במסלול הרגיל. זימון לראיון אפשרי רק בדיון חריגים, אחרי שליחת קו״ח והצהרת כוונות (ובאילת גם במכינת 30+).',
    academicYear: 'תשפ״ז (משך הלימודים: 3 שנים בבאר שבע, שנתיים באילת)',
    bagrutOnly: true,
    answerName: 'בבן-גוריון',
    bagrutFaqSummary:
      'באוניברסיטת בן-גוריון בבאר שבע בממוצע 108 (תשפ״ז; באילת 95 בסתיו תשפ״ז ו-100 באביב תשפ״ז)',
    sekhemFaqSummary: 'בבן-גוריון סכם 580 וגם פסיכומטרי 550 בבאר שבע (תשפ״ז)',
  },
  {
    id: 'haifa',
    institution: 'אוניברסיטת חיפה',
    href: '/programs/haifa_socialwork',
    psychometricOrSekhem: 'סכם 615 ומעלה (טווח המתנה 580–614).',
    withoutPsychometric:
      'אין מסלול בגרות כללי. בגרות משוקללת 102 ומעלה רק באפיק למשרתי מילואים, זרועות הביטחון ומפונים; או מכינת אוניברסיטת חיפה בממוצע 90 ומעלה (ללא בונוסים).',
    interview: 'ראיון קבלה, גם למי שבטווח ההמתנה.',
    academicYear: 'לא צוינה שנת לימודים',
    bagrutOnly: false,
    sekhemFaqSummary: 'בחיפה נדרש סכם 615 ומעלה (טווח המתנה 580–614)',
  },
  {
    id: 'biu',
    institution: 'אוניברסיטת בר-אילן',
    href: '/programs/biu_socialwork',
    psychometricOrSekhem: 'בדקו באתר המוסד.',
    withoutPsychometric: 'בדקו באתר המוסד.',
    interview: 'בדקו באתר המוסד.',
    academicYear: '—',
    bagrutOnly: false,
  },
  {
    id: 'ariel',
    institution: 'אוניברסיטת אריאל',
    href: '/programs/ariel_socialwork',
    psychometricOrSekhem:
      'ציון קבלה משולב 600, עם פסיכומטרי 550 לפחות. ועדת חריגים: פסיכומטרי 580 לפחות.',
    withoutPsychometric: 'בגרות בלבד: ממוצע 105 (103–104: רשימת המתנה).',
    interview: 'ראיון אישי או קבוצתי לפי שיקול דעת ועדת הקבלה.',
    academicYear: 'תשפ״ח',
    bagrutOnly: true,
    answerName: 'באריאל',
    bagrutFaqSummary: 'באריאל בממוצע 105 (תשפ״ח)',
    sekhemFaqSummary: 'באריאל ציון קבלה משולב 600 (תשפ״ח)',
  },
  {
    id: 'telhai',
    institution: 'מכללת תל-חי',
    href: '/programs/telhai_socialwork',
    psychometricOrSekhem:
      'ציון משוקלל 605 (טווח ועדה מ-595), או פסיכומטרי גולמי 615 (טווח ועדה מ-605).',
    withoutPsychometric: 'לא פורסם מסלול לפי בגרות בלבד בעמוד התוכנית.',
    interview: 'לא צוין בעמוד התוכנית.',
    academicYear: 'לא צוינה שנת לימודים',
    bagrutOnly: false,
  },
  {
    id: 'ashkelon',
    institution: 'המכללה האקדמית אשקלון',
    psychometricOrSekhem: 'בגרות בממוצע 85 לפחות ופסיכומטרי 530 לפחות; או ציון התאמה 565.',
    withoutPsychometric: 'בגרות בממוצע 102 ומעלה – קבלה; 98–101.99 – קבלה בתנאי שנה א׳ (עד 15%).',
    interview: 'לא צוין (נדרש רק במסלול הנדסאים).',
    academicYear: 'לא צוינה שנת לימודים',
    bagrutOnly: true,
    answerName: 'באשקלון',
    bagrutFaqSummary: 'באשקלון בממוצע 102 ומעלה',
  },
  {
    id: 'ruppin',
    institution: 'המרכז האקדמי רופין',
    psychometricOrSekhem: 'פסיכומטרי 580 לפחות; או ציון קבלה 103 ומעלה (פסיכומטרי 550 לפחות).',
    withoutPsychometric: 'ממוצע בגרות משוקלל עם בונוסים 102 לפחות.',
    interview: 'ראיון קבלה — חובה בכל המסלולים.',
    academicYear: 'תשפ״ח (ההרשמה הרגילה נסגרת ב־30.04.2027)',
    bagrutOnly: true,
    answerName: 'ברופין',
    bagrutFaqSummary: 'ברופין בממוצע משוקלל 102 עם ראיון חובה (תשפ״ח)',
  },
  {
    id: 'sapir',
    institution: 'המכללה האקדמית ספיר',
    psychometricOrSekhem: 'פסיכומטרי 550 ומעלה ובגרות בממוצע 85 ומעלה (530–549: ועדת קבלה).',
    withoutPsychometric: 'בגרות בממוצע 96 ומעלה (93–95: ועדת קבלה).',
    interview: 'בית הספר רשאי לקיים ראיון קבוצתי או אישי.',
    academicYear: 'לא צוינה שנת לימודים',
    bagrutOnly: true,
    answerName: 'בספיר',
    bagrutFaqSummary: 'בספיר בממוצע 96 ומעלה',
  },
  {
    id: 'yvc',
    institution: 'האקדמית עמק יזרעאל',
    psychometricOrSekhem: 'לא פורסם בעמוד הרשמי — בדקו באתר המוסד.',
    withoutPsychometric:
      'מסלול בגרות (ממוצע גולמי, ללא בונוסים) מופיע בתנאי הקבלה הכלליים; הסף לחוג לא פורסם בעמוד הרשמי.',
    interview: 'לא צוין.',
    academicYear: 'תשפ״ח: ההרשמה נסגרת ב־30.06.2027',
    bagrutOnly: false,
  },
  {
    id: 'zefat',
    institution: 'המכללה האקדמית צפת',
    psychometricOrSekhem: 'סכ״ם 560 ומעלה, בתנאי שהפסיכומטרי 500 לפחות.',
    withoutPsychometric: 'ממוצע בגרות 92 ומעלה.',
    interview: 'ראיון אישי לכל המועמדים.',
    academicYear: 'לא צוינה שנת לימודים',
    bagrutOnly: true,
    answerName: 'בצפת',
    bagrutFaqSummary: 'בצפת בממוצע 92 ומעלה עם ראיון',
  },
  {
    id: 'jmc',
    institution: 'המרכז האקדמי הרב-תחומי ירושלים',
    psychometricOrSekhem: 'ציון מתאם 550 ומעלה; או פסיכומטרי 600 ומעלה עם ממוצע בגרות 98.',
    withoutPsychometric: 'ממוצע בגרות 105 ומעלה וראיון קבלה.',
    interview: 'ראיון קבלה בכל המסלולים.',
    academicYear: 'לא צוינה שנת לימודים',
    bagrutOnly: true,
    answerName: 'במרכז הרב-תחומי בירושלים',
    bagrutFaqSummary: 'במרכז הרב-תחומי בירושלים בממוצע 105 ומעלה עם ראיון',
  },
  {
    id: 'wgalil',
    institution: 'המכללה האקדמית גליל מערבי',
    psychometricOrSekhem: 'לא פורסם בעמוד הרשמי — בדקו באתר המוסד.',
    withoutPsychometric: 'לא פורסם בעמוד הרשמי — בדקו באתר המוסד.',
    interview: 'בדקו באתר המוסד.',
    academicYear: '—',
    bagrutOnly: false,
  },
];

function joinHebrewList(items: readonly string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} ו${items[items.length - 1]}`;
}

const bagrutOnlyNames = socialWorkTableRows
  .filter((row) => row.bagrutOnly && row.answerName)
  .map((row) => row.answerName!);

const bagrutFaqOrder = ['bgu', 'ariel', 'jmc', 'ruppin', 'ashkelon', 'sapir', 'zefat', 'huji'];
const bagrutFaqItems = bagrutFaqOrder
  .map((id) => socialWorkTableRows.find((row) => row.id === id)?.bagrutFaqSummary)
  .filter((summary): summary is string => Boolean(summary));

const sekhemFaqOrder = ['tau', 'haifa', 'bgu', 'ariel'];
const sekhemFaqItems = sekhemFaqOrder
  .map((id) => socialWorkTableRows.find((row) => row.id === id)?.sekhemFaqSummary)
  .filter((summary): summary is string => Boolean(summary));

export const socialWorkAnswer = {
  heading: 'האם צריך פסיכומטרי לעבודה סוציאלית?',
  body: `לא תמיד. בחלק מהמוסדות אפשר להתקבל לעבודה סוציאלית לפי ממוצע בגרות בלבד, בלי פסיכומטרי: ${joinHebrewList(bagrutOnlyNames)}. בתל אביב נדרשים לצד הבגרות גם קורסים מקוונים. בחיפה מסלול הבגרות פתוח רק למשרתי מילואים, זרועות הביטחון ומפונים. בחלק מהמוסדות נדרש גם ראיון.`,
  ctaPrefix: 'רוצים לדעת איפה אתם עומדים? ',
  ctaLabel: 'בדקו את סיכויי הקבלה שלכם',
  ctaHref: '/calculator',
} as const;

export const socialWorkAmirnetNote = {
  before:
    'מי שמתקבל בלי פסיכומטרי נדרש בחלק מהמוסדות (למשל רופין, תל-חי והמרכז הרב-תחומי בירושלים) למבחן ',
  linkLabel: 'אמירנט',
  href: '/amirnet',
  after: ' לסיווג באנגלית.',
} as const;

export const socialWorkWithoutPsychometricLink = {
  before: 'מחפשים עוד תחומים שאפשר להתחיל בלי פסיכומטרי? ',
  linkLabel: 'לימודים בלי פסיכומטרי',
  href: '/without-psychometric',
} as const;

export const socialWorkFaqHeading = 'שאלות נפוצות על קבלה לעבודה סוציאלית';

export interface SocialWorkFaqItem {
  question: string;
  answer: string;
  link?: { label: string; href: string };
}

export const socialWorkFaq: readonly SocialWorkFaqItem[] = [
  {
    question: socialWorkAnswer.heading,
    answer: socialWorkAnswer.body,
  },
  {
    question: 'איפה אפשר ללמוד עבודה סוציאלית לפי ממוצע בגרות בלבד?',
    answer: `לפי העמודים הרשמיים של המוסדות: ${joinHebrewList(bagrutFaqItems)}. בתל אביב נדרשים לצד הבגרות גם קורסים מקוונים.`,
  },
  {
    question: 'מה הסכם שצריך לעבודה סוציאלית?',
    answer: `כל מוסד מחשב ציון משוקלל בסולם משלו, ולכן אי אפשר להשוות ביניהם. לדוגמה, ${joinHebrewList(sekhemFaqItems)}. את הסכם שלכם אפשר לחשב במחשבון הסכם.`,
    link: { label: 'מחשבון הסכם', href: '/sekhem-calculator' },
  },
  {
    question: 'מתי יתפרסמו תנאי הקבלה לתשפ״ח?',
    answer:
      'חלק מהמוסדות כבר פרסמו תנאים לתשפ״ח (כמו אריאל ורופין, שבה ההרשמה הרגילה נסגרת ב-30.04.2027), ואחרים עדיין מציגים את תנאי תשפ״ז. בעמק יזרעאל ההרשמה לתשפ״ח למסלול המלא בעבודה סוציאלית נסגרת ב-30.06.2027, ולעבודה סוציאלית מועד הפסיכומטרי האחרון שם הוא אפריל 2027. מועדי הבחינה הקרובים מרוכזים בעמוד מועדי הפסיכומטרי.',
    link: { label: 'מועדי הפסיכומטרי', href: '/psychometric-dates' },
  },
];
