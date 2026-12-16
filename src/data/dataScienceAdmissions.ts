import { TAU_370_CUTOFFS } from './admissions/tau370CutoffVerification';
import { getHujiProgramConfig } from './admissions/hujiProgramVerification';
import { BGU_DATA_SCIENCE_RULE_CAPTURE as bgu } from './admissions/bguDataScienceVerification';
import { TECHNION_PROGRAM_VERIFICATION_METADATA } from './admissions/technionProgramVerification';

// Public programme cards and their shorter comparison cells share the same admission values.
// The TAU calculator's Digital Sciences contract is a different programme.
const [, semester, , admission, rejection] = TAU_370_CUTOFFS.find(
  ([id]) => id === 'tau_datascience',
)!;
const weighted = getHujiProgramConfig('huji_datascience').acceptance.toFixed(3);
const direct = 675;
const bagrut = '11.00 בסולם האוניברסיטה (10.65 לראויים לקידום)';
const technion =
  TECHNION_PROGRAM_VERIFICATION_METADATA.technion_datascience__technion.contract.calculation.cutoff!
    .acceptance;
const tauMath = '5 יחידות בציון 80';
const hujiMath = '4 יחידות בציון 60';
const technionMath = 70;
const bguMath = '4 יחידות בציון 90 או 5 יחידות בציון 80';

type Cells = { threshold?: string; without?: string; math?: string; structure?: string };
type Card = Cells & { name: string; notes: string[]; url: string };

export const dataScienceCards: Record<string, Card> = {
  tau_datascience: {
    name: 'מדעי הנתונים',
    url: 'https://go.tau.ac.il/he/exact/ba/datascience?v=requirements',
    threshold: `ציון התאמה למדעים מדויקים ${admission} (סף דחייה ${rejection}), סמסטר ${semester}׳ תשפ״ז`,
    math: tauMath,
    structure: 'חד-חוגי',
    notes: [
      `בסמסטר ${semester}׳ תשפ״ז: סף קבלה בציון התאמה למדעים מדויקים ${admission}; סף דחייה ${rejection}.`,
      `נדרשת עדיפות ראשונה, מתמטיקה ${tauMath} לפחות ומקצוע מדעי או טכנולוגי נוסף לפי תנאי התוכנית.`,
    ],
  },
  huji_datascience: {
    name: 'סטטיסטיקה ומדע הנתונים',
    url: 'https://info.huji.ac.il/bachelor/Statistics-And-Data-Science',
    threshold: `ציון משוקלל ${weighted}, או פסיכומטרי ${direct} לקבלה ישירה`,
    without: `ממוצע בגרות ${bagrut}`,
    math: hujiMath,
    structure: 'דו-חוגי',
    notes: [
      'תוכנית דו-חוגית (B.Sc.): לומדים אותה לצד חוג נוסף, למשל מתמטיקה, מדעי המחשב או כלכלה.',
      `קבלה לפי ציון משוקלל של בגרות ופסיכומטרי: סף ${weighted}. קבלה ישירה לפי פסיכומטרי ${direct} (640 לראויים לקידום), או לפי ממוצע בגרות ${bagrut}.`,
      `מתמטיקה: בגרות ${hujiMath.replace('בציון', 'לפחות בציון')} לפחות.`,
      'אנגלית: ציון 85 או רמת בסיסי.',
    ],
  },
  technion_datascience: {
    name: 'הנדסת נתונים ומידע',
    url: 'https://admissions.technion.ac.il/sechem-for-admission/',
    threshold: `סכם ${technion}, חורף תשפ״ז`,
    without: 'בגרות ובחינת סיווג במתמטיקה במקום פסיכומטרי',
    math: `5 יחידות בציון ${technionMath}, או בחינת סיווג בציון ${technionMath}`,
    structure: 'חד-חוגי',
    notes: [
      `סכם ${technion} להנדסת נתונים ומידע בחורף תשפ״ז, בשקלול בגרות ופסיכומטרי. הסף למחזור הבא טרם פורסם.`,
      `מתמטיקה: 5 יחידות בציון ${technionMath} לפחות; בעלי 4 יחידות או ציון נמוך יותר ב־5 יחידות נדרשים לבחינת סיווג בציון ${technionMath} לפחות.`,
      'נדרשת אנגלית 104 לפחות או חלופה מוכרת, ויע״ל 121 או פטור מוכר מעברית.',
      'בטבלת חורף תשפ״ז מופיע לצד הסכם גם אפיק בגרות ובחינת סיווג במתמטיקה, שבו ציון הסיווג נכנס לחישוב הסכם במקום הפסיכומטרי. לכל אפיק תנאים נפרדים.',
      'המסלול נפתח בסמסטר חורף בלבד.',
    ],
  },
  bgu_datascience: {
    name: 'מדעי המחשב – מגמת מדעי הנתונים',
    url: 'https://www.bgu.ac.il/welcome/ba/catalog/categories/computer-science/',
    threshold: `סכם כמותי ${bgu.psycho_sekem} ופסיכומטרי ${bgu.psycho_value}, סתו תשפ״ז`,
    math: bguMath,
    structure: 'חד-חוגי',
    notes: [
      `סכם כמותי ${bgu.psycho_sekem} ופסיכומטרי רב-תחומי ${bgu.psycho_value} לפחות, סתו תשפ״ז.`,
      `מתמטיקה: ${bguMath}, וציון 125 לפחות בחשיבה כמותית.`,
      'אנגלית: רמת בסיסי.',
    ],
  },
};

