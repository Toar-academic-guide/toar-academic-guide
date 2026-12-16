import { INSTITUTION_BY_ID, type InstitutionId } from '@/data/institutions';
import { ACADEMIC_PROGRAMS } from '@/data/degrees/academic';
import type { CatalogueProgram } from '@/types/catalogue';

// #531, including the 4 December addendum. Scores are display text in each
// institution's own scale. These routes do not define calculator eligibility.
interface EeRow {
  id: string;
  institutionId: InstitutionId;
  institution: string;
  degree: string;
  threshold: string;
  scale: string;
  bagrut: string;
  cycle: string;
  officialUrl?: string;
  card?: string[];
}

export const eeRows: EeRow[] = [
  {
    id: 'technion_ee',
    institutionId: 'technion',
    institution: 'הטכניון',
    degree: 'הנדסת חשמל',
    threshold: 'סכם 94, על בסיס מקום פנוי (תנאי הקבלה הראשוניים לחורף תשפ״ז: סכם 91.5)',
    scale: 'סכם הטכניון',
    bagrut: 'מתמטיקה 5 יח״ל בציון 70 לפחות או בחינת סיווג; 5 יח״ל פיזיקה',
    cycle: 'אביב תשפ״ז (מרץ 2027)',
    officialUrl:
      'https://admissions.technion.ac.il/sechem-for-admission/מסלולי-הלימוד-לפי-אפיקי-הקבלה/',
  },
  {
    id: 'tau_ee',
    institutionId: 'tau',
    institution: 'אוניברסיטת תל אביב',
    degree: 'הנדסת חשמל',
    threshold: 'סף קבלה 725; סף דחייה 695',
    scale: 'ציון התאמה הנדסה של אוניברסיטת תל אביב',
    bagrut:
      'מתמטיקה 5 יח״ל בציון 90 לפחות, או 4 יח״ל בציון 95 עם בחינת סיווג; פיזיקה 5 יח״ל בציון 90 (או חלופות שהתוכנית מפרסמת)',
    cycle: 'סמסטר ב׳ תשפ״ז',
    officialUrl: 'https://go.tau.ac.il/he/engineering/ba/electrical?v=requirements&s=17661',
  },
  {
    id: 'bgu_ee',
    institutionId: 'bgu',
    institution: 'אוניברסיטת בן-גוריון בנגב',
    degree: 'הנדסת חשמל ומחשבים (חד־מחלקתי)',
    threshold: 'סכם הנדסה 547, ובנוסף פסיכומטרי כללי רב־תחומי 600',
    scale: 'סכם הנדסה של בן־גוריון',
    bagrut: 'לא פורסם בתנאי הקבלה של התוכנית',
    cycle: 'סתו ואביב תשפ״ז',
    officialUrl:
      'https://www.bgu.ac.il/welcome/ba/catalog/categories/electrical-computer-engineering/',
  },
  {
    id: 'biu_ee',
    institutionId: 'biu',
    institution: 'אוניברסיטת בר-אילן',
    degree: 'הנדסת חשמל',
    threshold: '',
    scale: '—',
    bagrut: '—',
    cycle: '—',
  },
  {
    id: 'ariel_ee',
    institutionId: 'ariel',
    institution: 'אוניברסיטת אריאל',
    degree: 'הנדסת חשמל ואלקטרוניקה',
    threshold:
      'ציון קבלה משולב 640; בגרות בלבד: ממוצע 106; סכם הנדסי 680 (כמותי 130 לפחות); פסיכומטרי בלבד 680 וכמותי 130',
    scale: 'לכל מסלול הסולם שלו',
    bagrut: 'מתמטיקה 4 יח״ל בציון 88 או 5 יח״ל בציון 75; פיזיקה 5 יח״ל בציון 78; 8 יח״ל ריאליות',
    cycle: 'תשפ״ז',
    officialUrl: 'https://www.ariel.ac.il/wp/ee/תנאי-הקבלה-בהנדסת-חשמל-ואלקטרוניקה/',
  },
  {
    id: 'afeka_ee',
    institutionId: 'afeka',
    institution: 'מכללת אפקה',
    degree: 'הנדסת חשמל',
    threshold:
      'קבלה לפי בגרות (ללא ממוצע סף מפורסם); או פסיכומטרי 600 וכמותי 115; או ציון סכם מעל 180',
    scale: 'פסיכומטרי / סכם של אפקה',
    bagrut:
      'מסלול בגרות: מתמטיקה 4 יח״ל בציון 85 או 5 יח״ל בציון 75; פיזיקה 5 יח״ל בציון 60 או מכינה בפיזיקה בציון 70',
    cycle: 'תשפ״ח',
    officialUrl: 'https://www.afeka.ac.il/candidate/candidate-information-bsc/undergraduates/',
  },
  {
    id: 'huji_ee',
    institutionId: 'huji',
    institution: 'האוניברסיטה העברית',
    degree: 'הנדסת חשמל ומדעי המחשב',
    threshold:
      'קבלה ישירה: ממוצע בגרות 114 (ראויים לקידום 110.5) או פסיכומטרי 740 (ראויים לקידום 705); ציון משוקלל פסיכומטרי ובגרות: סף הקבלה לחוג 23.750',
    scale: 'ממוצע בגרות, ציון פסיכומטרי וציון משוקלל של האוניברסיטה העברית',
    bagrut: 'לא פורסם בתנאי הקבלה של התוכנית',
    cycle: '—',
    officialUrl: 'https://info.huji.ac.il/reception-channels/KabalaYeshira_Bagrut',
    card: [
      'קבלה ישירה: ממוצע בגרות 114 (ראויים לקידום 110.5) או פסיכומטרי 740 (ראויים לקידום 705).',
      'קבלה לפי ציון משוקלל פסיכומטרי ובגרות (50%/50%, הציון הפסיכומטרי הנלקח בחשבון הוא בדגש כמותי): סף הקבלה לחוג 23.750.',
      'אנגלית: ציון 85 או רמה ׳בסיסי׳.',
    ],
  },
  {
    id: 'hit_ee',
    institutionId: 'hit',
    institution: 'המכון הטכנולוגי חולון (HIT)',
    degree: 'הנדסת חשמל ואלקטרוניקה',
    threshold:
      'פסיכומטרי או פסיכוטכני 550 ומעלה; תנאי פטור: הנדסאי עם פרויקט גמר וממוצע חיצוני 80 ומעלה, ממוצע בגרות משוקלל 102 ומעלה, או גיל 30 ומעלה',
    scale: 'ציון פסיכומטרי או פסיכוטכני; ממוצע בגרות משוקלל',
    bagrut:
      'מתמטיקה 5 יח״ל בציון 70 ומעלה או 4 יח״ל בציון 80 ומעלה; פיזיקה 5 יח״ל בציון 70 ומעלה; מי שאינם עומדים בתנאים לומדים מכינה',
    cycle: '—',
    officialUrl: 'https://www.hit.ac.il/academic/electrical-and-electronics-engineering/bsc/',
    card: [
      'בגרות מלאה ופסיכומטרי או פסיכוטכני: ציון 550 ומעלה.',
      'תנאי פטור: הנדסאי עם פרויקט גמר וממוצע חיצוני 80 ומעלה, ממוצע בגרות משוקלל 102 ומעלה, או גיל 30 ומעלה.',
      'מתמטיקה: 5 יח״ל בציון 70 ומעלה או 4 יח״ל בציון 80 ומעלה; מי שלא עומד באחד משני התנאים לומד מכינה במתמטיקה בציון 80 ומעלה.',
      'פיזיקה: 5 יח״ל בציון 70 ומעלה; מי שלא עומד בתנאי לומד מכינה בפיזיקה בציון 70 ומעלה.',
      'מגיל 30 ומעלה נדרשת מכינת השלמה במתמטיקה, בפיזיקה וביסודות המחשב, בהתאם להחלטת ועדת הקבלה.',
    ],
  },
  {
    id: 'braude_ee',
    institutionId: 'braude',
    institution: 'המכללה האקדמית להנדסה אורט בראודה',
    degree: 'הנדסת חשמל ואלקטרוניקה',
    threshold:
      'מסלול פסיכומטרי ובגרות: פסיכומטרי 550 (רב תחומי או כמותי הגבוה מביניהם), 110 במרכיב הכמותי, 90 במרכיב אנגלית, ממוצע בגרות 70 (משוקלל, ללא בונוסים); מסלול בגרות בלבד: ממוצע בגרות 95 (מיטבי, כולל בונוסים)',
    scale:
      'מסלול פסיכומטרי ובגרות: ציון פסיכומטרי וממוצע בגרות משוקלל ללא בונוסים; מסלול בגרות בלבד: ממוצע בגרות מיטבי כולל בונוסים',
    bagrut:
      'פסיכומטרי ובגרות: מתמטיקה 4 יח״ל בציון 80 או 5 יח״ל בציון 70, לחלופין ציון 80 במכינת קדם הנדסה; פיזיקה 5 יח״ל בציון 60, לחלופין ציון 60 במכינת פיזיקה קדם הנדסה. בגרות בלבד: מתמטיקה 4 יח״ל בציון 85 או 5 יח״ל בציון 75, לחילופין ציון 85 במכינת קדם הנדסה; פיזיקה 5 יח״ל בציון 70, לחילופין ציון 70 במכינת קדם הנדסה',
    cycle: 'תשפ״ז',
    officialUrl: 'https://w3.braude.ac.il/shnaton-26-27/applicant/',
    card: [
      'תשפ״ז — מסלול פסיכומטרי ובגרות: פסיכומטרי 550 (רב תחומי או כמותי הגבוה מביניהם), 110 במרכיב הכמותי, 90 במרכיב אנגלית בפסיכומטרי או באמירנט.',
      'ציוני סף בבגרות (ממוצע משוקלל, ללא בונוסים): ממוצע בגרות 70; מתמטיקה 4 יח״ל בציון 80 או 5 יח״ל בציון 70, לחלופין ציון 80 במכינת קדם הנדסה של המכללה; פיזיקה 5 יח״ל בציון 60 או ציון 60 במכינת פיזיקה קדם הנדסה של המכללה; אנגלית 4 יח״ל בציון 70 או 5 יח״ל בציון 60; מקצוע מוגבר נוסף על מתמטיקה ואנגלית בציון 60.',
      'מסלול בגרות בלבד, בלי פסיכומטרי: ממוצע בגרות 95 (מיטבי, כולל בונוסים); מתמטיקה 4 יח״ל בציון 85 או 5 יח״ל בציון 75, לחילופין ציון 85 במכינת קדם הנדסה של המכללה; פיזיקה 5 יח״ל בציון 70, לחילופין ציון 70 במכינת קדם הנדסה של המכללה; אנגלית 4 יח״ל בציון 80 או 5 יח״ל בציון 75; מקצוע מוגבר נוסף על מתמטיקה, פיזיקה ואנגלית בציון 75; מבחן סיווג באנגלית (אמירנט) בציון 90.',
    ],
  },
  {
    id: 'sce_ee',
    institutionId: 'sce',
    institution: 'המכללה האקדמית להנדסה סמי שמעון',
    degree: 'הנדסת חשמל ואלקטרוניקה',
    threshold: 'פסיכומטרי / פסיכוטכני בציון 580 לפחות; ועדת קבלה',
    scale: 'ציון פסיכומטרי / פסיכוטכני',
    bagrut: 'מתמטיקה 5 יח״ל בציון מעל 80; פיזיקה 5 יח״ל בציון מעל 75',
    cycle: '—',
    officialUrl:
      'https://www.sce.ac.il/academic-units1/beersheva/engineering/electrical-engineering/',
    card: [
      'בגרות מלאה.',
      'פסיכומטרי / פסיכוטכני בציון 580 לפחות (מבחן רמה בעברית לנבחני פסיכומטרי בשפה זרה). ועדת קבלה.',
      'מתמטיקה: 5 יח״ל בציון מעל 80.',
      'פיזיקה: 5 יח״ל בציון מעל 75.',
      'מי שלא עומד בתנאים מופנה למכינה ייעודית להנדסה במכללה.',
    ],
  },
  {
    id: 'jct_ee',
    institutionId: 'lev',
    institution: 'המרכז האקדמי לב',
    degree: 'הנדסת חשמל ואלקטרוניקה',
    threshold:
      'ציון התאמה מינימלי 79 לקבלה על תנאי ו־80 לקבלה תקינה; פסיכומטרי או תיל 600 ומעלה; קבלה ישירה: פסיכומטרי בלבד 720 ומעלה או ממוצע בגרות 106 ומעלה; ראיון אישי',
    scale:
      'ציון התאמה של המרכז האקדמי לב (משקלל פסיכומטרי או תיל עם ממוצע בגרות); בקבלה ישירה ציון פסיכומטרי או ממוצע בגרות',
    bagrut: 'מתמטיקה 5 יח״ל בציון 70 ומעלה או 4 יח״ל בציון 80 ומעלה; פיזיקה 5 יח״ל (מומלץ)',
    cycle: '—',
    officialUrl: 'https://www.jct.ac.il/מועמדים/תנאי-קבלה',
    card: [
      'ציון התאמה (משקלל ציון פסיכומטרי או תיל עם ממוצע בגרות): מינימלי 79 לקבלה על תנאי ו־80 לקבלה תקינה.',
      'פסיכומטרי או מבחן תיל: 600 ומעלה.',
      'מתמטיקה: 5 יח״ל בציון 70 ומעלה או 4 יח״ל בציון 80 ומעלה.',
      'אנגלית: 5 יח״ל בציון 65 ומעלה או 4 יח״ל בציון 70 ומעלה.',
      'תנ״ך: 3 יח״ל בציון 70 ומעלה.',
      'פיזיקה: 5 יח״ל (מומלץ).',
      'סיווג רמה באנגלית וראיון אישי.',
      'קבלה ישירה: פסיכומטרי בלבד 720 ומעלה או זכאות לבגרות בממוצע 106 ומעלה.',
    ],
  },
];

