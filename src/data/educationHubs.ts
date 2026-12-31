export interface EducationRow {
  institution: string;
  programId?: string;
  degree: string;
  certificate: string;
  bagrut: string;
  combined: string;
  other: string;
  sources: string[];
  cycle?: string;
}

export interface EducationHub {
  subject: string;
  title: string;
  description: string;
  heading: string;
  question: string;
  answer: string;
  tableTitle: string;
  rows: EducationRow[];
  faq: [question: string, answer: string][];
  relatedLinks?: [href: string, label: string][];
  includeAllRowsInItemList?: boolean;
}

const beitBerl = {
  institution: 'בית ברל',
  degree: 'B.Ed.',
  certificate: 'כן',
  bagrut: 'ממוצע בגרות 85 ומעלה',
  combined: 'לא פורסם',
  other: 'בחלק מהמסלולים ייתכנו ראיון או בחינת כניסה',
};
const beitAdmissions = 'https://www.beitberl.ac.il/admission/b-ed/';
const yellinAdmissions = 'https://www.dyellin.ac.il/prerequisites';
const yellin = {
  institution: 'דוד ילין',
  degree: 'B.Ed.',
  other: 'ועדת קבלה, ראיון אישי וסיווג באנגלית',
};
const seminar = {
  institution: 'סמינר הקיבוצים',
  degree: 'B.Ed.',
  certificate: 'כן',
  bagrut: 'ממוצע בגרות 85 ומעלה',
  combined: 'ציון משולב 524 ומעלה',
  other: 'מיון נוסף בכל מסלול ואמירנט למי שנרשמים בלי פסיכומטרי',
};
const seminarAdmissions = 'https://www.smkb.ac.il/registration/application/info/';
const seminarFaculty = 'https://www.smkb.ac.il/academic-programs/undergraduate/education-faculty';
const hemdat = {
  institution: 'חמדת',
  degree: 'B.Ed.',
  bagrut: 'ממוצע בגרות 92 ומעלה, 4 יח״ל באנגלית ומקצוע מוגבר',
  combined: 'ציון התאמה 525 ומעלה',
  other: 'אפשר גם עם מכינה ייעודית בממוצע משוקלל 92 ומעלה ואנגלית ברמת 4 יח״ל לפחות',
};

