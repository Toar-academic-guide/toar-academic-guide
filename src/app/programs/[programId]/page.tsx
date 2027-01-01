import {
  ArtHubLinks,
  FineArtsIntroduction,
  FineArtsFaq,
  FineArtsHubLink,
} from '@/components/seo/FineArtsGuide';
import fineArtsGuide from '@/data/fineArtsGuide.json';
import FashionGuide, { FashionHubLink } from '@/components/seo/FashionGuide';
import { FASHION_PROGRAM_IDS, getFashionPageCopy } from '@/data/fashionGuide';
import HaifaNursingPathways from '@/components/seo/HaifaNursingPathways';
import ProgramTrackedLink from '@/components/ProgramTrackedLink';
import ProgramName from '@/components/ProgramName';
import { isSourcedCollegeProgrammeId } from '@/data/degrees/collegeProgrammes';
import { RelatedPrograms } from '@/components/seo/CatalogueLinks';
import {
  canLinkToSekhemCalculator,
  loadSekhemCalculatorOfferings,
} from '@/lib/sekhemCalculatorSupport';
import SekhemCalculatorLink from '@/components/seo/SekhemCalculatorLink';
import {
  getPublicBrowseLinks,
  getPublicRelatedPrograms,
  getPublicSubjectHub,
} from '@/lib/publicCatalogueLinks';
import EngineeringGuide from '@/components/seo/EngineeringGuide';
import CivilGuide from '@/components/seo/CivilGuide';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import WayPageShell from '@/components/WayPageShell';
import AdmissionRequirements, { RequirementList } from '@/components/AdmissionRequirements';
import TechnionThresholdNotice from '@/components/TechnionThresholdNotice';
import RequirementTiles from '@/components/RequirementTiles';
import GraduateOutcomesSection from '@/components/GraduateOutcomesSection';

import {
  getPublicProgramPageData,
  getPublicProgramRequirementSources,
} from '@/lib/publicCataloguePages';
import {
  BusinessAdmissions,
  BusinessAnswer,
  businessConditions,
} from '@/components/seo/BusinessAdmissions';
import ClbLawAdmissions from '@/components/seo/ClbLawAdmissions';
import { CLB_LAW_INSTITUTION_ID, CLB_LAW_PROGRAM_ID } from '@/data/admissions/clbLawRoutes';
import { catalogueAdmissionRequirements } from '@/lib/catalogueDisplayText';
import { ROUTES } from '@/lib/routes';
import { buildProgramMetadata } from '@/lib/seo/metadata';
import { programLd, programBreadcrumbLd } from '@/lib/seo/jsonLd';
import JsonLd from '@/components/seo/JsonLd';
import { ISSUE_370_UNREVIEWED_CALCULATOR_PAIRS } from '@/data/admissions/issue370Corrections';
import { CsComparison, CsFaq, csFaqLd } from '@/components/seo/CsComparison';
import {
  DataScienceComparison,
  DataScienceFaq,
  dataScienceAnswer,
  dataScienceDescription,
  dataScienceFaqLd,
  dataScienceRows,
} from '@/components/seo/DataScienceComparison';
import {
  EconomicsAnswer,
  EconomicsComparison,
  EconomicsFaq,
  EconomicsLinks,
  economicsSchema,
} from '@/components/seo/EconomicsComparison';
import { economicsDescription, economicsTitle } from '@/data/economicsComparison';
import {
  csAnswer,
  csComparedProgramIds,
  csHubAdmissionSourceUrls,
  csReichmanHubRequirements,
} from '@/data/csComparison';
import { PsychologyComparison, psychologyFaqLd } from '@/components/seo/PsychologyComparison';
import { HaifaPsychologyOfek } from '@/components/seo/HaifaPsychologyOfek';
import {
  EducationBackLink,
  EducationFaq,
  educationFaqLd,
  EducationIntro,
  EducationTracks,
} from '@/components/seo/EducationGuide';
import { LawBarOutcomeLine, LawBarOutcomesTable } from '@/components/seo/LawBarOutcomes';
import { lawBarOutcomes } from '@/data/lawBarOutcomes';
import { absoluteUrl } from '@/lib/site';
import {
  NursingAnswer,
  NursingFaq,
  nursingFaqLd,
  NursingHubLink,
  NursingInstitutionsTable,
  NursingRegionsTable,
  NursingRelatedLink,
} from '@/components/seo/NursingGuide';
import { nursingInstitutionCount, nursingInstitutions } from '@/data/nursingInstitutions';
import PrepGuide, { prepFaqLd, PrepText } from '@/components/seo/PrepGuide';
import PharmacyGuide, { pharmacyTitle } from '@/components/seo/PharmacyGuide';
import SocialHumanitiesGuide from '@/components/seo/SocialHumanitiesGuide';
import { PREP_HUB_DESCRIPTION, PREP_HUB_TITLE, prepRow } from '@/lib/prepGuide';
import { EducationHubIntro, EducationHubFooter } from '@/components/seo/EducationHubGuide';
import { educationHubs } from '@/data/educationHubs';
import ThresholdAlertCta from '@/components/ThresholdAlertCta';
import { politicalScienceAnswer, politicalScienceCards } from '@/data/politicalScience';
import {
  PoliticalScienceComparison,
  politicalScienceList,
} from '@/components/seo/PoliticalScienceComparison';
import {
  AccountingComparison,
  AccountingFaq,
  accountingAnswer,
  accountingFaqLd,
} from '@/components/seo/AccountingComparison';
import { industrialGuide } from '@/components/seo/IndustrialGuide';
import { industrialPrograms } from '@/data/industrialEngineering';
import { EeComparison, eeItemList } from '@/components/seo/EeComparison';
import { eeAnswer, eeRows, eeTitle, eeDescription } from '@/data/eeComparison';
import {
  CriminologyAnswer,
  CriminologyComparison,
  CriminologyFaq,
  criminologySchema,
} from '@/components/seo/CriminologyComparison';
import {
  criminologyChildDescriptions,
  criminologyDescription,
  criminologyHeading,
  criminologyTitle,
} from '@/data/criminologyComparison';
import {
  MedicineAnswer,
  MedicineFaq,
  MedicineHubLink,
  MedicineQuestionsAndTable,
  medicineFaqLd,
  medicineItemListLd,
} from '@/components/seo/MedicineGuide';
import { MEDICINE_PROGRAM_IDS, medicineMeta, stripMedicineDisclaimer } from '@/data/medicineGuide';
import {
  ArchitectureAnswer,
  ArchitectureComparisonTable,
  ArchitectureFaq,
  architectureFaqLd,
} from '@/components/seo/ArchitectureGuide';
import { architectureMeta } from '@/data/architectureGuide';
import {
  SocialWorkAnswer,
  SocialWorkComparisonTable,
  SocialWorkFaq,
  socialWorkFaqLd,
} from '@/components/seo/SocialWorkGuide';
import { socialWorkMeta } from '@/data/socialWorkGuide';

