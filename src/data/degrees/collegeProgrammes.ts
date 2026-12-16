import { INSTITUTION_BY_ID, type InstitutionId } from '../institutions';
import type { Program } from './types';

interface CollegeProgrammeSpec {
  id: string;
  institutionId: Extract<
    InstitutionId,
    'achva' | 'beit_berl' | 'david_yellin' | 'oranim' | 'ruppin' | 'hit' | 'shenkar' | 'sce'
  >;
  name: string;
  category: string;
  credential: string;
  url: string;
  admissionsUrl?: string;
  durationYears?: number;
  notes: string[];
}

const davidYellinInterview = 'יש לעבור ועדת קבלה וריאיון אישי ולהציג ציון מיון באנגלית.';
const davidYellinLanguageChecks = [
  davidYellinInterview,
  'במסלול בעברית, בעלי בגרות ישראלית בשפה אחרת נדרשים לציון 110 לפחות ביע״ל עד סוף שנה א׳. לבעלי בגרות מחו״ל תנאים נפרדים.',
];

const oranimAdmissionsUrl =
  'https://www.oranim.ac.il/sites/heb/about/admin-units/students-administration/registration/approval-degree/Pages/default.aspx';
const institutionAdmissionsSourceUrls = new Set([
  oranimAdmissionsUrl,
  'https://www.beitberl.ac.il/admission/b-ed/',
  'https://dyellin.ac.il/prerequisites',
]);

