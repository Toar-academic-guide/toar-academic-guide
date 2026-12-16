import {
  institutionPilotCopy,
  institutionSekhem,
  type InstitutionFaq,
} from '@/data/institutionAdmissionsCopy';
import { publicDirectoryInstitutionId } from '@/data/institutionDirectory';
import { withBet } from './hebrew';
import { institutionProgramName } from './institutionProgramName';
import { prepRow } from './prepGuide';
import {
  linkedEngineeringName,
  loadPublicCatalogue,
  programRequirementSources,
  type PublicInstitutionPageData,
} from './publicCataloguePages';
import {
  canLinkToSekhemCalculator,
  loadSekhemCalculatorOfferings,
} from './sekhemCalculatorSupport';

export function institutionListings({
  institution,
  programs,
  categoryPages = [],
}: PublicInstitutionPageData) {
  // These two legacy links are the only local destinations for the pilot engineering listings.
  const linked = categoryPages.filter(linkedEngineeringName);
  return [...programs, ...linked].map((program) => ({
    program,
    name: linkedEngineeringName(program) ?? institutionProgramName(program, institution),
  }));
}

const placeholder = /באתר|יש לבדוק|בדקו את|בדקו באתר|יש לברר|אינ[םן] מפורט/;
function trimRoute(text: string) {
  return text
    .split(
      /אפיק נוסף:|או השלמת אפיק מעבר|הסף למחזור הבא טרם פורסם|בכפוף|קיימים גם|קיימות גם|יתר האפיקים|באתר|יש לבדוק|בדקו את|המכללה מפרטת|בחלק מהמסלולים ייתכנו|תנאים ייחודיים לחוג אינם|זה אינו סף שפורסם/,
    )[0]
    .replace(/[\s;,]+$/, '');
}

function routeLine(id: string, requirements: string[]) {
  // Some teaching and degree pages introduce the qualification before the actual conditions.
  const bullets = requirements.filter(
    (text) => !/^(המסלול משלב|המסלול מעניק|התואר משלב|התואר הוא|מסלול תלת־שנתי)/.test(text),
  );
  const first = bullets[0]?.replace(/^לפי עמוד המסלול: /, '');
  if (!first || (placeholder.test(first) && !/[0-9]/.test(first))) return '';
  if (id === 'technion_medicine' && first.includes('אינו מאפשר'))
    return trimRoute(bullets[1] ?? '');
  if (id === 'bgu_psychology') return first.split('. אפיק נוסף')[0];
  if (id === 'communication' && first.startsWith('נדרשת עמידה בדרישות האוניברסיטה'))
    return trimRoute(bullets.find((x) => x.startsWith('ללא פסיכומטרי:'))?.split(';')[0] ?? first);
  if (bullets.some((text) => /\d/.test(text))) return trimRoute(first);
  return bullets
    .filter((text) => !placeholder.test(text))
    .map(trimRoute)
    .filter(Boolean)
    .join(' · ');
}

// Only explicit alternatives count. A minimum Bagrut grade alongside a required
// psychometric score, a transfer route, or a language exemption is insufficient.
function bagrutRoute(id: string, requirements: string[]) {
  const route = requirements.find(
    (text) =>
      !text.includes('אפיק מעבר') &&
      (/(?:ללא|בלי) פסיכומטרי[^.]*בגרות|קבלה (?:על סמך|לפי) בגרות(?: עם מקצוע מדעי מוגבר)?:|מסלול בגרות:|במסלול בגרות נדרש|אפיק בגרות בממוצע|בגרות[^.]*פוטר/.test(
        text,
      ) ||
        /^(?:במסלול החד־חוגי: )?(?:ממוצע )?בגרות \d+ לפחות, או ציון קבלה משולב/.test(text) ||
        /^(?:קבלה ישירה: )?(?:ממוצע )?בגרות (?:מלאה בממוצע |משוקלל עם בונוסים )?\d+ (?:ומעלה|לפחות)[, ]+או /.test(
          text,
        ) ||
        /^בגרות \d+ (?:לפחות; או בגרות|ומתמטיקה)/.test(text) ||
        /או (?:ממוצע )?בגרות \d+(?: ומעלה| עם מתמטיקה|$)/.test(text) ||
        (id.startsWith('david_yellin_') && text.includes('בגרות או מכינה בממוצע')) ||
        (id === 'beit_berl_art_teaching' && text.startsWith('ממוצע בגרות'))),
  );
  if (!route) return '';
  const clause = route
    .split('חלופה ללא פסיכומטרי: ')
    .at(-1)!
    .replace(/^(?:לפי עמוד המסלול|ללא פסיכומטרי): /, '')
    .split(
      /\. (?:חלופות:|לחלופין|אפיק נוסף:)|; או תואר ראשון|,? או (?:ציון קבלה משולב|פסיכומטרי) /,
    )[0];
  return trimRoute(clause);
}

type Row = { id: string; name: string; line: string; bagrut: string; requirements: string[] };

