export interface AmirnetBand {
  min: number;
  max: number;
  /** Named placement level, or null when the verified table leaves this range unstated. */
  level: string | null;
  isExempt: boolean;
  postExemptionNote: string;
  admissionNote: string;
}

export interface AmirnetInstitution {
  id: string;
  name: string;
  exemption: string;
  advancedB: string;
  advancedA: string;
  admission: string;
  after: string;
  details: string;
  bands: readonly AmirnetBand[];
}

export interface AmirnetPlacement {
  institutionId: string;
  institutionName: string;
  level: string | null;
  isExempt: boolean;
  postExemptionNote: string;
  admissionNote: string;
}

export const AMIRNET_SCORE_MIN = 50;
export const AMIRNET_SCORE_MAX = 150;

/**
 * Single source of truth for both the static 9-institution SSR table and the
 * interactive Amirnet checker on /amirnet (#600).
 * Sources remain in issue metadata and src/data/amirnetSourceUrls.ts only.
 */
export const AMIRNET_INSTITUTIONS: readonly AmirnetInstitution[] = [
  {
    id: 'tau',
    name: 'אוניברסיטת תל אביב',
    exemption: '134+',
    advancedB: '120–133',
    advancedA: '100–119',
    admission:
      'טרום בסיסי (עד 84) נדחה אוטומטית, גם אחרי קבלה על תנאי. יש חריג לעולים ממדינות שבהן לא למדו אנגלית ברמת התיכון בישראל. לרוב נדרשת רמת מתקדמים א׳ עד תחילת הלימודים; בדקו את דרישת החוג.',
    after: 'פטור בקורסי אנגלית לפי תקנון הפקולטה.',
    details: 'בסיסי: 85–99. הסיווג לפי הרמה הגבוהה מבין הציונים התקפים. אמירנט מוכר מ־1.5.2024.',
    bands: [
      {
        min: 134,
        max: 150,
        level: 'פטור',
        isExempt: true,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 120,
        max: 133,
        level: 'מתקדמים ב׳',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 100,
        max: 119,
        level: 'מתקדמים א׳',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 85,
        max: 99,
        level: 'בסיסי',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 50,
        max: 84,
        level: 'טרום בסיסי',
        isExempt: false,
        postExemptionNote: '',
        admissionNote:
          'טרום בסיסי (עד 84) נדחה אוטומטית; קיים חריג לעולים ממדינות שבהן לא למדו אנגלית ברמת התיכון בישראל.',
      },
    ],
  },
  {
    id: 'technion',
    name: 'הטכניון',
    exemption: '134–150',
    advancedB: '120–133',
    advancedA: '104–119',
    admission:
      'ציון 103 ומטה מונע קבלה למסלולים שאינם רפואה, גם אם הסכם עומד בסף. לרפואה נדרש 120 לפחות.',
    after: 'פטור מלימודי אנגלית. העמוד אינו מפרט חובת קורסי תוכן לאחר מכן.',
    details: 'מתקדמים א׳ מתחילה כאן ב־104, ולא ב־100.',
    bands: [
      {
        min: 134,
        max: 150,
        level: 'פטור',
        isExempt: true,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 120,
        max: 133,
        level: 'מתקדמים ב׳',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 104,
        max: 119,
        level: 'מתקדמים א׳',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: 'לרפואה נדרש 120 לפחות.',
      },
      {
        min: 50,
        max: 103,
        level: null,
        isExempt: false,
        postExemptionNote: '',
        admissionNote: 'ציון 103 ומטה מונע קבלה למסלולים שאינם רפואה. לרפואה נדרש 120 לפחות.',
      },
    ],
  },
  {
    id: 'huji',
    name: 'האוניברסיטה העברית',
    exemption: '134+',
    advancedB: '120–133',
    advancedA: '100–119',
    admission: 'בסיסי (85–99) הוא סף הקבלה הכללי לתואר ראשון; בחלק מהחוגים נדרשת רמה גבוהה יותר.',
    after: 'פטור בקורסי האנגלית. מי שהתקבל ללא פטור נדרש להגיע אליו עד תחילת שנה ב׳.',
    details: 'טרום בסיסי ב׳: 70–84; טרום בסיסי א׳: 50–69.',
    bands: [
      {
        min: 134,
        max: 150,
        level: 'פטור',
        isExempt: true,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 120,
        max: 133,
        level: 'מתקדמים ב׳',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 100,
        max: 119,
        level: 'מתקדמים א׳',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 85,
        max: 99,
        level: 'בסיסי',
        isExempt: false,
        postExemptionNote: '',
        admissionNote:
          'בסיסי (85–99) הוא סף הקבלה הכללי לתואר ראשון; בחלק מהחוגים נדרשת רמה גבוהה יותר.',
      },
      {
        min: 70,
        max: 84,
        level: 'טרום בסיסי ב׳',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: 'מתחת לסף הקבלה הכללי לתואר ראשון (בסיסי, 85–99).',
      },
      {
        min: 50,
        max: 69,
        level: 'טרום בסיסי א׳',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: 'מתחת לסף הקבלה הכללי לתואר ראשון (בסיסי, 85–99).',
      },
    ],
  },
  {
    id: 'biu',
    name: 'אוניברסיטת בר־אילן',
    exemption: '134+',
    advancedB: '120–133',
    advancedA: '100–119',
    admission: 'בעמוד המקושר לא פורסם סף דחייה כללי. בדקו את תנאי התוכנית.',
    after: 'פטור מלימודי אנגלית כשפה זרה.',
    details: 'בסיסי: 85–99. הכרה בקורס אנגלית ממוסד אחר נבדקת בנפרד.',
    bands: [
      {
        min: 134,
        max: 150,
        level: 'פטור',
        isExempt: true,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 120,
        max: 133,
        level: 'מתקדמים ב׳',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 100,
        max: 119,
        level: 'מתקדמים א׳',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 85,
        max: 99,
        level: 'בסיסי',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
      { min: 50, max: 84, level: null, isExempt: false, postExemptionNote: '', admissionNote: '' },
    ],
  },
  {
    id: 'haifa',
    name: 'אוניברסיטת חיפה',
    exemption: '134+',
    advancedB: '120–133',
    advancedA: '100–119',
    admission:
      'סף הקבלה הוא 85. לפי עמוד היחידה, בטווח 50–84 אפשר להתקבל על תנאי ולהגיע לבסיסי עד סוף שנה א׳; היחידה מייחסת זאת למתווה מל״ג מ־13.6.2013.',
    after: 'גם בסיווג פטור נדרשים שני קורסי תוכן באנגלית.',
    details: 'בסיסי: 85–99; טרום בסיסי ב׳: 70–84; טרום בסיסי א׳: 50–69.',
    bands: [
      {
        min: 134,
        max: 150,
        level: 'פטור',
        isExempt: true,
        postExemptionNote: 'גם בסיווג פטור נדרשים שני קורסי תוכן באנגלית.',
        admissionNote: '',
      },
      {
        min: 120,
        max: 133,
        level: 'מתקדמים ב׳',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 100,
        max: 119,
        level: 'מתקדמים א׳',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 85,
        max: 99,
        level: 'בסיסי',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 70,
        max: 84,
        level: 'טרום בסיסי ב׳',
        isExempt: false,
        postExemptionNote: '',
        admissionNote:
          'סף הקבלה הוא 85. בטווח 50–84 אפשר להתקבל על תנאי ולהגיע לרמת בסיסי עד סוף שנה א׳.',
      },
      {
        min: 50,
        max: 69,
        level: 'טרום בסיסי א׳',
        isExempt: false,
        postExemptionNote: '',
        admissionNote:
          'סף הקבלה הוא 85. בטווח 50–84 אפשר להתקבל על תנאי ולהגיע לרמת בסיסי עד סוף שנה א׳.',
      },
    ],
  },
  {
    id: 'afeka',
    name: 'מכללת אפקה',
    exemption: '134+',
    advancedB: '120–133',
    advancedA: '100–119',
    admission: 'לפני תחילת הלימודים נדרש ציון 85 לפחות כדי להיכנס לקורס בסיסי.',
    after: 'פטור מלימודי אנגלית ניתן גם לאחר השלמת מתקדמים ב׳ באפקה.',
    details: 'בסיסי: 85–99 (6 ש״ס); מתקדמים א׳ וב׳: 4 ש״ס כל אחד.',
    bands: [
      {
        min: 134,
        max: 150,
        level: 'פטור',
        isExempt: true,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 120,
        max: 133,
        level: 'מתקדמים ב׳',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 100,
        max: 119,
        level: 'מתקדמים א׳',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 85,
        max: 99,
        level: 'בסיסי',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 50,
        max: 84,
        level: null,
        isExempt: false,
        postExemptionNote: '',
        admissionNote: 'לפני תחילת הלימודים נדרש ציון 85 לפחות כדי להיכנס לקורס בסיסי.',
      },
    ],
  },
  {
    id: 'openu',
    name: 'האוניברסיטה הפתוחה',
    exemption: '134–150',
    advancedB: '120–133',
    advancedA: '100–119',
    admission: 'בעמוד המקושר לא פורסם סף דחייה. יש לקבל סיווג באנגלית עד צבירת 18 נקודות זכות.',
    after: 'בסיווג פטור נדרשים שני קורסי תוכן באנגלית; במתקדמים ב׳ נדרש קורס תוכן אחד.',
    details: 'בסיסי: 85–99; רמות נמוכות יותר: 70–84, 60–69, 56–59 ו־50–55.',
    bands: [
      {
        min: 134,
        max: 150,
        level: 'פטור',
        isExempt: true,
        postExemptionNote: 'בסיווג פטור נדרשים שני קורסי תוכן באנגלית.',
        admissionNote: '',
      },
      {
        min: 120,
        max: 133,
        level: 'מתקדמים ב׳',
        isExempt: false,
        postExemptionNote: 'במתקדמים ב׳ נדרש קורס תוכן אחד באנגלית.',
        admissionNote: '',
      },
      {
        min: 100,
        max: 119,
        level: 'מתקדמים א׳',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 85,
        max: 99,
        level: 'בסיסי',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 70,
        max: 84,
        level: 'טווח 70–84',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 60,
        max: 69,
        level: 'טווח 60–69',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 56,
        max: 59,
        level: 'טווח 56–59',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 50,
        max: 55,
        level: 'טווח 50–55',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
    ],
  },
  {
    id: 'bgu',
    name: 'אוניברסיטת בן־גוריון',
    exemption: '134+',
    advancedB: '120–133',
    advancedA: '100–119',
    admission: 'נדרשת לפחות רמת בסיסי לפני תחילת הלימודים; לתוכניות מסוימות יש דרישות נוספות.',
    after: 'פטור מלימודי אנגלית ניתן גם לאחר השלמת קורס מתקדמים ב׳.',
    details: 'בסיסי: 85–99. קורסים שהושלמו יכולים לקבוע רמה, לפי כללי ההכרה של האוניברסיטה.',
    bands: [
      {
        min: 134,
        max: 150,
        level: 'פטור',
        isExempt: true,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 120,
        max: 133,
        level: 'מתקדמים ב׳',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 100,
        max: 119,
        level: 'מתקדמים א׳',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 85,
        max: 99,
        level: 'בסיסי',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 50,
        max: 84,
        level: null,
        isExempt: false,
        postExemptionNote: '',
        admissionNote:
          'נדרשת לפחות רמת בסיסי (85–99) לפני תחילת הלימודים; לתוכניות מסוימות יש דרישות נוספות.',
      },
    ],
  },
  {
    id: 'colman',
    name: 'מכללת ניהול – לימודים אקדמיים',
    exemption: '134+',
    advancedB: '120–133',
    advancedA: '100–119',
    admission: '',
    after: 'למתחילים מתשפ״ב ואילך נדרשים שני קורסי תוכן באנגלית גם לאחר הפטור.',
    details: 'בסיסי: 85–99; טרום בסיסי: 50–84.',
    bands: [
      {
        min: 134,
        max: 150,
        level: 'פטור',
        isExempt: true,
        postExemptionNote: 'למתחילים מתשפ״ב ואילך נדרשים שני קורסי תוכן באנגלית גם לאחר הפטור.',
        admissionNote: '',
      },
      {
        min: 120,
        max: 133,
        level: 'מתקדמים ב׳',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 100,
        max: 119,
        level: 'מתקדמים א׳',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 85,
        max: 99,
        level: 'בסיסי',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
      {
        min: 50,
        max: 84,
        level: 'טרום בסיסי',
        isExempt: false,
        postExemptionNote: '',
        admissionNote: '',
      },
    ],
  },
];

export function parseAmirnetScore(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const value = Number(trimmed);
  if (!Number.isSafeInteger(value) || value < AMIRNET_SCORE_MIN || value > AMIRNET_SCORE_MAX) {
    return null;
  }
  return value;
}

export function evaluateAmirnetScore(score: number): AmirnetPlacement[] {
  if (!Number.isInteger(score) || score < AMIRNET_SCORE_MIN || score > AMIRNET_SCORE_MAX) {
    return [];
  }
  return AMIRNET_INSTITUTIONS.map((institution) => {
    const band = institution.bands.find((entry) => score >= entry.min && score <= entry.max);
    if (!band) {
      throw new Error(`No Amirnet band for ${institution.id} at score ${score}`);
    }
    return {
      institutionId: institution.id,
      institutionName: institution.name,
      level: band.level,
      isExempt: band.isExempt,
      postExemptionNote: band.postExemptionNote,
      admissionNote: band.admissionNote,
    };
  });
}

export function amirnetSummary(score: number, placements: readonly AmirnetPlacement[]): string {
  if (score >= 134) {
    return `בציון ${score}: סיווג פטור בכל 9 המוסדות (ב־3 מוסדות עדיין נדרשים שני קורסי תוכן באנגלית).`;
  }
  if (score >= 120) {
    return `בציון ${score}: מתקדמים ב׳ בכל 9 המוסדות, ללא חסימת קבלה.`;
  }
  const noteCount = placements.filter((item) => item.admissionNote.length > 0).length;
  const institutionPhrase = noteCount === 1 ? 'במוסד אחד' : `ב־${noteCount} מוסדות`;
  return `בציון ${score}: שימו לב לתנאי הקבלה ${institutionPhrase}.`;
}