// For the original entries see docs/admissions-verification/2026-11-08-four-colleges.md.
const specs: CollegeProgrammeSpec[] = [
  {
    id: 'achva_psychology',
    institutionId: 'achva',
    name: 'פסיכולוגיה (B.A.)',
    category: 'פסיכולוגיה',
    credential: 'B.A.',
    durationYears: 3,
    url: 'https://www.achva.ac.il/תואר-ראשון/תואר-ראשון-בפסיכולוגיה/',
    notes: [
      'קבלה על סמך בגרות: ממוצע 85 לפחות, עם 4 יחידות באנגלית בציון 70 לפחות.',
      'קיימים גם אפיקי קבלה על סמך פסיכומטרי או מכינה; התנאים המלאים מפורטים באתר המכללה.',
    ],
  },
  {
    id: 'achva_digital_behavior',
    institutionId: 'achva',
    name: 'התנהגות אנושית בעולם דיגיטלי (B.A.)',
    category: 'מדעי החברה',
    credential: 'B.A.',
    durationYears: 3,
    url: 'https://www.achva.ac.il/תואר-ראשון/תואר-ראשון-בהתנהגות-אנושית-בעידן-דיגי/',
    notes: [
      'קבלה על סמך בגרות: ממוצע 85, 3 יחידות במתמטיקה בציון 80 ו־4 יחידות באנגלית בציון 70.',
      'קיים גם אפיק עם בגרות מלאה וציון פסיכומטרי או סכם 535; תנאי האפיקים הנוספים באתר המכללה.',
    ],
  },
  {
    id: 'achva_cs_information_systems',
    institutionId: 'achva',
    name: 'מערכות מידע ומדעי המחשב היישומיים (B.Sc.)',
    category: 'מדעי המחשב',
    credential: 'B.Sc.',
    durationYears: 3,
    url: 'https://www.achva.ac.il/תואר-ראשון/תואר-ראשון-דו-חוגי-במערכות-מידע-ומדעי-ה/',
    notes: [
      'מסלול דו־חוגי. קבלה על סמך פסיכומטרי או סכם 550 לפחות, עם 4 יחידות במתמטיקה בציון 80 או 5 יחידות בציון 70.',
      'קיים גם אפיק ללא פסיכומטרי לבעלי ממוצע בגרות 100 לפחות העומדים בדרישת המתמטיקה; יתר האפיקים באתר המכללה.',
    ],
  },
  {
    id: 'achva_information_systems',
    institutionId: 'achva',
    name: 'מערכות מידע (B.Sc.)',
    category: 'מערכות מידע',
    credential: 'B.Sc.',
    durationYears: 3,
    url: 'https://www.achva.ac.il/תואר-ראשון/תואר-ראשון-במערכות-מידע/',
    notes: [
      'מסלול חד־חוגי. קבלה על סמך פסיכומטרי או סכם 550 לפחות, עם 5 יחידות במתמטיקה בציון 70 או 4 יחידות בציון 80.',
      'קיים גם אפיק בגרות בממוצע 90 לפחות עם דרישת המתמטיקה; יתר האפיקים באתר המכללה.',
    ],
  },
  {
    id: 'achva_communication_disorders',
    institutionId: 'achva',
    name: 'הפרעות בתקשורת (B.A.)',
    category: 'רפואה',
    credential: 'B.A.',
    durationYears: 3.5,
    url: 'https://www.achva.ac.il/תואר-ראשון/תואר-ראשון-בהפרעות-בתקשורת/',
    notes: [
      'קבלה על סמך סכם 650 לפחות או פסיכומטרי 630 לפחות, רמת אנגלית מתקדמים א׳ לפחות וועדת קבלה.',
      'למועמדים ששפת אמם אינה עברית נדרש ציון 107 לפחות ביע״ל.',
    ],
  },
  {
    id: 'achva_life_sciences',
    institutionId: 'achva',
    name: 'מדעי החיים (B.Sc.)',
    category: 'מדעי החיים',
    credential: 'B.Sc.',
    durationYears: 3,
    url: 'https://www.achva.ac.il/תואר-ראשון/תואר-ראשון-במדעי-החיים/',
    notes: [
      'קבלה על סמך בגרות: ממוצע 90 לפחות, 4 יחידות באנגלית בציון 70, 4 יחידות במתמטיקה בציון עובר ו־5 יחידות במקצוע מדעי בציון 70 לפחות.',
      'קיימים גם אפיקי פסיכומטרי ומכינה; פירוט התנאים באתר המכללה.',
    ],
  },
  {
    id: 'achva_education',
    institutionId: 'achva',
    name: 'חינוך ותעודת הוראה (B.Ed.)',
    category: 'חינוך',
    credential: 'B.Ed.',
    url: 'https://www.achva.ac.il/תואר-ראשון/תואר-ראשון-בחינוך/',
    notes: [
      'התואר משלב תעודת הוראה. משך הלימודים שלוש עד ארבע שנים, בהתאם למסלול.',
      'אפיקי הקבלה כוללים בגרות מלאה, פסיכומטרי, תעודת הנדסאי או מכינה ייעודית; המכללה מפרטת את התנאים בייעוץ והרשמה.',
    ],
  },
  {
    id: 'achva_social_humanities',
    institutionId: 'achva',
    name: 'מדעי החברה והרוח, רב־תחומי (B.A.)',
    category: 'מדעי החברה',
    credential: 'B.A.',
    durationYears: 3,
    url: 'https://www.achva.ac.il/תואר-ראשון/תואר-ראשון-b-a-רב-תחומי-במדעי-החברה-והרוח/',
    notes: [
      'קבלה על סמך בגרות: ממוצע 75 לפחות עם 4 יחידות באנגלית.',
      'קיימים גם אפיקי פסיכומטרי או סכם 400 ומכינה קדם־אקדמית; התנאים המלאים באתר המכללה.',
    ],
  },
  {
    id: 'beit_berl_early_childhood',
    institutionId: 'beit_berl',
    name: 'חינוך לגיל הרך (B.Ed.)',
    category: 'חינוך',
    credential: 'B.Ed.',
    url: 'https://www.beitberl.ac.il/academic/gil-rach/',
    admissionsUrl: 'https://www.beitberl.ac.il/admission/b-ed/',
    notes: ['קבלה על סמך בגרות: ממוצע 85 לפחות. בחלק מהמסלולים ייתכנו הליכי מיון נוספים.'],
  },
  {
    id: 'beit_berl_primary_education',
    institutionId: 'beit_berl',
    name: 'חינוך לבית הספר היסודי (B.Ed.)',
    category: 'חינוך',
    credential: 'B.Ed.',
    durationYears: 4,
    url: 'https://www.beitberl.ac.il/academic/yesodi/',
    admissionsUrl: 'https://www.beitberl.ac.il/admission/b-ed/',
    notes: [
      'המסלול משלב תואר ראשון ותעודת הוראה לבית הספר היסודי.',
      'קבלה על סמך בגרות: ממוצע 85 לפחות. בחלק מהמסלולים ייתכנו הליכי מיון נוספים.',
    ],
  },
  {
    id: 'beit_berl_secondary_education',
    institutionId: 'beit_berl',
    name: 'חינוך לבית הספר העל־יסודי (B.Ed.)',
    category: 'חינוך',
    credential: 'B.Ed.',
    durationYears: 4,
    url: 'https://www.beitberl.ac.il/academic/al-yesodi/',
    admissionsUrl: 'https://www.beitberl.ac.il/admission/b-ed/',
    notes: [
      'המסלול משלב תואר ראשון ותעודת הוראה לבית הספר העל־יסודי.',
      'קבלה על סמך בגרות: ממוצע 85 לפחות. בחלק מהמסלולים ייתכנו הליכי מיון נוספים.',
    ],
  },
  {
    id: 'beit_berl_special_education',
    institutionId: 'beit_berl',
    name: 'חינוך מיוחד (B.Ed.)',
    category: 'חינוך',
    credential: 'B.Ed.',
    url: 'https://www.beitberl.ac.il/academic/chinuch-meyuchad/',
    admissionsUrl: 'https://www.beitberl.ac.il/admission/b-ed/',
    notes: [
      'המסלול משלב תואר ראשון ותעודת הוראה בחינוך מיוחד.',
      'קבלה על סמך בגרות: ממוצע 85 לפחות. בחלק מהמסלולים ייתכנו הליכי מיון נוספים.',
    ],
  },
  {
    id: 'beit_berl_special_early_childhood',
    institutionId: 'beit_berl',
    name: 'חינוך מיוחד בגיל הרך (B.Ed.)',
    category: 'חינוך',
    credential: 'B.Ed.',
    url: 'https://www.beitberl.ac.il/academic/meyuhad-rach/',
    admissionsUrl: 'https://www.beitberl.ac.il/admission/b-ed/',
    notes: ['קבלה על סמך בגרות: ממוצע 85 לפחות. בחלק מהמסלולים ייתכנו הליכי מיון נוספים.'],
  },
  {
    id: 'beit_berl_english_teaching',
    institutionId: 'beit_berl',
    name: 'הוראת אנגלית (B.Ed.)',
    category: 'חינוך',
    credential: 'B.Ed.',
    url: 'https://www.beitberl.ac.il/academic/english/',
    admissionsUrl: 'https://www.beitberl.ac.il/admission/b-ed/',
    notes: [
      'קבלה על סמך בגרות: ממוצע 85 לפחות, עם 5 יחידות באנגלית בציון 80 לפחות. בחלק מהמסלולים ייתכנו הליכי מיון נוספים.',
    ],
  },
  {
    id: 'beit_berl_non_formal_education',
    institutionId: 'beit_berl',
    name: 'חינוך בלתי פורמלי (B.Ed.)',
    category: 'חינוך',
    credential: 'B.Ed.',
    url: 'https://www.beitberl.ac.il/academic/bilti-formal/',
    admissionsUrl: 'https://www.beitberl.ac.il/admission/b-ed/',
    notes: [
      'המסלול מעניק גם תעודת עובד חינוך; אפשר לשלב הכשרה לתעודת הוראה.',
      'קבלה על סמך בגרות: ממוצע 85 לפחות. בחלק מהמסלולים ייתכנו הליכי מיון נוספים.',
    ],
  },
  {
    id: 'beit_berl_youth_advancement',
    institutionId: 'beit_berl',
    name: 'קידום נוער (B.Ed.)',
    category: 'חינוך',
    credential: 'B.Ed.',
    url: 'https://www.beitberl.ac.il/academic/kidum-noar/',
    admissionsUrl: 'https://www.beitberl.ac.il/admission/b-ed/',
    notes: [
      'המסלול מעניק גם תעודת עובד חינוך בהתמחות בקידום נוער בסיכון.',
      'קבלה על סמך בגרות: ממוצע 85 לפחות. בחלק מהמסלולים ייתכנו הליכי מיון נוספים.',
    ],
  },
  {
    id: 'beit_berl_art_teaching',
    institutionId: 'beit_berl',
    name: 'אמנות והוראת אמנות (B.Ed.F.A.)',
    category: 'אמנות',
    credential: 'B.Ed.F.A.',
    url: 'https://www.beitberl.ac.il/academic/bedfa/',
    admissionsUrl: 'https://www.beitberl.ac.il/admission/bed-fa/',
    notes: [
      'ממוצע בגרות 85 לפחות. בריאיון עם ועדת המיון מציגים תיק עבודות ועבודת בית.',
      'בממוצע 80–85 אפשר להגיש מועמדות על סמך תרומה חברתית משמעותית. מתחת ל־85 וללא תרומה כזו ניתן לבקש קבלה חריגה.',
      'מעל גיל 30 אפשר להתקבל ללא בגרות דרך מכינה ייעודית בהיקף 6 שעות שבועיות, בציון סופי של 85 לפחות.',
      'בקבלה על סמך לימודים בשפה זרה נדרש ציון 80 לפחות ביע״ל.',
    ],
  },
  {
    id: 'beit_berl_film_education',
    institutionId: 'beit_berl',
    name: 'קולנוע והוראת קולנוע (B.Ed.F.A.)',
    category: 'קולנוע',
    credential: 'B.Ed.F.A.',
    url: 'https://www.beitberl.ac.il/academic/bed-cinema/',
    admissionsUrl: 'https://www.beitberl.ac.il/admission/bed-cinema/',
    notes: [
      'נדרשת תעודת בגרות. ממוצע בגרות 85 לפחות עם מקצוע מוגבר של 5 יחידות פוטר מפסיכומטרי.',
      'מבחן כניסה או עבודת בית וראיון אישי; בעלי בגרות שאינה עומדת בתנאי הפטור נדרשים לפסיכומטרי.',
    ],
  },
  {
    id: 'beit_berl_criminology',
    institutionId: 'beit_berl',
    name: 'קרימינולוגיה, קהילה וחינוך (B.A.)',
    category: 'מדעי החברה',
    credential: 'B.A.',
    durationYears: 3,
    url: 'https://www.beitberl.ac.il/academic/ba-criminlogoy/',
    admissionsUrl: 'https://www.beitberl.ac.il/admission/criminology/',
    notes: [
      'ממוצע בגרות 85 לפחות פוטר מפסיכומטרי; יש להציג ציון במבחן אמיר״ם.',
      'בממוצע בגרות 84 ומטה נדרש פסיכומטרי 450 לפחות. נדרשים גם ראיון ומכתב קבלה אישי.',
    ],
  },
  {
    id: 'beit_berl_ai_education',
    institutionId: 'beit_berl',
    name: 'בינה מלאכותית וחינוך (B.A.)',
    category: 'חינוך',
    credential: 'B.A.',
    url: 'https://www.beitberl.ac.il/degree/bed-ba/',
    notes: ['הענקת התואר מותנית באישור המועצה להשכלה גבוהה.', 'תנאי הקבלה למסלול עדיין לא ידועים.'],
  },
  {
    id: 'david_yellin_early_childhood',
    institutionId: 'david_yellin',
    name: 'חינוך לגיל הרך (B.Ed.)',
    category: 'חינוך',
    credential: 'B.Ed.',
    durationYears: 4,
    url: 'https://dyellin.ac.il/bed/kindergarden',
    notes: [
      'המסלול משלב תואר ראשון ותעודת הוראה לגיל הרך.',
      'ממוצע 92 לפחות בבגרות או במכינה מוכרת, או ציון משולב של 540 לפחות בבגרות ובפסיכומטרי.',
      davidYellinInterview,
    ],
  },
  {
    id: 'david_yellin_primary_education',
    institutionId: 'david_yellin',
    name: 'חינוך לבית הספר היסודי (B.Ed.)',
    category: 'חינוך',
    credential: 'B.Ed.',
    durationYears: 3,
    url: 'https://dyellin.ac.il/bed/elementary',
    notes: [
      'המסלול משלב תואר ראשון ותעודת הוראה לכיתות א׳–ו׳.',
      'ממוצע 92 לפחות בבגרות או במכינה מוכרת, או ציון משולב של 540 לפחות בבגרות ובפסיכומטרי.',
      davidYellinInterview,
      'מגיל 30 אפשר להגיש מועמדות ללא בגרות בתנאי שעומדים בדרישות תוכנית ההעצמה.',
    ],
  },
  {
    id: 'david_yellin_secondary_education',
    institutionId: 'david_yellin',
    name: 'חינוך לבית הספר העל־יסודי (B.Ed.)',
    category: 'חינוך',
    credential: 'B.Ed.',
    url: 'https://dyellin.ac.il/bed/junior_high_ed',
    notes: [
      'מסלול תלת־שנתי לתעודת הוראה אחת או ארבע־שנתי לשתי תעודות הוראה.',
      'ממוצע 95 לפחות בבגרות או במכינה מוכרת, או ציון משולב של 540 לפחות בבגרות ובפסיכומטרי.',
      ...davidYellinLanguageChecks,
    ],
  },
  {
    id: 'david_yellin_special_education',
    institutionId: 'david_yellin',
    name: 'חינוך מיוחד (B.Ed.)',
    category: 'חינוך',
    credential: 'B.Ed.',
    durationYears: 4,
    url: 'https://dyellin.ac.il/bed/special_ed',
    admissionsUrl: 'https://dyellin.ac.il/prerequisites',
    notes: [
      'המסלול משלב תואר ראשון ותעודת הוראה בחינוך מיוחד לגילי 6–21.',
      'ממוצע 95 לפחות בבגרות או במכינה מוכרת, או ציון משולב של 540 לפחות בבגרות ובפסיכומטרי.',
      ...davidYellinLanguageChecks,
    ],
  },
  {
    id: 'david_yellin_non_formal_education',
    institutionId: 'david_yellin',
    name: 'חינוך בלתי פורמלי במסלול העל־יסודי (B.Ed.)',
    category: 'חינוך',
    credential: 'B.Ed.',
    durationYears: 3,
    url: 'https://www.dyellin.ac.il/bed/non_formal_education',
    admissionsUrl: 'https://dyellin.ac.il/prerequisites',
    notes: [
      'בשלוש שנים מקבלים תואר ראשון בחינוך והוראה ותעודת עובד חינוך. אפשר להוסיף שנה רביעית לתעודת הוראה.',
      davidYellinInterview,
      'כדאי לברר עם המכללה מהו סף הקבלה למסלול התלת־שנתי.',
    ],
  },
  {
    id: 'shenkar_softwareeng',
    institutionId: 'shenkar',
    name: 'הנדסת תוכנה (B.Sc.)',
    category: 'הנדסה',
    credential: 'B.Sc.',
    durationYears: 4,
    url: 'https://www.shenkar.ac.il/engineering/bachelors/software_engineering/admission/',
    notes: [
      'בכל המסלולים נדרשות 4 או 5 יחידות במתמטיקה והוכחת שליטה בעברית.',
      'עם פסיכומטרי: בגרות מלאה בממוצע 80 לפחות ופסיכומטרי 580 לפחות.',
      'ללא פסיכומטרי: בגרות מלאה בממוצע 90 לפחות.',
      'להנדסאים: ממוצע דיפלומה 80 לפחות בבחינות החיצוניות, פרויקט גמר ותעודת בגרות מלאה.',
      'על סמך לימודים אקדמיים: השלמת שנה מלאה בתואר מדעי רלוונטי בממוצע שנתי 75 לפחות וממוצע בגרות 70 לפחות.',
      'בכל המסלולים נדרשים מבחני סיווג במתמטיקה ובפיזיקה. אם לא עברתם מבחן, עליכם להשתתף בקורס ״רמה 0״ של שנקר באותו מקצוע ולקבל ציון 65 לפחות.',
      'ועדת חריגים תבחן במקרים מיוחדים את קבלתכם גם אם אינכם עומדים בתנאים.',
    ],
  },
  // #529, 2026-12-03. SCE's department page uses strict boundaries, unlike its FAQ.
  {
    id: 'ruppin_industrial_eng',
    institutionId: 'ruppin',
    name: 'הנדסת תעשייה וניהול',
    category: 'הנדסה',
    credential: 'B.Sc.',
    url: 'https://www.ruppin.ac.il/faculties/ba/industrial-engineering/application-requirements/',
    notes: [
      'בגרות מלאה או תעודה מוכרת מקבילה, ובנוסף אחת מהאפשרויות: ממוצע בגרות משוקלל עם בונוסים 100 לפחות; או ממוצע 98 עם מתמטיקה 5 יחידות בציון 80 לפחות או 4 יחידות בציון 95 לפחות; או פסיכומטרי רב־תחומי או בדגש כמותי 580 לפחות, או 570 לפחות עם ציון כמותי 120 לפחות; או ציון קבלה משולב 106 לפחות עם פסיכומטרי 550 לפחות. מתמטיקה: 5 יחידות בציון 70 לפחות או 4 יחידות בציון 85 לפחות; אחרת קורס קדם או מבחן פטור בציון 70 לפחות. פיזיקה: 5 יחידות בציון 70 לפחות; אחרת קורסי יסודות הפיזיקה, קורס קיץ או מבחן פטור. להנדסאים: ממוצע 80 לפחות בבחינות החיצוניות כולל הפרויקט, או ממוצע פשוט 85 לפחות בקורסי ההנדסאות.',
    ],
  },
  {
    id: 'hit_industrial_eng',
    institutionId: 'hit',
    name: 'הנדסת תעשייה וניהול',
    category: 'הנדסה',
    credential: 'B.Sc.',
    url: 'https://www.hit.ac.il/academic/industrial_engineering_and_tech_management/bsc/',
    notes: [
      'בגרות מלאה ופסיכומטרי או פסיכוטכני 550 לפחות. תנאי פטור: ממוצע בגרות משוקלל 102 לפחות, הנדסאי עם ממוצע חיצוני 80 לפחות, או גיל 30 ומעלה. מתמטיקה: 5 יחידות בציון 70 לפחות או 4 יחידות בציון 80 לפחות; אחרת מכינה בציון 80 לפחות. פיזיקה: 3 יחידות בציון 70 לפחות; אחרת מכינה בציון 70 לפחות. מועמדים מעל גיל 30 עוברים מכינת השלמה במתמטיקה, בפיזיקה וביסודות המחשב.',
    ],
  },
  {
    id: 'shenkar_industrial_eng',
    institutionId: 'shenkar',
    name: 'הנדסת תעשייה וניהול',
    category: 'הנדסה',
    credential: 'B.Sc.',
    url: 'https://www.shenkar.ac.il/engineering/bachelors/industrial_engineering_management/admission/',
    notes: [
      'בלי פסיכומטרי: תעודת בגרות בממוצע 90 לפחות כולל בונוסים, עם מתמטיקה 4 יחידות בציון 85 לפחות או 5 יחידות בציון 75 לפחות. עם פסיכומטרי: ממוצע בגרות 90 לפחות כולל בונוסים וציון פסיכומטרי 620 לפחות, עם ציון כמותי 110 לפחות. להנדסאים: ממוצע 90 לפחות בבחינות החיצוניות ובפרויקט הגמר. המתקבלים משתתפים בקורס קיץ במתמטיקה ופיזיקה ונדרשים לציון עובר.',
    ],
  },
  {
    id: 'sce_industrial_eng',
    institutionId: 'sce',
    name: 'הנדסת תעשייה וניהול',
    category: 'הנדסה',
    credential: 'B.Sc.',
    url: 'https://www.sce.ac.il/academic-units1/beersheva/engineering/industrial-engineering',
    notes: [
      'בגרות מלאה; פסיכומטרי או פסיכוטכני בציון מעל 560; מתמטיקה 5 יחידות בציון מעל 70 או 4 יחידות בציון מעל 80.',
    ],
  },
];

