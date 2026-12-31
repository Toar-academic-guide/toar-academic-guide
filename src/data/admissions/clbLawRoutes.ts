export const CLB_LAW_PROGRAM_ID = 'ramat_gan_law';
export const CLB_LAW_INSTITUTION_ID = 'ramat_gan';
/** Internal source metadata only — never render visibly on student-facing pages. */
export const CLB_LAW_OFFICIAL_URL = 'https://clb.ac.il/law/llb/';

export const CLB_LAW_DIRECT_BAGRUT_MIN = 90;
export const CLB_LAW_CONDITIONAL_70_BAGRUT_MIN = 85;
export const CLB_LAW_CONDITIONAL_75_BAGRUT_MIN = 70;

export const CLB_LAW_INTRO =
  'תוכלו להתקבל למשפטים בלי פסיכומטרי. בחרו את מסלול הקבלה שמתאים לציונים שלכם.';

export const CLB_LAW_TABLE_ROWS = [
  {
    route: 'קבלה ישירה',
    conditions: 'תעודת בגרות מלאה בממוצע 90 ומעלה',
  },
  {
    route: 'קבלה על תנאי',
    conditions: 'תעודת בגרות מלאה בממוצע 85 ומעלה. לצורך המשך הלימודים נדרש ממוצע לימודים שנתי 70',
  },
  {
    route: 'קבלה על תנאי',
    conditions: 'תעודת בגרות מלאה בממוצע 70 ומעלה. לצורך המשך הלימודים נדרש ממוצע לימודים שנתי 75',
  },
  {
    route: 'מכינה ייעודית סמסטריאלית',
    conditions:
      'סיום מכינה ייעודית סמסטריאלית במדעי הרוח והחברה בממוצע 80 ומעלה וציון 60 לפחות בכל מקצוע',
  },
  {
    route: 'מכינה ייעודית שנתית',
    conditions:
      'סיום מכינה ייעודית שנתית במדעי הרוח והחברה בממוצע 70 ומעלה וציון 60 לפחות בכל מקצוע',
  },
] as const;

export const CLB_LAW_FOOTER =
  'בכל המסלולים הקבלה כוללת ריאיון אישי והגשת חיבור. אם עברית אינה שפת האם שלכם, תעברו גם בחינת עברית.';

export const CLB_LAW_INSTITUTION_CARD_LINE =
  'קבלה ישירה: ממוצע בגרות 90 ומעלה, בלי פסיכומטרי. קבלה על תנאי: ממוצע בגרות 70 ומעלה. ריאיון אישי והגשת חיבור בכל המסלולים.';

export const CLB_LAW_FAQ_QUESTION =
  'מה צריך כדי להתקבל למשפטים במרכז האקדמי למשפט ולעסקים – רמת גן?';

export const CLB_LAW_FAQ_ANSWER =
  'תוכלו להתקבל למשפטים בלי פסיכומטרי. עם תעודת בגרות מלאה בממוצע 90 ומעלה הקבלה היא ישירה. עם ממוצע בגרות 85 ומעלה תוכלו להתקבל על תנאי, והמשך הלימודים מותנה בממוצע לימודים שנתי 70. עם ממוצע בגרות 70 ומעלה תוכלו להתקבל על תנאי, והמשך הלימודים מותנה בממוצע לימודים שנתי 75. מסלול נוסף הוא מכינה ייעודית במדעי הרוח והחברה: במכינה סמסטריאלית נדרש ממוצע 80 ומעלה, ובמכינה שנתית ממוצע 70 ומעלה, ובשתיהן נדרש ציון 60 לפחות בכל מקצוע. בכל המסלולים הקבלה כוללת ריאיון אישי והגשת חיבור, ואם עברית אינה שפת האם שלכם, תעברו גם בחינת עברית.';

export const CLB_LAW_NOTES: string[] = [
  CLB_LAW_INTRO,
  ...CLB_LAW_TABLE_ROWS.map((row) => `${row.route}: ${row.conditions}.`),
  CLB_LAW_FOOTER,
];