const nursingRelatedSubjects = new Set(['medicine', 'physiotherapy', 'occupational_therapy']);

export const revalidate = 3600;

export async function generateStaticParams() {
  return [];
}

interface ProgramPageProps {
  params: Promise<{ programId: string }>;
}

const atudaLinksBySubject: Record<string, string> = {
  engineering: 'עתודה אקדמית: מגמות הנדסה, תוכניות עילית ומועדי 2027–2028',
  ee: 'לומדים חשמל בעתודה? מסלול ״דיגמא״ ותוכניות ״פסגות״ ו״רעמים״',
  cs: 'מדעי המחשב בעתודה (מסלול ״אמירים״): מוסדות ומועדים',
  softwareeng: 'הנדסת תוכנה בעתודה: מוסדות ותוכנית ״פסגות״',
};

function AtudaLinkText({ text }: { text: string }) {
  const match = text.match(/^(.*?)(\S+) (2027–2028)$/);
  if (!match) return text;
  const [, before, word, year] = match;
  return (
    <span>
      {before}
      <span className="whitespace-nowrap">
        {word}
        {'\u00A0'}
        <bdi dir="ltr">{year}</bdi>
      </span>
    </span>
  );
}

const onoLegacyPageTitle = 'הלימודים בקריה האקדמית אונו';

export async function generateMetadata({ params }: ProgramPageProps) {
  const { programId } = await params;
  if (programId === 'ono_medicine') {
    return {
      title: onoLegacyPageTitle,
      description: 'מסלולי הלימוד בקריה האקדמית אונו מופיעים בעמוד המוסד.',
      alternates: { canonical: '/programs/ono_medicine' },
      robots: { index: false, follow: true },
    };
  }
  const metadata = await buildProgramMetadata(programId);
  const fashionCopy = getFashionPageCopy(programId);
  if (fashionCopy) {
    return {
      ...metadata,
      title: { absolute: fashionCopy.title },
      description: fashionCopy.description,
      openGraph: {
        ...metadata.openGraph,
        title: fashionCopy.title,
        description: fashionCopy.description,
      },
      twitter: {
        ...metadata.twitter,
        card: 'summary_large_image' as const,
        title: fashionCopy.title,
        description: fashionCopy.description,
      },
    };
  }
  if (programId === 'criminology') {
    return {
      ...metadata,
      title: criminologyTitle,
      description: criminologyDescription,
      openGraph: {
        ...metadata.openGraph,
        title: criminologyTitle,
        description: criminologyDescription,
      },
      twitter: {
        ...metadata.twitter,
        title: criminologyTitle,
        description: criminologyDescription,
      },
    };
  }
  const criminologyChildDescription = criminologyChildDescriptions[programId];
  if (criminologyChildDescription) {
    return {
      ...metadata,
      description: criminologyChildDescription,
      openGraph: {
        ...metadata.openGraph,
        description: criminologyChildDescription,
      },
      twitter: {
        ...metadata.twitter,
        description: criminologyChildDescription,
      },
    };
  }
  if (programId === 'architecture') {
    return {
      ...metadata,
      title: architectureMeta.title,
      description: architectureMeta.description,
      openGraph: {
        ...metadata.openGraph,
        title: architectureMeta.ogTitle,
        description: architectureMeta.description,
      },
      twitter: {
        ...metadata.twitter,
        card: 'summary_large_image' as const,
        title: architectureMeta.ogTitle,
        description: architectureMeta.description,
      },
    };
  }
  if (programId === 'social_work') {
    return {
      ...metadata,
      title: socialWorkMeta.title,
      description: socialWorkMeta.description,
      openGraph: {
        ...metadata.openGraph,
        title: socialWorkMeta.ogTitle,
        description: socialWorkMeta.description,
      },
      twitter: {
        ...metadata.twitter,
        title: socialWorkMeta.ogTitle,
        description: socialWorkMeta.description,
      },
    };
  }
  if (programId === 'medicine') {
    return {
      ...metadata,
      title: medicineMeta.title,
      description: medicineMeta.description,
      openGraph: {
        ...metadata.openGraph,
        title: medicineMeta.ogTitle,
        description: medicineMeta.description,
      },
      twitter: {
        ...metadata.twitter,
        card: 'summary_large_image' as const,
        title: medicineMeta.ogTitle,
        description: medicineMeta.description,
      },
    };
  }
  if (MEDICINE_PROGRAM_IDS.has(programId)) {
    const description = stripMedicineDisclaimer(metadata.description);
    return {
      ...metadata,
      description,
      openGraph: {
        ...metadata.openGraph,
        description: stripMedicineDisclaimer(metadata.openGraph?.description) ?? description,
      },
      twitter: {
        ...metadata.twitter,
        card: 'summary_large_image' as const,
        description: stripMedicineDisclaimer(metadata.twitter?.description) ?? description,
      },
    };
  }
  if (programId === 'pharmacy') {
    const description =
      'השוו את תנאי הקבלה לרוקחות באוניברסיטה העברית ובאוניברסיטת בן-גוריון, את משך הלימודים ואת האפשרויות להתקבל בלי פסיכומטרי.';
    return {
      ...metadata,
      title: pharmacyTitle,
      description,
      openGraph: { ...metadata.openGraph, title: pharmacyTitle, description },
    };
  }
  if (programId === 'education') {
    const title = 'מה זה תואר B.Ed.? מסלולי חינוך והוראה ותנאי קבלה';
    const description =
      'B.Ed. או B.A. בחינוך? כל מסלולי ההוראה לפי גיל, מגן הילדים ועד התיכון וחינוך מיוחד, עם תנאי הקבלה במכללות ובאוניברסיטאות. בדקו את הסיכויים שלכם בחינם.';
    return {
      ...metadata,
      title,
      description,
      openGraph: { ...metadata.openGraph, title, description },
    };
  }
  if (programId === 'political_science') {
    const title = 'לימודי מדע המדינה וממשל: תנאי קבלה וסיכויי קבלה';
    const description = `מדע המדינה וממשל ב-${politicalScienceCards().length} מוסדות לימוד: תנאי קבלה, ממוצע בגרות בלי פסיכומטרי ובדיקת סיכויי קבלה בחינם ב-MyWay.`;
    return {
      ...metadata,
      title,
      description,
      openGraph: { ...metadata.openGraph, title: `${title} | MyWay`, description },
    };
  }
  if (programId === 'economics') {
    const data = await getPublicProgramPageData(programId);
    if (!data?.isGeneral) return metadata;
    const description = economicsDescription(data.institutions.length);
    return {
      ...metadata,
      title: economicsTitle,
      description,
      openGraph: { ...metadata.openGraph, title: `${economicsTitle} | MyWay`, description },
    };
  }
  const ee = eeRows.find((row) => row.id === programId);
  if (programId === 'ee' || ee) {
    const title = ee
      ? ee.card
        ? `${ee.degree} – ${ee.institution}: תנאי קבלה`
        : (metadata.title ?? undefined)
      : eeTitle;
    const description = ee
      ? `תנאי קבלה ללימודי ${ee.degree} – ${ee.institution}. השוו את דרישות הקבלה למסלולי הנדסת חשמל במוסדות נוספים.`
      : eeDescription;
    return {
      ...metadata,
      title,
      description,
      openGraph: { ...metadata.openGraph, title, description },
    };
  }
  if (programId === 'softwareeng' || programId === 'shenkar_softwareeng') {
    const description =
      programId === 'softwareeng'
        ? 'השוו את תנאי הקבלה להנדסת תוכנה בשנקר ובמכללת אפקה, כולל דרישות הבגרות והמסלולים עם ובלי פסיכומטרי.'
        : 'תנאי קבלה להנדסת תוכנה בשנקר עם ובלי פסיכומטרי, מסלולים להנדסאים ולבעלי רקע אקדמי ומבחני הסיווג במתמטיקה ובפיזיקה.';
    return { ...metadata, description, openGraph: { ...metadata.openGraph, description } };
  }
  if (programId === 'nursing') {
    const title = 'לימודי סיעוד: איפה לומדים ותנאי קבלה';
    const description = `איפה לומדים סיעוד? כל ${nursingInstitutionCount} המסגרות לתואר ראשון ברשימת משרד הבריאות, מסלולי הסבה ועתודה, ותנאי קבלה לפי מוסד עם קישור לאתר הרשמי.`;
    return {
      ...metadata,
      title,
      description,
      openGraph: { ...metadata.openGraph, title, description },
    };
  }
  if (programId === 'prep') {
    const title = PREP_HUB_TITLE;
    const description = PREP_HUB_DESCRIPTION;
    return {
      ...metadata,
      title,
      description,
      openGraph: { ...metadata.openGraph, title, description },
      twitter: { ...metadata.twitter, title, description },
    };
  }
  if (programId === 'cs') {
    const description =
      'ספי הקבלה למדעי המחשב בטכניון, בתל אביב, בחיפה וברייכמן, כל סף בסולם של המוסד. בדקו מסלולים נתמכים במחשבון MyWay.';
    return {
      ...metadata,
      description,
      openGraph: { ...metadata.openGraph, description },
    };
  }
  if (programId === 'law') {
    const title = 'לימודי משפטים: תנאי קבלה וסיכויי קבלה';
    const description =
      'משפטים ב-12 מוסדות לימוד: תנאי קבלה, שיעורי מעבר בבחינת הלשכה במועד קיץ 2026, ובדיקת סיכויי קבלה ב-MyWay. התנאים המחייבים באתר המוסד.';
    return {
      ...metadata,
      title,
      description,
      openGraph: { ...metadata.openGraph, title, description },
    };
  }
  if (programId === 'colmgmt_datascience' && metadata.title) {
    const title = 'מדעי הנתונים – המכללה למינהל: תנאי קבלה';
    return { ...metadata, title, openGraph: { ...metadata.openGraph, title } };
  }
  if (programId !== 'datascience') return metadata;
  const data = await getPublicProgramPageData(programId);
  if (!data) return metadata;
  const title = 'לימודי מדעי הנתונים: איפה לומדים ותנאי קבלה';
  const description = dataScienceDescription(
    dataScienceRows(data, await getPublicProgramRequirementSources(data)),
  );
  return {
    ...metadata,
    title,
    description,
    openGraph: { ...metadata.openGraph, title, description },
  };
}