// These programmes publish routes as prose. Only summarize conditions present on the card.
export function comparisonCells(id: string, notes: string[]): Cells {
  if (dataScienceCards[id]) return dataScienceCards[id];
  const find = (prefix: string) => notes.find((line) => line.startsWith(prefix));
  switch (id) {
    case 'haifa_datascience': {
      const ofek = find('מסלול אופק לקראת תואר')?.match(/בגרות מלאה בממוצע משוקלל \d+ לפחות/)?.[0];
      return {
        threshold: find('סכם ')?.split(';')[0],
        without: ofek && `מסלול אופק: ${ofek} ותנאים נוספים`,
        math: find('מתמטיקה: ')?.slice('מתמטיקה: '.length),
        structure: find('משך הלימודים')?.match(/חד-חוגית/) ? 'חד-חוגי' : undefined,
      };
    }
    case 'afeka_datascience': {
      const standard = find('קבלה על סמך פסיכומטרי: ');
      const science = find('קבלה על סמך פסיכומטרי עם מקצוע מדעי מוגבר: ');
      const score = (line?: string) => line?.match(/פסיכומטרי (\d+) לפחות/)?.[1];
      const quant = standard?.match(/ציון \d+ לפחות בחלק הכמותי/)?.[0];
      return {
        threshold:
          score(standard) && score(science) && quant && science?.includes(quant)
            ? `פסיכומטרי ${score(standard)} או ${score(science)} עם מקצוע מדעי מוגבר, ו${quant}`
            : undefined,
        without:
          find('קבלה על סמך בגרות, למועמדים עם') && find('קבלה על סמך בגרות, למועמדים בלי')
            ? 'בגרות עם מקצוע מדעי מוגבר או בלעדיו'
            : undefined,
        math: standard?.includes('; מתמטיקה ')
          ? `במסלול הפסיכומטרי: ${standard.split('; מתמטיקה ')[1]}`
          : undefined,
      };
    }
    case 'sapir_datascience': {
      const regular = find('קבלה מן המניין: ');
      return {
        without:
          regular?.includes('תעודת בגרות מלאה') && regular.includes('ראיון קבלה')
            ? 'בגרות מלאה וראיון קבלה'
            : undefined,
        math: regular?.match(/ציון \d+ לפחות בבגרות במתמטיקה ב-\d+ יחידות/)?.[0],
      };
    }
    case 'colmgmt_datascience': {
      const route = find('קבלה אוטומטית, מסלול בגרות: ');
      const average = route?.match(/ממוצע בגרות משוקלל \d+ לפחות/)?.[0];
      return {
        without:
          average && route?.includes('מעבר מבדק פנימי') ? `${average} ומעבר מבדק פנימי` : undefined,
        math: route?.match(/מתמטיקה ([^,]+)/)?.[1],
      };
    }
    default:
      return {};
  }
}
