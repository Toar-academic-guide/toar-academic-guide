import { DANON_BEGINNER_REQUIREMENT } from '@/data/admissions/danon';
import {
  CLB_LAW_FAQ_ANSWER,
  CLB_LAW_FAQ_QUESTION,
  CLB_LAW_INSTITUTION_CARD_LINE,
  CLB_LAW_INSTITUTION_ID,
  CLB_LAW_PROGRAM_ID,
} from '@/data/admissions/clbLawRoutes';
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
  dataScienceProgramTitle,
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
  // Keep the legacy software link only where there is no dedicated programme.
  const linked = categoryPages.filter(linkedEngineeringName);
  return [...programs, ...linked].map((program) => ({
    program,
    name:
      linkedEngineeringName(program) ??
      institutionProgramName(dataScienceProgramTitle(program), institution),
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
    (text) =>
      !/^(המסלול משלב|המסלול מעניק|התואר משלב|התואר הוא|מסלול תלת־שנתי|בשלוש שנים מקבלים|כדאי לברר עם המכללה|סף בגרות או פסיכומטרי: לא פורסם)/.test(
        text,
      ),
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
  if (id === 'david_yellin_non_formal_education') return false;
  return requirements.some(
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
        (id.startsWith('david_yellin_') &&
          /בגרות או מכינה בממוצע|ממוצע \d+ לפחות בבגרות או במכינה/.test(text)) ||
        (id === 'beit_berl_art_teaching' && text.startsWith('ממוצע בגרות'))),
  );
}

type Row = { id: string; name: string; line: string; bagrut: boolean; requirements: string[] };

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
function admissionTopics(covered: Row[]) {
  if (covered.length && covered.every((row) => row.line === DANON_BEGINNER_REQUIREMENT))
    return 'ללא ניסיון קודם';
  const normalized = covered
    .map((row) => row.line)
    .join(' ')
    .replaceAll('ראיון', 'ריאיון');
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
    'ריאיון',
    'אודישן',
    'בגרות מלאה',
    'מבחן התאמה',
    'ניסיון קודם',
    'קבלה פתוחה',
    'קבלה ישירה',
    'בגרות בלבד',
  ];
  return list.format(topics.filter((t) => normalized.includes(t)).slice(0, 3));
}

function atInstitution(name: string) {
  return /^[a-z]/i.test(name) ? 'ב-' + name : withBet(name);
}

function exampleName(row: Row) {
  return row.name.split(' - ')[0].replace(/ \(B\.[A-Za-z.]+\)$/, '');
}

function overview(name: string, rows: Row[], covered: Row[], topics: string) {
  if (!covered.length) return;
  const total =
    rows.length === 1 ? `מסלול לימוד אחד: ${exampleName(rows[0])}` : rows.length + ' מסלולי לימוד';
  const count =
    covered.length === rows.length
      ? ''
      : covered.length === 1
        ? ' תנאי הקבלה מפורטים למסלול אחד.'
        : ` תנאי הקבלה מפורטים ל־${covered.length} מהם.`;
  const start = `${atInstitution(name)} תמצאו ב-MyWay ${total}.${count}`;
  if (topics === 'ללא ניסיון קודם') {
    const courses = list.format(covered.map((row) => row.name));
    return `${start} גם אם זו הפעם הראשונה שלכם במטבח מקצועי, תוכלו להתחיל בלי ניסיון קודם. המסלולים שמתאימים למתחילים הם ${courses}. כדי לבחור ביניהם, חשבו מה תרצו ללמוד להכין ובאיזה סוג מטבח תרצו לעבוד בהמשך.`;
  }
  if (covered.length === 1 && covered[0].line.startsWith('קבלה פתוחה')) {
    return `${start} הקבלה למסלול פתוחה. לפני שאתם בוחרים קורסים לסמסטר הראשון, חשבו כמה שעות בשבוע תוכלו להקדיש ללימודים. בדקו מה לומדים בכל קורס, איזה ידע קודם יעזור לכם ואיך לשלב בין הקורסים שבחרתם.`;
  }
  const tip = admissionTip(covered, rows.length === 1);
  if (rows.length === 1) {
    const conditions = covered[0].line
      .split(' · ')
      .map((part) => (part.endsWith('.') ? part : part + '.'));
    const summary = [start, ...conditions].join(' ');
    const words = summary.split(/\s+/).length;
    if (words >= 40 && words <= 60) return summary;
    if (words < 40 && words + tip.split(/\s+/).length <= 60) return `${summary} ${tip}`;
    if (conditions.length > 1) return [start, conditions[0], tip].join(' ');
  }
  const checks = topics ? `בין תנאי הקבלה שכדאי להשוות: ${topics}.` : '';
  return [start, checks, tip].filter(Boolean).join(' ');
}