function lawOutcomeSchema() {
  return [
    {
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: lawBarOutcomes.question,
          acceptedAnswer: { '@type': 'Answer', text: lawBarOutcomes.answer },
        },
      ],
    },
    {
      '@type': 'Dataset',
      name: lawBarOutcomes.tableTitle,
      description: lawBarOutcomes.caption,
      url: absoluteUrl('/programs/law#bar-pass-rates'),
      isBasedOn: lawBarOutcomes.sourceUrl,
      creator: { '@type': 'Organization', name: 'לשכת עורכי הדין' },
      temporalCoverage: lawBarOutcomes.examDate,
      datePublished: lawBarOutcomes.publicationDate,
    },
  ];
}

export default async function ProgramPage({ params }: ProgramPageProps) {
  const { programId } = await params;
  if (programId === 'telhai_nursing') permanentRedirect('/programs/nursing');
  if (programId === 'ono_socialwork' || programId === 'tlvyaffo_socialwork')
    permanentRedirect('/programs/social_work');
  if (programId === 'ono_medicine') {
    return (
      <WayPageShell>
        <main dir="rtl" className="mx-auto max-w-4xl px-4 py-10 text-right sm:px-6">
          <h1 className="text-3xl font-bold">{onoLegacyPageTitle}</h1>
          <p className="mt-3 text-[var(--text-body)]">העמוד הזה כבר לא מציג מסלול לימודים.</p>
          <Link
            href="/institutions/ono"
            className="mt-4 inline-flex min-h-11 items-center font-semibold text-[#6554b8] underline underline-offset-2"
          >
            למסלולי הלימוד באונו
          </Link>
        </main>
      </WayPageShell>
    );
  }
  const pageData = await getPublicProgramPageData(programId);
  const isNursingRelatedSubject = nursingRelatedSubjects.has(programId);

  if (!pageData) {
    const subject = await getPublicSubjectHub(programId);
    if (!subject) notFound();
    const education = educationHubs.get(programId);
    if (programId === 'social_humanities') {
      return (
        <WayPageShell>
          <SocialHumanitiesGuide subject={subject} />
        </WayPageShell>
      );
    }
    if (programId === 'industrial') {
      return <WayPageShell>{await industrialGuide(subject.hub)}</WayPageShell>;
    }
    if (programId === 'civil') {
      return (
        <WayPageShell>
          <CivilGuide />
        </WayPageShell>
      );
    }
    if (programId === 'engineering') {
      const { hubs } = await getPublicBrowseLinks();
      return (
        <WayPageShell>
          <EngineeringGuide
            title={subject.hub.name}
            hubs={hubs}
            atudaLabel={<AtudaLinkText text={atudaLinksBySubject.engineering} />}
          />
        </WayPageShell>
      );
    }
    if (programId === 'prep') {
      return (
        <WayPageShell>
          <main dir="rtl" data-page-kind="subject">
            <JsonLd data={prepFaqLd} />
            <PrepGuide programIds={subject.hub.programs.map((program) => program.id)} />
          </main>
        </WayPageShell>
      );
    }
    if (programId === 'fashion') {
      return (
        <WayPageShell>
          <FashionGuide />
        </WayPageShell>
      );
    }
    return (
      <WayPageShell>
        <main
          dir="rtl"
          data-page-kind="subject"
          className={`mx-auto px-4 py-10 text-right sm:px-6 ${education ? 'max-w-6xl' : 'max-w-4xl'}`}
        >
          {education ? (
            <EducationHubIntro id={programId} guide={education} />
          ) : (
            <h1 className="mb-8 text-3xl font-bold">
              <ProgramName
                name={programId === 'fine_arts' ? fineArtsGuide.heading : subject.hub.name}
              />
            </h1>
          )}
          {programId === 'fine_arts' && <FineArtsIntroduction />}
          {programId !== 'fine_arts' && <ArtHubLinks current={programId} />}
          <ThresholdAlertCta surface="program_page" programId={programId} />
          {(atudaLinksBySubject[programId] || programId !== 'medicine') && (
            <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-2">
              {!education && <EducationBackLink id={programId} />}
              {atudaLinksBySubject[programId] && (
                <Link
                  href="/atuda"
                  className="inline-flex min-h-11 items-center font-semibold text-[#6554b8] underline underline-offset-2"
                >
                  <AtudaLinkText text={atudaLinksBySubject[programId]} />
                </Link>
              )}
              {programId !== 'medicine' && (
                <Link
                  href="/calculator"
                  className="inline-flex min-h-11 items-center font-semibold text-[#6554b8] underline underline-offset-2"
                >
                  איך מחשבון סיכויי הקבלה עובד
                </Link>
              )}
            </div>
          )}
          {education && <h2 className="mb-2 text-xl font-bold">מוסדות לימוד</h2>}
          <ul className="grid gap-4 sm:grid-cols-2">
            {subject.hub.programs.map((program) => (
              <li
                key={program.id}
                className={
                  programId === 'softwareeng'
                    ? 'self-start rounded-2xl border border-slate-200 bg-white p-5 [&>a]:font-semibold [&>a]:underline [&_summary]:min-h-11'
                    : undefined
                }
              >
                <Link
                  className="inline-flex min-h-11 items-center text-[var(--text-body)] underline-offset-4 hover:underline"
                  href={`/programs/${encodeURIComponent(program.id)}`}
                >
                  {subject.institutions.find(
                    (institution) => institution.id === program.institutionId,
                  )?.name ?? program.institution}{' '}
                </Link>
                {program.id === 'shenkar_softwareeng' && (
                  <AdmissionRequirements
                    requirements={catalogueAdmissionRequirements(
                      program.institutionDetails?.[0]?.specificAdmissionNotes,
                      program.admissionRequirements,
                      program.id,
                    )}
                  />
                )}
              </li>
            ))}
          </ul>
          {education && <EducationHubFooter id={programId} guide={education} />}
          {programId === 'fine_arts' && <FineArtsFaq />}
          {isNursingRelatedSubject && (
            <div className="mt-8">
              <NursingRelatedLink />
            </div>
          )}
        </main>
      </WayPageShell>
    );
  }

  const isNursingHub = pageData.isGeneral && programId === 'nursing';
  const data = isNursingHub
    ? { ...pageData, institutions: pageData.institutions.filter(({ id }) => id !== 'telhai') }
    : pageData;
  const { program, institutions, isGeneral, institutionProgramPaths } = data;
  const isNursingProgramme = nursingInstitutions.some((row) => row.programId === programId);
  const prep = prepRow(program.id);
  const industrial = industrialPrograms.find((row) => row.id === program.id);
  const institutionRequirementSources = await getPublicProgramRequirementSources(data);
  const related = await getPublicRelatedPrograms(program.id);
  const possibleCalculatorInstitutions = institutions.filter((institution) =>
    canLinkToSekhemCalculator(program, institution.id),
  );
  const calculatorOfferings = possibleCalculatorInstitutions.length
    ? await loadSekhemCalculatorOfferings()
    : [];
  const hasCalculator = possibleCalculatorInstitutions.some((institution) =>
    canLinkToSekhemCalculator(program, institution.id, calculatorOfferings),
  );
  const hasUnreviewedHubRoute =
    isGeneral &&
    institutions.some((institution) =>
      ISSUE_370_UNREVIEWED_CALCULATOR_PAIRS.has(`${program.id}__${institution.id}`),
    );
  const isCsHub = isGeneral && program.id === 'cs';
  const isEducationHub = isGeneral && program.id === 'education';
  const RequirementsHeading = isEducationHub ? 'h3' : 'h2';
  const InstitutionHeading = isEducationHub ? 'h4' : 'h3';
  const isBusinessHub = isGeneral && program.id === 'business';
  const businessDetail = businessConditions[`/programs/${program.id}`];
  const isDataScienceHub = isGeneral && program.id === 'datascience';
  const isDataScience =
    isDataScienceHub || (related.hub?.id === 'datascience' && program.type === 'academic');
  const isEconomicsHub = isGeneral && program.id === 'economics';
  const economicsPage =
    isEconomicsHub || ['tau_economics', 'huji_economics', 'bgu_economics'].includes(program.id);
  const isEeHub = isGeneral && program.id === 'ee';
  const eeRow = eeRows.find((row) => row.id === program.id);
  const isPsychologyHub = isGeneral && program.id === 'psychology';
  const isPoliticalScience = program.id === 'political_science';
  const isFineArtsProgramme = [
    'bezalel_fine_arts',
    'minshar_fine_arts',
    'haifa_fine_arts',
    'shenkar_fine_arts',
    'tau_multidisciplinary_arts',
  ].includes(program.id);
  const isFashionProgramme = FASHION_PROGRAM_IDS.has(program.id);
  const fashionPageCopy = isFashionProgramme ? getFashionPageCopy(program.id) : undefined;
  const isAccountingHub = isGeneral && program.id === 'accounting';
  const isCriminologyHub = isGeneral && program.id === 'criminology';
  const isCriminologyChild = Object.hasOwn(criminologyChildDescriptions, program.id);
  const hasPublishedSingleProgrammeRequirements =
    !isGeneral &&
    institutions.length === 1 &&
    (institutionRequirementSources[institutions[0].id]?.requirements.length ?? 0) > 0;
  const isMedicineHub = isGeneral && program.id === 'medicine';
  const isMedicineProgramme = !isGeneral && MEDICINE_PROGRAM_IDS.has(program.id);
  const isArchitectureHub = isGeneral && program.id === 'architecture';
  const isSocialWorkHub = isGeneral && program.id === 'social_work';

  if (isGeneral && program.id === 'pharmacy' && program.isListed !== false) {
    return (
      <WayPageShell>
        <PharmacyGuide hasCalculator={hasCalculator && !hasUnreviewedHubRoute}>
          {!hasUnreviewedHubRoute && (
            <SekhemCalculatorLink
              data={data}
              sources={institutionRequirementSources}
              offerings={calculatorOfferings}
            />
          )}
        </PharmacyGuide>
      </WayPageShell>
    );
  }

  return (
    <WayPageShell>
      <JsonLd
        data={[
          await programLd(data),
          isPoliticalScience ? politicalScienceList(data) : programBreadcrumbLd(data),
          ...(isEeHub ? [eeItemList] : []),
          ...(isCriminologyHub ? criminologySchema : []),
          ...(isMedicineHub ? [medicineItemListLd, medicineFaqLd] : []),
          ...(isArchitectureHub ? [architectureFaqLd] : []),
          ...(isSocialWorkHub ? [socialWorkFaqLd] : []),
          ...(isEducationHub ? [educationFaqLd] : []),
          ...(isCsHub ? [csFaqLd()] : []),
          ...(isDataScienceHub ? [dataScienceFaqLd] : []),
          ...(isEconomicsHub ? economicsSchema : []),
          ...(isPsychologyHub ? [psychologyFaqLd()] : []),
          ...(isNursingHub ? [nursingFaqLd()] : []),
          ...(isAccountingHub ? [accountingFaqLd] : []),
          ...(programId === 'law' ? lawOutcomeSchema() : []),
        ]}
      />
      <main
        dir="rtl"
        // Lets crawl tests tell subject pages from institution programme pages.
        data-page-kind={isGeneral ? 'subject' : 'programme'}
        className={`px-4 py-10 text-right text-slate-900 sm:px-6 ${isEducationHub || isBusinessHub || businessDetail || isSourcedCollegeProgrammeId(program.id) || isFineArtsProgramme || isFashionProgramme || isMedicineProgramme || industrial || economicsPage || isEeHub || eeRow ? '[&_a]:inline-flex [&_a]:min-h-11 [&_a]:min-w-11 [&_a]:items-center [&_a]:max-w-full' : ''} ${isSourcedCollegeProgrammeId(program.id) ? '[&_a]:gap-1 [&_summary]:min-h-11' : ''}`}
      >
        <section
          className={`mx-auto flex flex-col gap-8 ${isCsHub || isPsychologyHub || isNursingHub || isMedicineHub || isArchitectureHub || isSocialWorkHub || isEconomicsHub || isEeHub || isAccountingHub || isDataScienceHub || isPoliticalScience || isCriminologyHub ? 'max-w-6xl' : 'max-w-4xl'} ${isDataScience || isPoliticalScience || isAccountingHub || programId === 'huji_accounting' ? '[&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center' : ''} ${isDataScience ? '[&_summary]:min-h-11' : ''}`}
        >
          <Link
            href={ROUTES.home}
            className="text-sm font-semibold text-slate-500 hover:text-slate-900"
          >
            חזרה לדף הבית{' '}
          </Link>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            {isEducationHub ? (
              <EducationIntro />
            ) : (
              <>
                <p className="text-sm font-semibold text-cyan-700">{program.category}</p>{' '}
                <h1 className="mt-2 text-3xl font-black sm:text-4xl">
                  <ProgramName
                    name={
                      isDataScienceHub
                        ? 'לימודי מדעי הנתונים (B.Sc.)'
                        : isAccountingHub
                          ? 'לימודי חשבונאות (B.A.)'
                          : isEconomicsHub
                            ? 'לימודי כלכלה (B.A.)'
                            : isCriminologyHub
                              ? criminologyHeading
                              : isSocialWorkHub
                                ? socialWorkMeta.h1
                                : programId === 'fine_arts'
                                  ? fineArtsGuide.heading
                                  : (fashionPageCopy?.heading ?? program.name)
                    }
                  />
                </h1>{' '}
              </>
            )}
            {isArchitectureHub && <ArchitectureAnswer />}
            {isSocialWorkHub && <SocialWorkAnswer />}
            {isBusinessHub && <BusinessAnswer />}
            {isAccountingHub && (
              <p className="mt-4 max-w-3xl leading-7 text-slate-700">
                <ProgramName name={accountingAnswer} />
              </p>
            )}
            {isEconomicsHub && <EconomicsAnswer />}
            {isCriminologyHub && <CriminologyAnswer />}
            {isEeHub && <p className="mt-4 max-w-3xl leading-7 text-slate-700">{eeAnswer}</p>}
            {isGeneral && programId === 'fine_arts' && <FineArtsIntroduction />}
            {isGeneral && programId !== 'fine_arts' && <ArtHubLinks current={programId} />}
            {programId === 'tlvyaffo_cs' && (
              <p className="mt-3 text-sm leading-6 text-slate-700">
                מחפשים מדעי המחשב באוניברסיטת תל אביב? זה עמוד אחר.{' '}
                <Link
                  href="/programs/tau_cs"
                  className="inline-flex min-h-11 items-center font-semibold text-[#6554b8] underline underline-offset-2"
                >
                  לתנאי הקבלה באוניברסיטת תל אביב ←
                </Link>
              </p>
            )}{' '}
            {programId === 'tau_cs' && (
              <p className="mt-3 text-sm leading-6 text-slate-700">
                מחפשים מדעי המחשב באקדמית תל אביב-יפו?{' '}
                <Link
                  href="/programs/tlvyaffo_cs"
                  className="inline-flex min-h-11 items-center font-semibold text-[#6554b8] underline underline-offset-2"
                >
                  לתנאי הקבלה באקדמית תל אביב-יפו ←
                </Link>
              </p>
            )}{' '}
            {isCsHub && <p className="mt-4 max-w-3xl leading-7 text-slate-700">{csAnswer}</p>}
            {isDataScienceHub && (
              <p className="mt-4 max-w-3xl leading-7 text-slate-700">{dataScienceAnswer}</p>
            )}
            {isNursingHub && <NursingAnswer />}
            {isPoliticalScience && (
              <p className="mt-4 max-w-3xl leading-7 text-slate-700">{politicalScienceAnswer}</p>
            )}
            {prep?.answer && (
              <p className="mt-4 max-w-3xl leading-7 text-slate-700">{prep.answer}</p>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              {hasCalculator && !hasUnreviewedHubRoute && (
                <ProgramTrackedLink
                  event="program_calculator_cta_clicked"
                  programId={program.id}
                  institutionId={institutions.length === 1 ? institutions[0].id : ''}
                  href={`${ROUTES.calculator}?program=${encodeURIComponent(program.id)}`}
                  className="way-button-primary px-5 py-2.5 text-sm font-semibold transition"
                >
                  {isCsHub ? 'בדקו מסלולים נתמכים' : 'בדקו אם אתם מתקבלים'}{' '}
                </ProgramTrackedLink>
              )}
              {isNursingHub && (
                <a
                  href="#by-region"
                  className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-[#6554b8] underline underline-offset-2"
                >
                  לימודי סיעוד לפי אזור
                </a>
              )}
              {isGeneral && program.id !== 'medicine' && (
                <Link
                  href="/calculator"
                  className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-[#6554b8] underline underline-offset-2"
                >
                  איך מחשבון סיכויי הקבלה עובד
                </Link>
              )}
              <Link
                href={ROUTES.assessment}
                className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-900 hover:text-slate-900"
              >
                מה מתאים לי?{' '}
              </Link>
            </div>
            {!isMedicineHub &&
              !isMedicineProgramme &&
              program.id !== 'technion_civil' &&
              program.id !== 'ariel_civil_eng' &&
              program.id !== 'biu_prep' &&
              !(isCriminologyChild && hasPublishedSingleProgrammeRequirements) && (
                <div className="mt-4">
                  <ThresholdAlertCta
                    surface="program_page"
                    programId={program.id}
                    institutionId={institutions.length === 1 ? institutions[0]?.id : undefined}
                  />
                </div>
              )}
            {isMedicineHub && <MedicineAnswer />}
          </div>
          {isArchitectureHub && <ArchitectureComparisonTable />}
          {isSocialWorkHub && <SocialWorkComparisonTable />}
          {isMedicineHub && <MedicineQuestionsAndTable />}
          {isDataScienceHub && (
            <DataScienceComparison rows={dataScienceRows(data, institutionRequirementSources)} />
          )}
          {isDataScienceHub && (
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
              <h2 className="text-xl font-bold">מדעי הנתונים או מדעי המחשב — מה מתאים לכם?</h2>
              <p className="mt-3 leading-7 text-slate-700">
                רוצים לבנות תוכנות ומערכות, או להפיק תובנות מנתונים? מדעי המחשב מתמקדים בתכנות,
                באלגוריתמים ובמערכות מחשב. מדעי הנתונים משלבים תכנות עם סטטיסטיקה ולמידת מכונה כדי
                לנתח מידע ולבנות מודלים. השוו את תוכנית הלימודים ואת תנאי הקבלה של כל מסלול לפני
                שבוחרים.
              </p>
              <table className="mt-5 w-full table-fixed border-collapse text-right text-[13px] leading-5 sm:text-sm sm:leading-6">
                <thead className="bg-slate-50">
                  <tr>
                    <th
                      scope="col"
                      className="w-[28%] border border-slate-200 p-2 align-top font-semibold sm:p-3"
                    >
                      מה משווים?
                    </th>
                    <th
                      scope="col"
                      className="w-[36%] border border-slate-200 p-2 align-top font-semibold sm:p-3"
                    >
                      מדעי המחשב
                    </th>
                    <th
                      scope="col"
                      className="w-[36%] border border-slate-200 p-2 align-top font-semibold sm:p-3"
                    >
                      מדעי הנתונים
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th
                      scope="row"
                      className="border border-slate-200 p-2 align-top font-semibold sm:p-3"
                    >
                      הדגש בלימודים
                    </th>
                    <td className="border border-slate-200 p-2 align-top sm:p-3">
                      פיתוח תוכנה, אלגוריתמים ומערכות
                    </td>
                    <td className="border border-slate-200 p-2 align-top sm:p-3">
                      ניתוח נתונים, סטטיסטיקה ולמידת מכונה
                    </td>
                  </tr>
                  <tr>
                    <th
                      scope="row"
                      className="border border-slate-200 p-2 align-top font-semibold sm:p-3"
                    >
                      נושאים שכדאי לחפש בתוכנית
                    </th>
                    <td className="border border-slate-200 p-2 align-top sm:p-3">
                      מבני נתונים, מערכות הפעלה ורשתות
                    </td>
                    <td className="border border-slate-200 p-2 align-top sm:p-3">
                      הסתברות, הסקה סטטיסטית ומודלים של למידת מכונה
                    </td>
                  </tr>
                  <tr>
                    <th
                      scope="row"
                      className="border border-slate-200 p-2 align-top font-semibold sm:p-3"
                    >
                      הצעד הבא
                    </th>
                    <td className="border border-slate-200 p-2 align-top sm:p-3">
                      <Link
                        href="/programs/cs"
                        className="font-semibold text-[#6554b8] underline underline-offset-2"
                      >
                        השוו תוכניות במדעי המחשב
                      </Link>
                    </td>
                    <td className="border border-slate-200 p-2 align-top sm:p-3">
                      השוו את התוכניות במדעי הנתונים בהמשך העמוד
                    </td>
                  </tr>
                </tbody>
              </table>
              <Link
                href="/sekhem-calculator"
                className="mt-5 inline-block font-semibold text-[#6554b8] underline underline-offset-2"
              >
                בדקו את הציונים שלכם במחשבון הסכם
              </Link>
            </section>
          )}
          {isAccountingHub && <AccountingComparison sources={institutionRequirementSources} />}
          {isEeHub && (
            <EeComparison biuRequirements={institutionRequirementSources.biu.requirements} />
          )}
          {isCsHub && <CsComparison />}
          {isEconomicsHub && (
            <EconomicsComparison data={data} sources={institutionRequirementSources} />
          )}
          {isCriminologyHub && <CriminologyComparison />}
          {isCsHub && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-bold">מתלבטים בין מדעי המחשב למדעי הנתונים?</h2>
              <p className="mt-3 leading-7 text-slate-700">
                מדעי המחשב מתמקדים בפיתוח תוכנה, אלגוריתמים ומערכות. במדעי הנתונים הדגש הוא על ניתוח
                מידע, סטטיסטיקה ולמידת מכונה. השוו את תוכני הלימוד ואת תנאי הקבלה בשני התחומים.
              </p>
              <Link
                href="/programs/datascience"
                className="mt-4 inline-block font-semibold text-[#6554b8] underline underline-offset-2"
              >
                להשוואה עם מדעי הנתונים
              </Link>
              <Link
                href="/programs/ee"
                className="ms-5 inline-flex min-h-11 items-center font-semibold text-[#6554b8] underline underline-offset-2"
              >
                הנדסת חשמל
              </Link>
            </section>
          )}
          {isEducationHub && <EducationTracks />}
          {isPsychologyHub && <PsychologyComparison />}
          {isPoliticalScience && <PoliticalScienceComparison {...data} />}
          {isNursingHub && (
            <>
              <NursingInstitutionsTable
                programmePaths={new Set(institutions.map(({ id }) => institutionProgramPaths[id]))}
              />
              <NursingRegionsTable />
            </>
          )}
          {!isPsychologyHub && !isEeHub && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-xl font-bold">מוסדות לימוד</h2>{' '}
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {institutions.map((institution) => (
                  <div
                    key={institution.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3 ${industrial ? 'max-sm:flex-col max-sm:items-start' : ''}`}
                  >
                    {isArchitectureHub && institution.id === 'ariel' ? (
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <Link
                          className="inline-flex min-h-11 items-center"
                          href="/institutions/ariel"
                        >
                          {institution.name}{' '}
                        </Link>
                        <Link
                          href={institutionProgramPaths[institution.id]}
                          className="inline-flex min-h-11 items-center text-sm font-semibold text-[#6554b8] underline underline-offset-2"
                        >
                          לפרטי המסלול
                        </Link>
                      </div>
                    ) : (
                      <Link
                        className={isGeneral ? 'inline-flex min-h-11 items-center' : undefined}
                        href={institutionProgramPaths[institution.id]}
                      >
                        {institution.name}{' '}
                      </Link>
                    )}
                    {!eeRow?.card && (
                      <ProgramTrackedLink
                        event="program_contact_cta_clicked"
                        programId={program.id}
                        institutionId={institution.id}
                        className={`shrink-0 rounded-full border border-[#c9c2e4] px-3 py-2 text-sm text-[#6554b8]${
                          program.id === 'law' &&
                          lawBarOutcomes.additionalHubProgramIds.some(
                            (id) => institutionProgramPaths[institution.id] === `/programs/${id}`,
                          )
                            ? ' inline-flex min-h-11 items-center'
                            : ''
                        }`}
                        href={`/enquiry?program=${encodeURIComponent(program.id)}&institution=${encodeURIComponent(institution.id)}`}
                      >
                        קבלו שיחה מהמוסד{' '}
                      </ProgramTrackedLink>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
          {isGeneral && program.id === 'law' && <LawBarOutcomesTable />}
          {!isPsychologyHub && !isEeHub && program.isListed !== false && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <RequirementsHeading className="text-xl font-bold">
                תנאי קבלה{industrial?.id === 'ruppin_industrial_eng' && ` ל${industrial.cycle}`}
              </RequirementsHeading>{' '}
              {!hasUnreviewedHubRoute && (
                <SekhemCalculatorLink
                  data={data}
                  sources={institutionRequirementSources}
                  offerings={calculatorOfferings}
                />
              )}{' '}
              <div className="mt-4 space-y-6">
                {institutions.length === 0 && (
                  <AdmissionRequirements
                    requirements={catalogueAdmissionRequirements(program.admissionRequirements)}
                  />
                )}
                {institutions.map((institution) => {
                  const businessPath = isBusinessHub
                    ? institutionProgramPaths[institution.id]
                    : undefined;
                  const conditions = businessPath
                    ? businessConditions[businessPath]
                    : businessDetail;
                  if (conditions) {
                    return (
                      <BusinessAdmissions
                        key={institution.id}
                        conditions={conditions}
                        institution={institution.name}
                        href={businessPath}
                      />
                    );
                  }
                  if (
                    program.id === CLB_LAW_PROGRAM_ID &&
                    institution.id === CLB_LAW_INSTITUTION_ID
                  ) {
                    return <ClbLawAdmissions key={institution.id} />;
                  }
                  if (
                    program.id === 'law' &&
                    lawBarOutcomes.additionalHubProgramIds.some(
                      (id) => institutionProgramPaths[institution.id] === `/programs/${id}`,
                    )
                  ) {
                    return (
                      <div key={institution.id}>
                        <h3 className="font-semibold">{institution.name}</h3>
                        <Link
                          href={institutionProgramPaths[institution.id]}
                          className="mt-2 inline-flex min-h-11 items-center font-semibold text-[#6554b8] underline"
                        >
                          לפרטים המלאים
                        </Link>
                      </div>
                    );
                  }
                  const source = institutionRequirementSources[institution.id];
                  if (source.sourceProgramId === 'shenkar_softwareeng') {
                    return (
                      <div key={institution.id} className="text-sm text-[#35415b]">
                        <RequirementList items={source.requirements} />
                      </div>
                    );
                  }
                  const isCsReichman = isCsHub && institution.id === 'reichman';
                  const displayRequirements = isCsReichman
                    ? [...csReichmanHubRequirements]
                    : source.requirements;
                  const currentSourceUrl = isCsHub
                    ? (csHubAdmissionSourceUrls[institution.id] ?? source.officialUrl)
                    : source.officialUrl;
                  const officialLinkHref =
                    currentSourceUrl &&
                    isCsHub &&
                    ['tau', 'huji', 'technion'].includes(institution.id)
                      ? `${currentSourceUrl}${currentSourceUrl.includes('?') ? '&' : '?'}utm_source=myway&utm_medium=referral`
                      : currentSourceUrl;
                  const officialLink = !isEducationHub &&
                    !isBusinessHub &&
                    !isPoliticalScience &&
                    !isDataScience &&
                    !isFineArtsProgramme &&
                    !isFashionProgramme &&
                    !isMedicineHub &&
                    !isMedicineProgramme &&
                    !isArchitectureHub &&
                    !industrial &&
                    !isEconomicsHub &&
                    !isAccountingHub &&
                    !isCriminologyHub &&
                    officialLinkHref && (
                      <ProgramTrackedLink
                        event="institution_site_clicked"
                        programId={program.id}
                        institutionId={institution.id}
                        href={officialLinkHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={
                          prep
                            ? 'inline-flex min-h-11 min-w-11 items-center font-semibold text-[#6554b8] underline'
                            : `font-semibold text-[#6554b8] underline ${isCsHub ? 'inline-flex min-h-11 items-center' : ''}`
                        }
                      >
                        לאתר המוסד
                      </ProgramTrackedLink>
                    );
                  const isTauNursing = isNursingHub && institution.id === 'tau';
                  return (
                    <div
                      key={institution.id}
                      id={isTauNursing ? 'tau' : undefined}
                      className={isTauNursing ? 'scroll-mt-24' : undefined}
                    >
                      {institutions.length > 1 && (
                        <InstitutionHeading className="font-semibold">
                          {institution.name}
                          {isDataScienceHub && ` – ${source.program.name}`}
                        </InstitutionHeading>
                      )}
                      {!prep && displayRequirements.length === 0 && (
                        <TechnionThresholdNotice
                          programId={program.id}
                          institutionId={institution.id}
                        />
                      )}
                      {prep ? (
                        <div className="mt-3 space-y-3 text-sm leading-6 text-[#35415b]">
                          {prep.childContent ? (
                            <div data-prep-content={prep.id} className="space-y-4">
                              <p>
                                <PrepText text={prep.childContent.intro} />
                              </p>
                              <ul className="list-disc space-y-1.5 pr-5">
                                {prep.childContent.bullets.map((bullet) => (
                                  <li key={bullet}>
                                    <PrepText text={bullet} />
                                  </li>
                                ))}
                              </ul>
                              {prep.childContent.subsections.map((section) => (
                                <div key={section.heading} className="space-y-2 pt-2">
                                  <h3 className="text-base font-bold text-slate-900">
                                    {section.heading}
                                  </h3>
                                  <p>
                                    <PrepText text={section.intro} />
                                  </p>
                                  <ul className="list-disc space-y-1.5 pr-5">
                                    {section.bullets.map((bullet) => (
                                      <li key={bullet}>
                                        <PrepText text={bullet} />
                                      </li>
                                    ))}
                                  </ul>
                                  {section.closing && (
                                    <p>
                                      <PrepText text={section.closing} />
                                    </p>
                                  )}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <>
                              {prep.replaces && (
                                <p>
                                  <PrepText
                                    text={`תעודת המכינה מחליפה את ${prep.replaces}.${prep.entry ? ` מבחן מיון לכניסה למכינה: ${prep.entry}` : ''}`}
                                  />
                                </p>
                              )}
                              {prep.afterCompletion && (
                                <p>
                                  <PrepText text={prep.afterCompletion} />
                                </p>
                              )}
                            </>
                          )}
                          {officialLink && <p>{officialLink}</p>}
                          <Link
                            href="/programs/prep"
                            className="inline-flex min-h-11 items-center font-semibold text-[#6554b8] underline"
                          >
                            השוואת כל המכינות
                          </Link>
                          <p>
                            {prep.hubLink.before}
                            <Link
                              href={prep.hubLink.href}
                              className="font-semibold text-[#6554b8] underline"
                            >
                              {prep.hubLink.anchor}
                            </Link>
                            {prep.hubLink.after}
                          </p>
                        </div>
                      ) : displayRequirements.length > 0 ? (
                        <>
                          {isDataScience ? (
                            <AdmissionRequirements requirements={displayRequirements} />
                          ) : (
                            <RequirementTiles
                              program={source.program}
                              showCalculatorLink
                              institutionId={institution.id}
                              requirements={displayRequirements}
                              haifaNursingPathways={isNursingHub && institution.id === 'haifa'}
                            />
                          )}
                          {(source.fullDetailsPath ||
                            officialLink ||
                            source.officialCalculatorUrl) && (
                            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                              {source.fullDetailsPath && (
                                <Link
                                  href={source.fullDetailsPath}
                                  className="font-semibold text-[#6554b8] underline"
                                >
                                  לפרטים המלאים{' '}
                                </Link>
                              )}
                              {officialLink}
                              {source.officialCalculatorUrl && (
                                <ProgramTrackedLink
                                  event="institution_calculator_clicked"
                                  programId={program.id}
                                  institutionId={institution.id}
                                  href={source.officialCalculatorUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs text-[var(--text-muted)] hover:underline"
                                >
                                  {' '}
                                  למחשבון המכללה{' '}
                                </ProgramTrackedLink>
                              )}
                            </div>
                          )}
                        </>
                      ) : (
                        <p className="mt-3 text-sm leading-6 text-[#35415b]">
                          {source.fullDetailsPath ? (
                            <Link
                              href={source.fullDetailsPath}
                              className="font-semibold text-[#6554b8] underline"
                            >
                              לפרטים על המסלול{' '}
                            </Link>
                          ) : isArchitectureHub ? (
                            <Link
                              href={institutionProgramPaths[institution.id]}
                              className="font-semibold text-[#6554b8] underline"
                            >
                              {institutionProgramPaths[institution.id].startsWith('/programs/')
                                ? 'לפרטי המסלול'
                                : 'לדף המוסד'}{' '}
                            </Link>
                          ) : (
                            <>
                              תנאי הקבלה מפורטים באתר המוסד.{' '}
                              {officialLink || (
                                <Link
                                  href={institutionProgramPaths[institution.id]}
                                  className="font-semibold text-[#6554b8] underline"
                                >
                                  לדף המוסד{' '}
                                </Link>
                              )}
                            </>
                          )}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
              {isFineArtsProgramme && <FineArtsHubLink />}
              {isFashionProgramme && <FashionHubLink />}
              {isMedicineProgramme && <MedicineHubLink />}
              {isNursingProgramme && (
                <div className="mt-4 text-sm">
                  <NursingHubLink>כל המוסדות ללימודי סיעוד</NursingHubLink>
                </div>
              )}
            </section>
          )}{' '}
          {isGeneral && atudaLinksBySubject[program.id] && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <Link
                href="/atuda"
                className="inline-flex min-h-11 items-center font-semibold text-[#6554b8] underline underline-offset-2"
              >
                <AtudaLinkText text={atudaLinksBySubject[program.id]} />
              </Link>
            </section>
          )}
          {csComparedProgramIds.has(program.id) && !isGeneral && (
            <Link
              href="/programs/cs#cs-thresholds"
              className="inline-flex min-h-11 items-center self-start font-semibold text-[#6554b8] underline underline-offset-2"
            >
              השוו את ספי הקבלה למדעי המחשב בכל המוסדות
            </Link>
          )}{' '}
          {isEducationHub && <EducationFaq />}
          {isCsHub && <CsFaq />}
          {isDataScienceHub && <DataScienceFaq />}
          {isEconomicsHub && <EconomicsFaq />}
          {isCriminologyHub && <CriminologyFaq />}
          {isSocialWorkHub && <SocialWorkFaq />}
          {(isEconomicsHub || (isGeneral && program.id === 'business')) && (
            <EconomicsLinks fromBusiness={!isEconomicsHub} />
          )}
          {program.id === 'haifa_psychology' && <HaifaPsychologyOfek />}
          {lawBarOutcomes.rows.map((row) =>
            'programId' in row && row.programId === program.id ? (
              <LawBarOutcomeLine key={row.programId} row={row} />
            ) : null,
          )}
          {isGeneral && (program.id === 'cs' || program.id === 'psychology') && (
            <GraduateOutcomesSection field={program.id} />
          )}
          <RelatedPrograms
            {...related}
            programs={
              isDataScience
                ? related.programs.filter((candidate) => candidate.type === 'academic')
                : program.id === 'haifa_psychology'
                  ? related.programs.filter((candidate) => candidate.id !== 'ono_psychology')
                  : related.programs
            }
          />
          {isGeneral && programId === 'fine_arts' && <FineArtsFaq />}
          {isNursingHub && program.isListed !== false && <HaifaNursingPathways />}
          {isNursingHub && <NursingFaq />}
          {isAccountingHub && <AccountingFaq />}
          {isMedicineHub && <MedicineFaq />}
          {isArchitectureHub && <ArchitectureFaq />}
          {isNursingRelatedSubject && <NursingRelatedLink />}
        </section>
      </main>
    </WayPageShell>
  );
}