const specialEducation: EducationHub = {
  subject: 'חינוך מיוחד',
  title: 'לימודי חינוך מיוחד: תנאי קבלה ל-B.Ed. ול-B.A.',
  description:
    'איפה לומדים חינוך מיוחד ומה צריך כדי להתקבל? השוו בין B.Ed. עם תעודת הוראה ל-B.A. באוניברסיטת חיפה, לפי ממוצע הבגרות והציון המשולב.',
  heading: 'לימודי חינוך מיוחד: B.Ed. במכללות ו-B.A. באוניברסיטה',
  question: 'איך לומדים חינוך מיוחד?',
  answer:
    'אם אתם רוצים ללמוד לתואר ראשון בחינוך מיוחד, תוכלו לבחור בין B.Ed. במכללה לחינוך, שכולל תעודת הוראה, לבין B.A. באוניברסיטת חיפה. בחיפה אפשר להוסיף לימודי תעודת הוראה מהשנה השלישית. ברוב המוסדות שבטבלה תוכלו להגיש מועמדות בלי פסיכומטרי עם ממוצע בגרות של 85 עד 95, לפי המוסד.',
  tableTitle: 'תנאי קבלה לחינוך מיוחד לפי מוסד',
  rows: [
    {
      ...beitBerl,
      programId: 'beit_berl_special_education',
      sources: [beitAdmissions, 'https://www.beitberl.ac.il/academic/chinuch-meyuchad/'],
    },
    {
      ...yellin,
      programId: 'david_yellin_special_education',
      certificate: 'כן, לגילי 6–21',
      bagrut: 'ממוצע בגרות או מכינה 95 ומעלה',
      combined: 'ציון משולב 540 ומעלה',
      sources: [yellinAdmissions, 'https://www.dyellin.ac.il/bed/special_ed'],
    },
    { ...seminar, sources: [seminarAdmissions, `${seminarFaculty}/special-edu/about/`] },
    {
      institution: 'אוניברסיטת חיפה',
      degree: 'B.A.',
      certificate: 'לא. אפשר להוסיף לימודי תעודה לגילי 6–21 מהשנה השלישית',
      bagrut: 'בגרות מלאה בממוצע משוקלל 95 ומעלה',
      combined: 'סכם 600 ומעלה (טווח המתנה 570–599)',
      other: 'קורות חיים, סיווג באנגלית ובעברית וראיון לפי החלטת המחלקה',
      sources: ['https://admissions.haifa.ac.il/education/program/3192/'],
    },
    {
      institution: 'מכללת הרצוג',
      degree: 'B.Ed.',
      certificate: 'כן',
      bagrut: 'לא פורסם',
      combined: 'לא פורסם',
      other: 'ראיון אישי',
      sources: ['https://www.herzog.ac.il/programs/תואר-ראשון/תואר-ראשון-בחינוך-מיוחד/'],
    },
  ],
  faq: [
    [
      'מה ההבדל בין B.Ed. ל-B.A. בחינוך מיוחד?',
      'במכללות לחינוך לימודי B.Ed. משלבים התנסות בהוראה ותעודת הוראה. באוניברסיטת חיפה לומדים חינוך מיוחד לצד חוג נוסף לתואר B.A. אם תרצו ללמד, תצטרכו ללמוד גם לתעודת הוראה.',
    ],
    [
      'מה האפשרויות אם הממוצע שלכם נמוך מהסף?',
      'בדוד ילין, אם עברתם את ועדת הקבלה, תוכלו לפנות לוועדת חריגים או למכינה ייעודית. באוניברסיטת חיפה יש גם מסלול אופק, שבו צריך לעבור ארבעה קורסים בציון 80 ומעלה בסמסטר הראשון.',
    ],
    [
      'לאילו גילאים מכשירה תעודת ההוראה בחינוך מיוחד?',
      'בדוד ילין, בסמינר הקיבוצים ובאוניברסיטת חיפה התעודה מיועדת לגילי 6–21. אם תרצו לעבוד עם ילדים בגיל הגן, תוכלו ללמוד חינוך מיוחד בגיל הרך.',
    ],
  ],
};