function collegeProgramme(spec: CollegeProgrammeSpec): Program {
  const institution = INSTITUTION_BY_ID[spec.institutionId].name;
  return {
    id: spec.id,
    name: spec.name,
    awardedCredential: spec.credential,
    institution,
    institutionId: spec.institutionId,
    type: 'academic',
    category: spec.category,
    profileScore:
      spec.category === 'הנדסה'
        ? { AN: 3, TE: 2, CR: 0, SO: 1, LE: 3, OR: 4, DI: 2, ER: 2 }
        : { AN: 3, TE: 3, CR: 3, SO: 3, LE: 3, OR: 3, DI: 3, ER: 3 },
    admissionType: 'requirements',
    admissionRequirements: [],
    institutionDetails: [
      {
        institutionName: institution,
        durationYears: spec.durationYears ?? null,
        estimatedStudentsPerYear: '',
        quantitativeMinRequirement: null,
        englishMinRequirement: null,
        specificAdmissionNotes: spec.notes,
        officialCalculatorUrl: '',
        programUrl: spec.url,
        ...(spec.admissionsUrl
          ? {
              admissionsSourceCandidates: [
                {
                  id: `${spec.id}:${spec.institutionId}:source:admissions`,
                  origin: 'manual',
                  specificity: institutionAdmissionsSourceUrls.has(spec.admissionsUrl)
                    ? 'institution_admissions'
                    : 'program_admissions',
                  confidence: 'high',
                  url: spec.admissionsUrl,
                },
              ],
            }
          : {}),
      },
    ],
  };
}

