import { institutionAdmissions } from '@/lib/institutionAdmissions';
import { PREP_CHILD_DESCRIPTIONS } from '@/lib/prepGuide';
import fineArtsGuide from '@/data/fineArtsGuide.json';
import { informationSystemsMeta } from '@/data/informationSystemsGuide';
import { civilMeta } from '@/data/civilGuide';
import type { Metadata } from 'next';
import { cache } from 'react';
import {
  loadPublicCatalogue,
  dataScienceProgramTitle,
  getPublicInstitutionPageData,
  getPublicProgramPageData,
  type PublicProgramPageData,
} from '@/lib/publicCataloguePages';
import { buildSubjectHubs, getPublicSubjectHub } from '@/lib/publicCatalogueLinks';
import { educationHubs } from '@/data/educationHubs';
import { isIndexableInstitution, isIndexableProgram } from './indexability';
import { socialHumanitiesDescription } from './socialHumanities';
import { SITE_NAME } from '@/lib/site';
import { industrialPrograms, industrialRows } from '@/data/industrialEngineering';
import { withBet } from '@/lib/hebrew';
import { canonicalProgramId, canonicalProgramPath } from './programAliases';
import { shareCards, siteShareImage, socialImage } from './shareCards';
import { institutionProgramName } from '@/lib/institutionProgramName';
import { accountingDescription } from '@/lib/accountingComparison';
import {
  canLinkToSekhemCalculator,
  loadSekhemCalculatorOfferings,
} from '@/lib/sekhemCalculatorSupport';
import { ISSUE_370_UNREVIEWED_CALCULATOR_PAIRS } from '@/data/admissions/issue370Corrections';

const TITLE_BUDGET = 62 - ` | ${SITE_NAME}`.length;
const SEARCH_PHRASES = 'תנאי קבלה וסיכויי קבלה';