const earlyChildhood: EducationHub = {
  subject: 'חינוך לגיל הרך',
  title: 'תואר בחינוך לגיל הרך (B.Ed.): תנאי קבלה במכללות',
  description:
    'תואר ראשון בחינוך לגיל הרך עם תעודת הוראה בגן הילדים. השוו את ממוצע הבגרות הנדרש בלי פסיכומטרי, את הציון המשולב ואת תנאי הקבלה הנוספים בכל מכללה.',
  heading: 'תואר ראשון בחינוך לגיל הרך (B.Ed.)',
  question: 'מה צריך כדי ללמוד חינוך לגיל הרך?',
  answer:
    'תואר ראשון בחינוך לגיל הרך (B.Ed.) מכשיר אתכם להוראה בגן הילדים. בלי פסיכומטרי נדרש ממוצע בגרות של 85 לפחות בבית ברל ובסמינר הקיבוצים, ושל 92 לפחות בדוד ילין, באורנים, בתלפיות, בחמדת ובלוינסקי־וינגייט. אפשר להגיש מועמדות גם לפי ציון משולב של הבגרות והפסיכומטרי. בחלק מהמכללות תעברו גם ראיון או ועדת קבלה.',
  tableTitle: 'תנאי קבלה לחינוך לגיל הרך לפי מכללה',
  rows: [
    {
      ...beitBerl,
      programId: 'beit_berl_early_childhood',
      certificate: 'כן, לגן הילדים',
      sources: [beitAdmissions, 'https://www.beitberl.ac.il/academic/gil-rach/'],
    },
    {
      ...yellin,
      programId: 'david_yellin_early_childhood',
      degree: 'B.Ed. (4 שנים)',
      certificate: 'כן, מלידה עד גיל 6',
      bagrut: 'ממוצע בגרות או מכינה 92 ומעלה',
      combined: 'ציון משולב 540 ומעלה',
      sources: [yellinAdmissions, 'https://www.dyellin.ac.il/bed/kindergarden'],
    },
    { ...seminar, sources: [seminarAdmissions, `${seminarFaculty}/childhood-edu/about/`] },
    {
      institution: 'אורנים',
      programId: 'oranim_education',
      degree: 'B.Ed.',
      certificate: 'כן, מלידה עד גיל 6',
      bagrut: 'ממוצע בגרות או מכינה 92 ומעלה, 4 יח״ל באנגלית ומקצוע מוגבר של 5 יח״ל',
      // The current B.Ed. panel specifies 525. The old 540 block is hidden (WebPartWPQ10).
      combined: 'ציון משולב 525 ומעלה',
      other: 'אמירנט לפני תחילת הלימודים למי שנרשמים בלי פסיכומטרי',
      cycle: 'תשפ״ח',
      sources: [
        'https://www.oranim.ac.il/sites/heb/about/admin-units/students-administration/registration/approval-degree/Pages/default.aspx',
        'https://www.oranim.ac.il/sites/heb/academic-units/education-faculty/hugim/kindergarten-teacher-class/about/pages/default.aspx',
      ],
    },
    {
      institution: 'תלפיות',
      degree: 'B.Ed.',
      certificate: 'כן',
      bagrut: 'ממוצע בגרות 92 ומעלה ו־4 יח״ל לפחות באנגלית',
      combined: 'לא פורסם',
      other: 'ועדת קבלה או ראיון אישי',
      sources: [
        'https://www.talpiot.ac.il/admission-requirements-for-a-bachelors-degree/',
        'https://www.talpiot.ac.il/bachelors-degree-in-early-childhood-education/',
      ],
    },
    {
      ...hemdat,
      institution: 'חמדת (מסלול לנשים)',
      certificate: 'לא צוין',
      sources: ['https://www.hemdat.ac.il/class/גיל-הרך-תואר-ראשון-נשים/'],
    },
    {
      institution: 'לוינסקי־וינגייט',
      degree: 'B.Ed.',
      certificate: 'כן, מלידה עד גיל 6',
      bagrut: 'ממוצע בגרות 92 ומעלה',
      combined: 'ציון התאמה 540 ומעלה בתנאי המסלול, לעומת 550 ומעלה בתנאי הקמפוס',
      other: '4 יח״ל לפחות באנגלית וועדת קבלה',
      sources: [
        'https://www.l-w.ac.il/course/bed/bed-early-childhood/',
        'https://www.l-w.ac.il/information-and-registration/lewinsky-campus/admission-requirements-bachelor-degree/',
      ],
    },
  ],
  faq: [
    [
      'האם תואר בגיל הרך כולל תעודת הוראה?',
      'כן, במסלולים להכשרת גננות וגננים לומדים לתואר ולתעודת הוראה יחד. בבית ברל, למשל, מקבלים גם תעודה בליווי הורים בתהליך החינוכי.',
    ],
    [
      'מה ההבדל בין חינוך לגיל הרך לחינוך מיוחד בגיל הרך?',
      'המסלול הרגיל מכשיר אתכם להוראה בגן הילדים. במסלול של חינוך מיוחד בגיל הרך לומדים להתאים את ההוראה לילדים עם צרכים מיוחדים. בסמינר הקיבוצים אפשר לקבל את שתי תעודות ההוראה במסלול אחד.',
    ],
    [
      'מה אפשר לעשות אם הממוצע שלכם נמוך מ־92?',
      'תוכלו לבחור במכללה שבה סף הבגרות הוא 85 או להגיש מועמדות לפי ציון משולב. בדוד ילין, אם עברתם את ועדת הקבלה, תוכלו לפנות לוועדת חריגים או למכינה ייעודית.',
    ],
  ],
};

