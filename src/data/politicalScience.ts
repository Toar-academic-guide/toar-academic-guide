import repair from './admissions/catalogueContentRepair.json';
import type { CatalogueInstitution, CatalogueProgram } from '@/types/catalogue';

export const politicalScienceAnswer =
  'ב־MyWay תמצאו תנאי קבלה ללימודי מדע המדינה, ממשל ופוליטיקה בשבעה מוסדות. מסלול בלי פסיכומטרי דורש ממוצע בגרות של לפחות 102 בתל אביב ובחיפה, 100 בבן־גוריון, 100 באוניברסיטה העברית לפי חישוב הממוצע של האוניברסיטה, 85 באריאל ו־80 באשקלון ובמרכז האקדמי הרב־תחומי ירושלים. יש גם תנאים נוספים, כמו רמת אנגלית וראיון קבלה, ולכן בדקו מה נדרש לכם בכל שורה.';

// The published cards have additional routes beyond the two compared here.
function existingNotes(programId: string, institutionId: string) {
  const record = repair.requirements.find(
    (row) => row.programId === programId && row.institutionId === institutionId,
  );
  if (!record) throw new Error(`Missing political science requirements for ${institutionId}`);
  return record.notes;
}

function firstRoute(notes: string[], prefix: string) {
  const note = notes.find((text) => text.startsWith(prefix));
  if (!note) throw new Error(`Missing political science route: ${prefix}`);
  return note.slice(prefix.length).split('. ')[0].replace(/\.$/, '');
}

interface PoliticalScienceCard {
  institutionId: CatalogueInstitution['id'];
  programme: string;
  bagrut: string;
  combined: string;
  cycle?: string;
  notes?: string[];
}

// Catalogue records for this public hub only. Keep the published scales out of
// calculator thresholds and retain the full notes on the existing three cards.
export function politicalScienceCards(): PoliticalScienceCard[] {
  const tau = existingNotes('political_science', 'tau');
  const bgu = existingNotes('political_science', 'bgu');
  const haifa = existingNotes('haifa_politicalscience', 'haifa');
  const [haifaCombined, haifaBagrut] = haifa[0]
    .replaceAll('ומעלה', 'לפחות')
    .split('. חלופה ללא פסיכומטרי: ');
  return [
    {
      institutionId: 'tau',
      programme: 'מדע המדינה, ממשל ויחסים בינלאומיים',
      cycle: 'סמסטר א׳ תשפ״ז',
      bagrut: firstRoute(tau, 'ללא פסיכומטרי: '),
      combined: `ציון התאמה ${firstRoute(tau, 'באפיק ציון ההתאמה: ')}; או ${firstRoute(tau, 'אפיק נוסף: ')}`,
      notes: tau,
    },
    {
      institutionId: 'huji',
      programme: 'מדע המדינה (דו־חוגי)',
      bagrut:
        'ממוצע בגרות 100 לפחות, לפי חישוב הממוצע של האוניברסיטה העברית; אנגלית ברמת בסיסי (ציון 85)',
      combined:
        'פסיכומטרי 600 לפחות וזכאות לבגרות; או ציון משוקלל של פסיכומטרי ובגרות 17.500 לפחות',
    },
    {
      institutionId: 'bgu',
      programme: 'פוליטיקה וממשל (מסלול דו־מחלקתי, באר שבע)',
      bagrut: firstRoute(bgu, 'ללא פסיכומטרי: '),
      combined: firstRoute(bgu, 'במסלול הדו־מחלקתי בבאר שבע: '),
      notes: bgu,
    },
    {
      institutionId: 'haifa',
      programme: 'מדעי המדינה',
      bagrut: haifaBagrut.replace(/\.$/, ''),
      combined: haifaCombined,
      notes: haifa,
    },
    {
      institutionId: 'ariel',
      programme: 'מזרח תיכון ומדעי המדינה (דו־חוגי)',
      bagrut: 'ממוצע בגרות 85; בממוצע 80–85 זימון לראיון אישי; סיווג רמה באנגלית 85 לפחות',
      combined: 'ציון קבלה משולב 530',
      cycle: 'תשפ״ז',
    },
    {
      institutionId: 'ashkelon',
      programme: 'פוליטיקה וממשל',
      bagrut:
        'זכאות לבגרות בממוצע 80 לפחות; בממוצע 77–79.99 קבלה בתנאי שנה א׳; אנגלית ברמת בסיסי (ציון 85 לפחות)',
      combined: '',
    },
    {
      institutionId: 'hadassah',
      programme: 'ממשל, תקשורת ודיפלומטיה',
      bagrut:
        'ממוצע בגרות 80 לפחות וראיון קבלה (ראש החוג רשאי לדרוש גם מבחן תי״ל); מבחן אמי״ר או אמירם באנגלית',
      combined: 'ציון מתאם 470 לפחות, בלי ראיון קבלה',
    },
  ];
}

export function politicalSciencePage(program: CatalogueProgram, catalogue: CatalogueInstitution[]) {
  const cards = politicalScienceCards();
  const institutions = cards.map(({ institutionId }) => {
    const institution = catalogue.find((row) => row.id === institutionId);
    if (!institution) throw new Error(`Missing political science institution ${institutionId}`);
    return institution;
  });
  const institutionProgramPaths: Record<string, string> = Object.fromEntries(
    institutions.map(({ id }) => [
      id,
      id === 'haifa' ? '/programs/haifa_politicalscience' : `/institutions/${id}`,
    ]),
  );
  return {
    program: {
      ...program,
      linkedInstitutionIds: institutions.map(({ id }) => id),
      institutionDetails: cards.map((card, index) => ({
        institutionName: institutions[index].name,
        durationYears: null,
        estimatedStudentsPerYear: '',
        quantitativeMinRequirement: null,
        englishMinRequirement: null,
        officialCalculatorUrl: '',
        ...program.institutionDetails?.find(
          (detail) => detail.institutionName === institutions[index].name,
        ),
        specificAdmissionNotes: card.notes ?? [card.bagrut, card.combined].filter(Boolean),
      })),
    },
    institutions,
    institutionProgramPaths,
    isGeneral: true,
  };
}