function admissionTip(covered: Row[], single: boolean) {
  const course = (row: Row) => (single ? 'במסלול הזה' : 'במסלול ' + exampleName(row));
  const portfolio = covered.find((row) => row.line.includes('תיק עבודות'));
  if (portfolio)
    return `${course(portfolio)} תיק העבודות הוא חלק מתהליך המיון. כשאתם בוחרים עבודות לתיק, חשבו מה כל עבודה מספרת על הרעיון שלכם ועל הדרך שבה פיתחתם אותו.`;
  const audition = covered.find((row) => /אודישן|מונולוג/.test(row.line));
  if (audition)
    return `למיון ${course(audition)} בדקו אילו קטעים להכין מראש ומה האורך של כל קטע. אם יש כמה שלבי מיון, שימו לב מה צריך להכין כבר למפגש הראשון.`;
  const math = covered.find(
    (row) => row.line.includes('מתמטיקה') && /יחידות|יח["״]ל/.test(row.line),
  );
  if (math)
    return `${course(math)} בדקו כמה יחידות לימוד נדרשות במתמטיקה. אם מופיע גם ציון מינימום, השוו את הציון בתעודה שלכם לסף שמתאים למספר היחידות שלמדתם, גם אם ממוצע הבגרות שלכם גבוה.`;
  if (covered.some((row) => row.line.includes('פסיכומטרי') && /כמותי|אנגלית/.test(row.line)))
    return 'הכינו את דוח הציונים שלכם. לצד הציון הכללי בפסיכומטרי, חפשו דרישות לציון בתחום מסוים. השוו כל ציון לסף שלו, גם אם הציון הכללי שלכם גבוה מסף הקבלה.';
  const interview = covered.find((row) => /רי?איון/.test(row.line));
  if (interview)
    return `אם הוזמנתם לפגישת קבלה ${course(interview)}, חשבו למה בחרתם בתחום ומה תרצו ללמוד בו. כדאי להכין דוגמה מהלימודים, מהעבודה או מפרויקט אישי שתוכלו לספר עליה במפגש עם צוות הקבלה.`;
  if (covered[0].line.startsWith('קבלה ישירה: ממוצע') && covered[0].line.includes('בתעודת הנדסאי'))
    return 'חשבו לפי איזו תעודה כדאי לכם להגיש מועמדות. אם יש לכם גם תעודת בגרות וגם תעודת הנדסאי, השוו את הממוצע בכל אחת מהן לסף הקבלה למסלול שבחרתם.';
  if (covered[0].line.includes('בתנאי שנה א׳'))
    return 'השוו את הממוצע שלכם לסף הקבלה הרגילה ולטווח הציונים שמאפשר קבלה על תנאי. אם אתם בטווח הזה, שימו לב למגבלת המקומות ולתנאים שתצטרכו לעמוד בהם בשנה הראשונה.';
  return 'כשיש כמה אפיקי קבלה לאותו מסלול, השוו את הציונים שלכם לכל אפיק בנפרד. אם חסרות לכם נקודות באפיק אחד, בדקו אם אתם עומדים בכל הדרישות של אפיק אחר.';
}

function questions(name: string, rows: Row[], limit: number, institutionId?: string) {
  const faq: InstitutionFaq[] = [];
  const routes = rows.filter((row) => row.bagrut).map((row) => row.name);
  if (routes.length) {
    faq.push({
      question: `אפשר להתקבל ל${name.replace(/^ה/, '')} בלי פסיכומטרי?`,
      answer: `כן. אפשר להגיש מועמדות למסלולים הבאים: ${list.format(routes)}. לעוד מסלולים, עברו לעמוד לימודים בלי פסיכומטרי.`,
    });
  }
  const orderedRows =
    institutionId === CLB_LAW_INSTITUTION_ID
      ? [...rows].sort((a, b) => {
          const rank = (row: Row) =>
            row.id === CLB_LAW_PROGRAM_ID
              ? 0
              : row.id === 'mon_12341126565_business' || row.id === 'ramat_gan_business'
                ? 1
                : 2;
          return rank(a) - rank(b);
        })
      : rows;
  for (const row of orderedRows.slice(0, Math.min(2, limit - faq.length))) {
    if (institutionId === CLB_LAW_INSTITUTION_ID && row.id === CLB_LAW_PROGRAM_ID) {
      faq.push({ question: CLB_LAW_FAQ_QUESTION, answer: CLB_LAW_FAQ_ANSWER });
      continue;
    }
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
    const isClbLaw = id === CLB_LAW_INSTITUTION_ID && program.id === CLB_LAW_PROGRAM_ID;
    const line = isClbLaw ? CLB_LAW_INSTITUTION_CARD_LINE : routeLine(program.id, requirements);
    return {
      id: program.id,
      name,
      line,
      requirements,
      bagrut: isClbLaw || (!!line && bagrutRoute(program.id, requirements)),
    };
  });
  const covered = rows.filter((row) => row.line);
  const numeric = covered.filter((row) => /\d/.test(row.line)).length;
  const topics = admissionTopics(covered);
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
    rows.every((r) => r.requirements.join(' ').includes('ריאיון אישי')) &&
    rows.every(
      (r) =>
        r.id === 'david_yellin_non_formal_education' ||
        (r.line.includes('540') &&
          r.line.includes(
            ['david_yellin_early_childhood', 'david_yellin_primary_education'].includes(r.id)
              ? 'ממוצע 92'
              : 'ממוצע 95',
          )),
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
    answer: pilot?.answer ?? overview(id === 'shenkar' ? shortName : name, rows, covered, topics),
    faq: [
      ...extra,
      ...(pilot?.faq ??
        questions(id === 'shenkar' ? shortName : name, covered, 3 - extra.length, id)),
    ],
  };
}