const nonFormal: EducationHub = {
  subject: 'חינוך בלתי פורמלי',
  title: 'תואר בחינוך בלתי פורמלי (B.Ed.): תנאי קבלה',
  description:
    'תואר ראשון בחינוך בלתי פורמלי וקידום נוער. השוו בין המכללות לפי ממוצע הבגרות הנדרש בלי פסיכומטרי, הציון המשולב והאפשרות לשלב תעודת הוראה.',
  heading: 'תואר ראשון בחינוך בלתי פורמלי (B.Ed.)',
  question: 'מה צריך כדי ללמוד חינוך בלתי פורמלי?',
  answer:
    'תואר ראשון בחינוך בלתי פורמלי (B.Ed.) מכשיר אתכם להדרכת בני נוער ולעבודה בקהילה. בלי פסיכומטרי נדרש ממוצע בגרות של 85 לפחות בבית ברל ובסמינר הקיבוצים, ושל 92 לפחות בחמדת. עם פסיכומטרי תוכלו להגיש מועמדות בציון משולב של 524 ומעלה בסמינר הקיבוצים או בציון התאמה של 525 ומעלה בחמדת.',
  tableTitle: 'תנאי קבלה לחינוך בלתי פורמלי לפי מכללה',
  rows: [
    {
      ...beitBerl,
      programId: 'beit_berl_non_formal_education',
      institution: 'בית ברל (חינוך בלתי פורמלי וקידום נוער)',
      certificate: 'אפשר לשלב תעודת הוראה לעל־יסודי',
      sources: [beitAdmissions, 'https://www.beitberl.ac.il/academic/bilti-formal/'],
    },
    {
      ...seminar,
      certificate: 'אפשר לשלב במסלול של ארבע שנים',
      sources: [seminarAdmissions, `${seminarFaculty}/informal/about/`],
    },
    {
      ...hemdat,
      certificate: 'לא במסלול החד־חוגי. אפשר לשלב עם חינוך מיוחד',
      sources: ['https://www.hemdat.ac.il/class/חינוך-בלתי-פורמלי/'],
    },
    {
      ...yellin,
      programId: 'david_yellin_non_formal_education',
      degree: 'B.Ed. (3 שנים)',
      certificate: 'אפשר להוסיף בשנה רביעית',
      // This department is in secondary education, excluded from the general 92 rule.
      // Its three-year education-worker award has no published programme cutoff.
      bagrut: 'לא פורסם',
      combined: 'לא פורסם',
      sources: [
        yellinAdmissions,
        'https://www.dyellin.ac.il/bed/non_formal_education',
        'https://www.dyellin.ac.il/bed/junior_high_ed',
      ],
    },
  ],
  faq: [
    [
      'מה זה B.Ed. בחינוך בלתי פורמלי?',
      'זהו תואר ראשון בחינוך שמתמקד בהנחיית קבוצות ובפיתוח תוכניות לנוער ולקהילה. בדוד ילין, למשל, מקבלים עם התואר תעודת עובד חינוך שמאפשרת לעבוד במסגרות חינוך בלתי פורמליות.',
    ],
    [
      'מה קורה אם ממוצע הבגרות שלכם נמוך מ־85?',
      'תוכלו להגיש מועמדות לפי ציון משולב. בסמינר הקיבוצים אפשר לקבל עד 10% מהסטודנטים בכל תוכנית כחריגים, אחרי ראיון אישי ובנסיבות מיוחדות כמו ניסיון עשיר בהדרכה.',
    ],
    [
      'איך מתכוננים למיון?',
      'בבית ברל ובסמינר הקיבוצים המיון עשוי לכלול ראיון אישי או קבוצתי. אם הדרכתם בתנועת נוער או התנדבתם בקהילה, חשבו על דוגמה לקושי שפגשתם בקבוצה ואיך התמודדתם איתו.',
    ],
  ],
};