function pilotCopy(id: string, rows: Row[]) {
  const copy = institutionPilotCopy[id];
  if (!copy) return;
  // Use the approved prose only while the corresponding programme facts still match.
  // Match each claim against its own programme, never a pool of scores from other degrees.
  const expected: Record<string, Record<string, string[]>> = {
    mta: {
      tlvyaffo_business: ['או בגרות 96'],
      tlvyaffo_cs: copy.faq[2]?.answer.split('. ').map((x) => x.replace(/\.$/, '')) ?? [],
      tlvyaffo_nursing: copy.faq[1]?.answer.split('. ').map((x) => x.replace(/\.$/, '')) ?? [],
      tlvyaffo_economics: [],
    },
    reichman: {
      reichman_cs: [
        '705 לפחות וגם פסיכומטרי 660 לפחות',
        'מסלול בגרות: ממוצע 104 לפחות, מתמטיקה 5 יחידות בציון 75 לפחות, ומקצוע מדעי מאושר נוסף בהיקף 5 יחידות בציון 85 לפחות',
      ],
      reichman_psychology: ['620 ומעלה', 'או ממוצע בגרות 100 ומעלה'],
      reichman_law: ['650 ומעלה ופסיכומטרי 610 ומעלה', 'או ממוצע בגרות 100 ומעלה'],
      reichman_business: ['630 לפחות', 'או ממוצע בגרות 100 ומעלה'],
      reichman_economics: ['600 לפחות', 'או ממוצע בגרות 100 ומעלה'],
      reichman_infosystems: [],
    },
    sce: { mon_12220708940_cs: copy.faq[0].answer.split('. '), sce_prep: [] },
    shenkar: {
      shenkar_industrial_design: ['תיק עבודות', 'מבחן כניסה', 'ראיון'],
      shenkar_fashion: ['תיק עבודות', 'מבחן כניסה', 'ראיון'],
      shenkar_graphic_design: ['תיק עבודות', 'מבחן כניסה', 'ראיון'],
      shenkar_animation: ['ניסיון ציור ידני', 'מבחן כניסה', 'ראיון'],
      shenkar_engineering: [],
    },
  };
  const facts = expected[id];
  if (rows.length !== Object.keys(facts).length) return;
  for (const row of rows) {
    const phrases = facts[row.id];
    if (!phrases || Boolean(phrases.length) !== Boolean(row.line)) return;
    if (!phrases.every((phrase) => row.requirements.some((text) => text.includes(phrase)))) return;
  }
  return copy;
}

const list = new Intl.ListFormat('he');
function admissionTopics(lines: string) {
  const topics = [
    'ממוצע בגרות',
    'פסיכומטרי',
    'ציון משולב',
    'ציון מתואם',
    'סכם',
    'ציון התאמה',
    'מתמטיקה',
    'אנגלית',
    'תיק עבודות',
    'מבחן כניסה',
    'ראיון',
    'ריאיון',
    'אודישן',
    'בגרות מלאה',
    'מבחן התאמה',
    'ניסיון קודם',
    'קבלה פתוחה',
  ];
  return list.format(topics.filter((t) => lines.includes(t)).slice(0, 3));
}

function atInstitution(name: string) {
  return /^[a-z]/i.test(name) ? 'ב-' + name : withBet(name);
}

function overview(name: string, rows: Row[], covered: Row[], topics: string) {
  if (!covered.length) return;
  const total = rows.length === 1 ? 'מסלול לימוד אחד' : rows.length + ' מסלולי לימוד';
  const count =
    covered.length === rows.length
      ? ''
      : covered.length === 1
        ? ' תנאי הקבלה מפורטים למסלול אחד.'
        : ` תנאי הקבלה מפורטים ל־${covered.length} מהם.`;
  const focus = topics
    ? `כדאי לשים לב במיוחד לנושאים הבאים בתנאי הקבלה: ${topics}.`
    : 'לפני ההרשמה כדאי להכיר את דרישות הקבלה של המסלול שמעניין אתכם.';
  const start = `${atInstitution(name)} תמצאו ב-MyWay ${total}.${count} ${focus}`;
  if (rows.length === 1)
    return `${start} פתחו את עמוד המסלול כדי לקרוא מה נדרש מכם לפני תחילת הלימודים. אם אתם עדיין מתלבטים לגבי תחום הלימודים, תוכלו להיעזר בשאלון ההתאמה כדי לבחון אפשרויות נוספות.`;
  return `${start} בחרו את המסלולים שמעניינים אתכם והשוו את הדרישות בכל אחד מהם לנתונים שלכם. בעמוד של כל מסלול תוכלו לקרוא על תנאי הקבלה ולראות איך להתכונן להרשמה.`;
}

function questions(name: string, rows: Row[], limit: number) {
  const faq: InstitutionFaq[] = [];
  const groups = new Map<string, string[]>();
  for (const { name, bagrut } of rows) {
    if (bagrut) groups.set(bagrut, [...(groups.get(bagrut) ?? []), name]);
  }
  if (groups.size) {
    const routes = Array.from(
      groups,
      ([route, names]) => list.format(names) + ' – ' + route.replace(/\.$/, ''),
    ).join('. ');
    faq.push({
      question: `אפשר להתקבל ל${name.replace(/^ה/, '')} בלי פסיכומטרי?`,
      answer: `כן. ${routes}. לעוד מסלולים, עברו לעמוד לימודים בלי פסיכומטרי.`,
    });
  }
  for (const row of rows.slice(0, Math.min(2, limit - faq.length))) {
    faq.push({
      question: `מה צריך כדי להתקבל ל${row.name} ${atInstitution(name)}?`,
      answer: row.line,
    });
  }
  return faq;
}