function cleanName(name: string): string {
  return name
    .replace(/סכם|מתואם|מצרף|composite(?:[- ]score)?/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function wholeWords(text: string, budget: number): string {
  const words = cleanName(text).split(' ');
  while (words.join(' ').length > budget) words.pop();
  return words.join(' ').replace(/[\s:–—,-]+$/, '');
}

function titleCandidates(name: string, provider?: string, category?: string): string[] {
  const shortName = cleanName(name);
  const identity = provider ? `${shortName} – ${cleanName(provider)}` : shortName;
  const names = [...new Set([identity, shortName])];
  const phrases = [SEARCH_PHRASES, 'תנאי קבלה', 'סיכויי קבלה', ''];
  const candidates = phrases.map((phrase) => (phrase ? `${identity}: ${phrase}` : identity));
  // Exhaust provider/category identities before dropping the provider for keywords.
  if (category) {
    candidates.push(
      ...phrases.map(
        (phrase) =>
          `${identity}: מסלול ${withBet(cleanName(category))}${phrase ? `, ${phrase}` : ''}`,
      ),
    );
  }
  if (provider) {
    candidates.push(...phrases.map((phrase) => (phrase ? `${shortName}: ${phrase}` : shortName)));
  }
  candidates.push(
    ...phrases.flatMap((phrase) => {
      const suffix = phrase ? `: ${phrase}` : '';
      return names.map((label) => `${wholeWords(label, TITLE_BUDGET - suffix.length)}${suffix}`);
    }),
  );
  return [...new Set(candidates.filter((title) => title && title.length <= TITLE_BUDGET))];
}

function programIdentity({
  program,
  institutions,
  isGeneral,
}: Pick<PublicProgramPageData, 'program' | 'institutions' | 'isGeneral'>) {
  const singleProvider = !isGeneral && institutions.length === 1;
  return {
    name: singleProvider
      ? institutionProgramName(dataScienceProgramTitle(program), institutions[0])
      : `לימודי ${program.name}`,
    provider: singleProvider ? institutions[0].name : undefined,
    category: program.category,
  };
}

let lastTitles: { identity: string; titles: Map<string, string> } | undefined;

const buildUniqueTitles = cache(async () => {
  const catalogue = await loadPublicCatalogue();
  // Bound the process cache to one public catalogue; live title inputs invalidate it.
  const identity = JSON.stringify([
    catalogue.programs.map((program) => [
      program.id,
      program.name,
      program.institution,
      program.institutionId,
      program.category,
      program.type,
      program.isListed,
      program.linkedInstitutionIds,
    ]),
    catalogue.institutions.map((institution) => [institution.id, institution.name]),
    [...catalogue.generalProgramIds],
  ]);
  if (lastTitles?.identity === identity) return lastTitles.titles;
  const entries: { key: string; candidates: string[]; provider?: string }[] = catalogue.programs
    .filter(
      (program) =>
        canonicalProgramId(program.id) === program.id &&
        !program.id.startsWith('mon_') &&
        program.isListed !== false,
    )
    .map((program) => {
      const identity = programIdentity({
        program,
        isGeneral: catalogue.generalProgramIds.has(program.id),
        institutions: catalogue.institutions.filter((institution) =>
          program.linkedInstitutionIds.includes(institution.id),
        ),
      });
      return {
        key: `program:${program.id}`,
        candidates: titleCandidates(identity.name, identity.provider, identity.category),
        provider: identity.provider,
      };
    });
  entries.push(
    ...catalogue.institutions.map((institution) => ({
      key: `institution:${institution.id}`,
      candidates: titleCandidates(institution.name),
    })),
  );
  entries.push(
    ...buildSubjectHubs(catalogue)
      .publishedHubs.filter((hub) => !catalogue.programs.some((program) => program.id === hub.id))
      .map((hub) => ({
        key: `program:${hub.id}`,
        candidates: titleCandidates(`לימודי ${hub.name}`, undefined, hub.category),
      })),
  );

  const counts = new Map<string, number>();
  for (const { candidates } of entries)
    for (const title of candidates) counts.set(title, (counts.get(title) ?? 0) + 1);
  const titles = new Map<string, string>();
  const used = new Set<string>();
  for (const { key, candidates, provider } of entries) {
    const providerCandidates = provider
      ? candidates.filter((candidate) => candidate.includes(cleanName(provider)))
      : [];
    const title = [providerCandidates, candidates]
      .map(
        (group) =>
          group.find((candidate) => counts.get(candidate) === 1 && !used.has(candidate)) ??
          group.find((candidate) => !used.has(candidate)),
      )
      .find(Boolean);
    if (!title) throw new Error(`No distinct SEO title for ${key}`);
    titles.set(key, title);
    used.add(title);
  }
  lastTitles = { identity, titles };
  return titles;
});

function titleForCalculatorSupport(title: string, hasCalculator: boolean): string {
  return hasCalculator
    ? title
    : title.replace('תנאי קבלה וסיכויי קבלה', 'תנאי קבלה').replace('סיכויי קבלה', 'תנאי קבלה');
}

function descriptionFor(offering: string, hasCalculator = true): string {
  const name = cleanName(offering);
  const endings = hasCalculator
    ? [
        ': תנאי קבלה ובדיקת סיכויי קבלה בחינם ב-MyWay. התנאים המחייבים באתר המוסד.',
        ': תנאי קבלה ובדיקת סיכויי קבלה בחינם ב-MyWay.',
        ': תנאי קבלה וסיכויי קבלה.',
      ]
    : [
        ': תנאי קבלה ופרטים על הלימודים ב-MyWay. התנאים המחייבים באתר המוסד.',
        ': תנאי קבלה ופרטים על הלימודים ב-MyWay.',
        ': תנאי קבלה ופרטים על הלימודים.',
      ];
  return (
    endings.map((ending) => `${name}${ending}`).find((description) => description.length <= 160) ??
    `${wholeWords(name, 160 - endings[2].length)}${endings[2]}`
  );
}

function pageMetadata(
  title: string,
  description: string,
  path: string,
  indexable: boolean,
  image = siteShareImage,
): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      type: 'website',
      locale: 'he_IL',
      siteName: SITE_NAME,
      images: [image],
    },
    twitter: { card: 'summary_large_image', images: [image] },
    ...(!indexable ? { robots: { index: false, follow: true } } : {}),
  };
}