// Public programme pages only. Keep these outside seed data and calculator offers.
const subject = ACADEMIC_PROGRAMS.find((program) => program.id === 'ee')!;
export const eePublicPrograms: CatalogueProgram[] = eeRows.flatMap(
  ({ id, institutionId, degree, card }) =>
    card
      ? [
          {
            id,
            institutionId,
            institution: INSTITUTION_BY_ID[institutionId].name,
            linkedInstitutionIds: [institutionId],
            name: degree,
            type: subject.type,
            category: subject.category,
            profileScore: subject.profileScore,
            admissionType: 'requirements',
            admissionRequirements: card,
          },
        ]
      : [],
);

export function eeRequirements(programId: string, existing: string[]) {
  switch (programId) {
    case 'bgu_ee':
      return ['סכם הנדסה 547, ובנוסף פסיכומטרי 600 (סתו ואביב תשפ"ז)'];
    case 'ariel_ee':
      return [
        'ציון קבלה משולב 640; בגרות בלבד: ממוצע 106; מתמטיקה 4 יח"ל בציון 88 או 5 יח"ל בציון 75; פיזיקה 5 יח"ל בציון 78 (תשפ"ז)',
      ];
    case 'afeka_ee':
      return [...existing, 'מסלול נוסף בתשפ״ח: ציון סכם מעל 180.'];
    default:
      return existing;
  }
}

export const eeTitle = 'לימודי הנדסת חשמל: תנאי קבלה וספי קבלה לפי מוסד';
export const eeDescription = `הנדסת חשמל ב-${eeRows.length} מוסדות לימוד: סף הקבלה של כל מוסד בסולם שלו, דרישות מתמטיקה ופיזיקה ובדיקת סיכויי קבלה בחינם ב-MyWay.`;
export const eeAnswer = `ב־MyWay תמצאו תנאי קבלה להנדסת חשמל ב־${eeRows.length} מוסדות, כולל האוניברסיטה העברית, HIT, בראודה, סמי שמעון ומרכז לב. כל מוסד מפרסם סף בסולם משלו: בטכניון סכם 94 לאביב תשפ״ז, על בסיס מקום פנוי; בתל אביב ציון התאמה 725 לסמסטר ב׳ תשפ״ז; ובבן־גוריון סכם הנדסה 547 ובנוסף פסיכומטרי 600. לכן משווים כל ציון רק לסף של אותו מוסד.`;