export const collegeProgrammes = specs.map(collegeProgramme);

// Oranim already has a catalogue ID. Correct that record without adding a second route.
const oranimEducation = collegeProgramme({
  id: 'oranim_education',
  institutionId: 'oranim',
  name: 'חינוך והוראה - אורנים המכללה האקדמית לחינוך',
  category: 'חינוך',
  credential: 'B.Ed.',
  url: oranimAdmissionsUrl,
  admissionsUrl: oranimAdmissionsUrl,
  notes: [
    'לתואר בחינוך (B.Ed) נדרש ממוצע 92 לפחות בבגרות או במכינה קדם־אקדמית, עם 4 יחידות באנגלית ומקצוע מוגבר בהיקף 5 יחידות.',
    'אפשר גם להתקבל בציון משולב של 525 לפחות, המבוסס על ממוצע הבגרות המשוקלל והציון בפסיכומטרי.',
    'בלי ציון פסיכומטרי יש להיבחן באמירנט לפני תחילת הלימודים.',
    'אם שפת הלימוד בתיכון או שפת הבחינה הפסיכומטרית לא הייתה עברית, נדרש ציון 110 לפחות ביע״ל או ביעלנט עד סוף שנה א׳, וגם ציון 80 בבגרות בעברית בהיקף 5 יחידות או במכינת עברית.',
    'בחוגים לאנגלית ולערבית יש דרישות שפה נוספות. מי שלא עומדים בתנאי הקבלה יכולים לפנות לוועדת חריגים.',
  ],
});

const collegeProgrammeIds = new Set(
  [...collegeProgrammes, oranimEducation].map((program) => program.id),
);

export function isSourcedCollegeProgrammeId(programId: string): boolean {
  return collegeProgrammeIds.has(programId);
}

/** Keep existing database rows in sync only for routes reviewed in this correction. */
export function applyCollegeProgrammeDispositions<T extends Program>(program: T): T {
  if (program.id === 'mon_12220696298_graphic_design') return { ...program, isListed: false };
  const reviewed =
    program.id === oranimEducation.id
      ? oranimEducation
      : collegeProgrammes.find(
          (entry) =>
            entry.id === program.id &&
            (entry.institutionId === 'david_yellin' ||
              entry.id === 'beit_berl_ai_education' ||
              entry.id === 'beit_berl_art_teaching'),
        );
  if (!reviewed) return program;
  return {
    ...program,
    name: reviewed.name,
    awardedCredential: reviewed.awardedCredential,
    admissionType: 'requirements',
    admissionRequirements: [],
    thresholds: undefined,
    directPsychometric: undefined,
    minimumBagrut: undefined,
    minimumPsychometric: undefined,
    institutionDetails: reviewed.institutionDetails,
  };
}