export async function buildInstitutionMetadata(id: string): Promise<Metadata> {
  const data = await getPublicInstitutionPageData(id);
  if (!data) return {};
  const { institution } = data;
  const admissions = await institutionAdmissions(data);
  const title =
    (await buildUniqueTitles()).get(`institution:${id}`) ?? titleCandidates(institution.name)[0];
  return pageMetadata(
    admissions.title &&
      institution.name.startsWith(admissions.title.split(':')[0]) &&
      admissions.title.length <= TITLE_BUDGET
      ? admissions.title
      : titleForCalculatorSupport(title, admissions.supported),
    admissions.description,
    `/institutions/${encodeURIComponent(id)}`,
    await isIndexableInstitution(id),
    socialImage(shareCards.institutions),
  );
}

export async function buildProgramMetadata(id: string): Promise<Metadata> {
  const data = await getPublicProgramPageData(id);
  if (id === 'fine_arts' && (data || (await getPublicSubjectHub(id)))) {
    return pageMetadata(
      fineArtsGuide.title,
      fineArtsGuide.description,
      '/programs/fine_arts',
      true,
    );
  }
  if (!data) {
    const subject = await getPublicSubjectHub(id);
    if (!subject) return {};
    const education = educationHubs.get(id);
    if (education) {
      const metadata = pageMetadata(
        education.title,
        education.description,
        `/programs/${id}`,
        subject.hub.programLinks > 0,
      );
      return {
        ...metadata,
        twitter: {
          ...metadata.twitter,
          title: education.title,
          description: education.description,
        },
      };
    }
    if (id === 'social_humanities') {
      return pageMetadata(
        'תואר רב תחומי (B.A.) — תנאי קבלה ומוסדות',
        socialHumanitiesDescription(subject),
        '/programs/social_humanities',
        subject.hub.programLinks > 0,
      );
    }
    if (id === 'engineering') {
      return pageMetadata(
        'לימודי הנדסה: תנאי קבלה לפי תחום ומוסד 2027',
        'בוחרים תואר בהנדסה? השוו תנאי קבלה בהנדסת חשמל, תעשייה וניהול, אזרחית, ביורפואית, תוכנה וכימית, ובדקו את הסיכויים שלכם במחשבון MyWay.',
        '/programs/engineering',
        true,
      );
    }
    if (id === 'information_systems') {
      return pageMetadata(
        informationSystemsMeta.information_systems.title,
        informationSystemsMeta.information_systems.description,
        '/programs/information_systems',
        subject.hub.programLinks > 0,
      );
    }
    if (id === 'civil') {
      const base = pageMetadata(
        civilMeta.civil.title,
        civilMeta.civil.description,
        '/programs/civil',
        subject.hub.programLinks > 0,
      );
      return {
        ...base,
        twitter: {
          ...base.twitter,
          title: civilMeta.civil.title,
          description: civilMeta.civil.description,
        },
      };
    }
    const title =
      (await buildUniqueTitles()).get(`program:${id}`) ??
      titleCandidates(`לימודי ${subject.hub.name}`)[0];
    const scope =
      subject.hub.programLinks === 1
        ? 'במסלול לימוד אחד'
        : `ב-${subject.hub.programLinks} מסלולי לימוד`;
    return pageMetadata(
      titleForCalculatorSupport(title, false),
      id === 'industrial'
        ? `הנדסת תעשייה וניהול ב-${industrialRows(subject.hub.programs).length} מוסדות לימוד: סכם וסף קבלה, דרישות מתמטיקה ובדיקת סיכויי קבלה בחינם ב-MyWay.`
        : descriptionFor(`לימודי ${subject.hub.name} ${scope}`, false),
      `/programs/${encodeURIComponent(subject.hub.id)}`,
      subject.hub.programLinks > 0,
    );
  }
  if (
    id === 'haifa_infosystems' ||
    id === 'colmgmt_infosystems' ||
    id === 'achva_information_systems'
  ) {
    const meta = informationSystemsMeta[id];
    return pageMetadata(
      meta.title,
      meta.description,
      canonicalProgramPath(id),
      await isIndexableProgram(id),
    );
  }
  if (id === 'technion_civil' || id === 'ariel_civil_eng') {
    const meta = civilMeta[id];
    const base = pageMetadata(
      meta.title,
      meta.description,
      canonicalProgramPath(id),
      await isIndexableProgram(id),
    );
    return {
      ...base,
      twitter: {
        ...base.twitter,
        title: meta.title,
        description: meta.description,
      },
    };
  }
  if (id === 'accounting' && data.isGeneral) {
    return pageMetadata(
      'לימודי חשבונאות: תנאי קבלה והשוואה בין מוסדות',
      accountingDescription(Object.values(data.institutionProgramPaths)),
      canonicalProgramPath(id),
      await isIndexableProgram(id),
    );
  }
  const identity = programIdentity(data);
  const title =
    (await buildUniqueTitles()).get(`program:${canonicalProgramId(id)}`) ??
    titleCandidates(identity.name, identity.provider, identity.category)[0];
  const name =
    !data.isGeneral && data.institutions.length === 1
      ? institutionProgramName(data.program, data.institutions[0])
      : data.program.name;
  const offering =
    data.institutions.length === 1
      ? `${name} ${withBet(data.institutions[0].name)}`
      : `${name} ב-${data.institutions.length} מוסדות לימוד`;
  const industrial = industrialPrograms.find((row) => row.id === id);
  if (industrial) {
    return pageMetadata(
      industrial.titleName
        ? `${name} – ${industrial.titleName}: תנאי קבלה`
        : titleForCalculatorSupport(title, false),
      `${offering}: תנאי קבלה ודרישות מתמטיקה ב-MyWay.`,
      canonicalProgramPath(id),
      await isIndexableProgram(id),
    );
  }
  const catalogue = await loadPublicCatalogue();
  const hasCollision = catalogue.programs.some(
    (program) =>
      program.id !== canonicalProgramId(id) &&
      canonicalProgramId(program.id) === program.id &&
      program.isListed !== false &&
      program.name === data.program.name &&
      program.institutionId === data.program.institutionId &&
      program.category !== data.program.category,
  );
  const possibleCalculatorInstitutions = data.institutions.filter((institution) =>
    canLinkToSekhemCalculator(data.program, institution.id),
  );
  const offerings = possibleCalculatorInstitutions.length
    ? await loadSekhemCalculatorOfferings()
    : [];
  const hasUnreviewedHubRoute =
    data.isGeneral &&
    data.institutions.some((institution) =>
      ISSUE_370_UNREVIEWED_CALCULATOR_PAIRS.has(`${data.program.id}__${institution.id}`),
    );
  const hasCalculator =
    !hasUnreviewedHubRoute &&
    possibleCalculatorInstitutions.some((institution) =>
      canLinkToSekhemCalculator(data.program, institution.id, offerings),
    );
  const prepDescription = PREP_CHILD_DESCRIPTIONS[id];
  const base = pageMetadata(
    titleForCalculatorSupport(title, hasCalculator),
    prepDescription ??
      (id === 'business'
        ? `מנהל עסקים ב-${data.institutions.length} מוסדות לימוד: תנאי קבלה לפי בגרות ופסיכומטרי, מסלולים לבני 30+ ובדיקת סיכויי קבלה בחינם ב-MyWay.`
        : descriptionFor(
            `${offering}${hasCollision ? `, מסלול ${withBet(data.program.category)}` : ''}`,
            hasCalculator,
          )),
    canonicalProgramPath(id),
    await isIndexableProgram(canonicalProgramId(id)),
  );
  return prepDescription
    ? { ...base, twitter: { ...base.twitter, description: prepDescription } }
    : base;
}