export async function institutionAdmissions(data: PublicInstitutionPageData) {
  const { institution } = data;
  const { id, name } = institution;
  const catalogue = await loadPublicCatalogue();
  const rows = institutionListings(data).map(({ program, name }) => {
    const provider = catalogue.institutions.find(
      (i) =>
        program.linkedInstitutionIds.includes(i.id) &&
        publicDirectoryInstitutionId(i.id) === publicDirectoryInstitutionId(id),
    );
    const isGeneral = catalogue.generalProgramIds.has(program.id);
    const source =
      provider &&
      programRequirementSources(
        { program, institutions: [provider], isGeneral, institutionProgramPaths: {} },
        catalogue,
      )[provider.id];
    const requirements =
      !source || prepRow(program.id) || (isGeneral && program.id === 'psychology')
        ? []
        : source.requirements;
    const line = routeLine(program.id, requirements);
    return {
      id: program.id,
      name,
      line,
      requirements,
      bagrut: line ? bagrutRoute(program.id, requirements) : '',
    };
  });
  const covered = rows.filter((row) => row.line);
  const numeric = covered.filter((row) => /\d/.test(row.line)).length;
  const topics = admissionTopics(covered.map((r) => r.line).join(' '));
  const pilot = pilotCopy(id, rows);
  const possible = data.programs.filter((p) => canLinkToSekhemCalculator(p, id));
  const offerings = possible.length ? await loadSekhemCalculatorOfferings() : [];
  const supported = possible.some((p) => canLinkToSekhemCalculator(p, id, offerings));
  const section = institutionSekhem[id];
  const sekhem =
    section && offerings.some((o) => o.institutionId === id && o.programId === section.program)
      ? section
      : undefined;
  const shortName = name.split(' – ')[0];
  const title =
    sekhem?.title ??
    (numeric >= 2
      ? `${shortName}: תנאי קבלה 2027 ${numeric === rows.length ? 'לכל התוכניות' : 'לפי תוכנית'}`
      : undefined);
  const intro = covered.length
    ? `${numeric ? 'תנאי' : 'שלבי'} הקבלה למסלולי הלימוד של ${name} במקום אחד${topics ? ': ' + topics : ''}`
    : `${rows.length === 1 ? 'מסלול ' + rows[0].name : 'מסלולי הלימוד'} של ${name} ב-MyWay`;
  const benefit = supported
    ? 'בדקו את סיכויי הקבלה שלכם בחינם לפי הציונים שלכם.'
    : 'גלו אילו לימודים מתאימים לכם בעזרת שאלון התאמה חינמי.';
  const description =
    id === 'kinneret' && rows.length === 1 && rows[0].name === 'הנדסת תוכנה'
      ? 'מסלול הנדסת התוכנה של המכללה האקדמית כנרת ב-MyWay, עם שאלון התאמה חינמי שיראה לכם אם התחום מתאים לכם.'
      : (pilot?.description ??
        (`${intro}. ${benefit}`.length <= 160
          ? `${intro}. ${benefit}`
          : `מסלולי הלימוד של ${name} ב-MyWay. ${benefit}`));
  const extra = sekhem?.faq ?? [];
  const davidYellin =
    id === 'david_yellin' &&
    rows.length === 5 &&
    rows.every((r) => r.line.includes('540') && r.requirements.join(' ').includes('ריאיון אישי')) &&
    rows.every((r) =>
      r.line.includes(
        ['david_yellin_early_childhood', 'david_yellin_primary_education'].includes(r.id)
          ? 'ממוצע 92'
          : 'ממוצע 95',
      ),
    );
  if (davidYellin)
    return {
      rows,
      title,
      description:
        'תנאי הקבלה לחמשת מסלולי החינוך במכללת דוד ילין: ממוצע בגרות, ציון משולב, ועדת קבלה וריאיון אישי. השוו בין המסלולים לפי הגיל שבו תרצו ללמד.',
      supported,
      sekhem,
      answer:
        'במכללת דוד ילין לחינוך תמצאו ב-MyWay חמישה מסלולי לימוד. בחינוך לגיל הרך ובחינוך לבית הספר היסודי אפשר להגיש מועמדות עם ממוצע בגרות או מכינה של 92 לפחות. בחינוך מיוחד ובחינוך לבית הספר העל־יסודי נדרש באפיק הזה ממוצע של 95 לפחות. בתהליך הקבלה משתתפים גם בריאיון אישי.',
      faq: questions(name, covered, 3),
    };

  return {
    rows,
    title,
    description,
    supported,
    sekhem,
    answer: pilot?.answer ?? overview(name, rows, covered, topics),
    faq: [...extra, ...(pilot?.faq ?? questions(name, covered, 3 - extra.length))],
  };
}