const specialEarlyChildhood: EducationHub = {
  subject: 'חינוך מיוחד בגיל הרך',
  title: 'חינוך מיוחד בגיל הרך: תואר B.Ed. ותנאי קבלה בלי פסיכומטרי',
  description:
    'רוצים לעבוד בגני ילדים בחינוך המיוחד? השוו תנאי קבלה ל-B.Ed. בחינוך מיוחד בגיל הרך, עם ממוצע בגרות 85 עד 92 בלי פסיכומטרי, ובדקו את הסיכויים שלכם בחינם.',
  heading: 'לימודי חינוך מיוחד בגיל הרך (B.Ed.)',
  question: 'איך לומדים חינוך מיוחד בגיל הרך?',
  answer:
    'חינוך מיוחד בגיל הרך הוא תואר B.Ed. שמכשיר אתכם לעבוד בגני ילדים בחינוך המיוחד, ובחלק מהמסלולים גם בגן הרגיל: בסיום מקבלים תואר ותעודת הוראה לגילי הגן. בכל המכללות שבטבלה אפשר להתקבל בלי פסיכומטרי, עם ממוצע בגרות של 85 עד 92, לפי המכללה. הכניסו את הציונים שלכם למחשבון ותראו איפה אתם עומדים.',
  tableTitle: 'תנאי קבלה לחינוך מיוחד בגיל הרך לפי מכללה',
  includeAllRowsInItemList: true,
  rows: [
    {
      institution: 'בית ברל',
      programId: 'beit_berl_special_early_childhood',
      degree: 'B.Ed. (נתיב משולב)',
      certificate: 'כן, לגן בחינוך המיוחד ובחינוך הרגיל (לידה עד 6)',
      bagrut: 'ממוצע בגרות 85 ומעלה',
      combined: 'לא פורסם',
      other: 'מגיל 30 אפשר גם בלי בגרות, אחרי תוכנית ההכנה של המכללה',
      sources: [beitAdmissions, 'https://www.beitberl.ac.il/academic/meyuhad-rach/'],
    },
    {
      institution: 'לוינסקי־וינגייט',
      degree: 'B.Ed. בגיל הרך עם התמחות בחינוך מיוחד ורגיל (4 שנים)',
      certificate: 'כן, לגיל הרך בחינוך המיוחד ובחינוך הרגיל (לידה עד 6)',
      bagrut: 'ממוצע בגרות 92 ומעלה',
      combined: 'ציון התאמה 540 ומעלה בתנאי המסלול, לעומת 550 ומעלה בתנאי הקמפוס',
      other: '4 יח״ל לפחות באנגלית וועדת קבלה',
      sources: [
        'https://www.l-w.ac.il/course/bed/early-childhood-education-in-special-bed-education-and-regular-education/',
        'https://www.l-w.ac.il/information-and-registration/lewinsky-campus/admission-requirements-bachelor-degree/',
      ],
    },
    {
      institution: 'אורנים',
      degree: 'B.Ed. בחינוך מיוחד לגיל הרך',
      certificate: 'כן, בחינוך המיוחד ובחינוך הרגיל (גילאי 3–6)',
      bagrut: 'ממוצע בגרות או מכינה 92 ומעלה, 4 יח״ל באנגלית ומקצוע מוגבר של 5 יח״ל',
      combined: 'ציון משולב 525 ומעלה',
      other: 'אמירנט לפני תחילת הלימודים למי שנרשמים בלי פסיכומטרי',
      sources: [
        'https://www.oranim.ac.il/sites/heb/academic-units/education-faculty/hugim/kindergarten-teacher-class/preschoolers-special/pages/default.aspx',
        'https://www.oranim.ac.il/sites/heb/about/admin-units/students-administration/registration/approval-degree/pages/default.aspx',
      ],
    },
    {
      ...seminar,
      sources: [seminarAdmissions, `${seminarFaculty}/special-education/`],
    },
  ],
  faq: [
    [
      'מה ההבדל בין חינוך מיוחד בגיל הרך לחינוך מיוחד?',
      'חינוך מיוחד בגיל הרך מכשיר אתכם לעבודה בגני ילדים, עד גיל 6. מסלול החינוך המיוחד מכשיר להוראה בבית הספר, ובחלק מהמכללות לגילי 6–21.',
    ],
    [
      'אפשר ללמוד חינוך מיוחד בגיל הרך בלי פסיכומטרי?',
      'כן. בכל המכללות שבטבלה אפשר להתקבל בלי פסיכומטרי: בבית ברל ובסמינר הקיבוצים עם ממוצע בגרות מ־85, ובלוינסקי־וינגייט ובאורנים מ־92.',
    ],
    [
      'מקבלים גם תעודת הוראה לגן הרגיל?',
      'כן, ברוב המסלולים. בבית ברל, בלוינסקי־וינגייט ובאורנים מקבלים תעודת הוראה גם לחינוך המיוחד וגם לחינוך הרגיל בגילי הגן.',
    ],
  ],
  relatedLinks: [
    ['/programs/education', 'כל מסלולי החינוך וההוראה'],
    ['/programs/early_childhood', 'חינוך לגיל הרך'],
    ['/programs/special_education', 'חינוך מיוחד'],
    ['/without-psychometric', 'תארים בלי פסיכומטרי'],
    ['/calculator', 'בדקו את הסיכויים שלכם'],
  ],
};

export const educationHubs = new Map([
  ['special_education', specialEducation],
  ['early_childhood', earlyChildhood],
  ['non_formal_education', nonFormal],
  ['special_early_childhood', specialEarlyChildhood],
]);
