import type { Metadata } from 'next';
import Link from 'next/link';
import WayPageShell from '@/components/WayPageShell';
import ProfileSekhemCalculator from '@/components/sekhem/ProfileSekhemCalculator';
import SekhemCalculator from '@/components/sekhem/SekhemCalculator';
import JsonLd from '@/components/seo/JsonLd';
import AdmissionGuidanceText from '@/components/seo/AdmissionGuidanceText';
import { institutionSekhem } from '@/data/institutionAdmissionsCopy';
import alternatives from '@/data/admissionAlternatives.json';
import { sekhemAverageSources } from '@/data/sekhemAverageSources';
import { loadSekhemCalculatorOfferings } from '@/lib/sekhemCalculatorSupport';
import { getPublicProgramPageData } from '@/lib/publicCataloguePages';
import { canonicalProgramId, canonicalProgramPath } from '@/lib/seo/programAliases';
import { sekhemCalculatorLd } from '@/lib/seo/jsonLd';
import { shareCards, socialMetadata } from '@/lib/seo/shareCards';
import { absoluteUrl } from '@/lib/site';
import { isMedicineAcademicPair } from '@/lib/medicineAcademicInputs';

const title = 'מחשבון סכם וממוצע בגרות 2027 (כולל פסיכומטרי דו־תחומי) | MyWay';
const description =
  'חשבו סכם וממוצע בגרות לתשפ״ז–תשפ״ח לפי מוסד ותוכנית — כולל תמיכה בפסיכומטרי הדו־תחומי החדש ובשקלול אנגלית בטכניון. חינם וללא הרשמה.';
const canonical = absoluteUrl('/sekhem-calculator');

const faq: {
  question: string;
  answer: string;
  link?: { label: string; href: string; suffix?: string };
}[] = [
  {
    question: 'איך שיפור בפסיכומטרי משפיע על הסכם?',
    answer:
      'הסכם מחושב לפי הנוסחה של המוסד שבחרתם. אחרי שמזינים את הציון החדש, רואים את הסכם העדכני לאותה תוכנית.',
  },
  {
    question: 'איך ארבע יחידות במתמטיקה נכנסות לחישוב?',
    answer:
      'כל מוסד מחשב בונוסים לפי הכללים שלו. מזינים את מספר היחידות ואת הציון כפי שהם בתעודה, ואנחנו מחשבים לפי הכללים שהמוסד פרסם לתוכנית שנבחרה.',
  },
  {
    question: 'נבחנתי בפסיכומטרי במתכונת החדשה. איזה ציון להזין?',
    answer:
      'במתכונת החדשה מאל״ו מדווח שלושה ציונים כלליים: דו־תחומי, בדגש כמותי ובדגש מילולי. כל מוסד, ולפעמים כל חוג, קובע באיזה מהם משתמשים. בטכניון מחשבים ציון רב־תחומי שכולל גם את ציון האנגלית מאמירנט או מפסיכומטרי קודם. את הכלל של כל אוניברסיטה תמצאו בטבלה',
    link: { label: 'איזה ציון נחשב', href: '/psychometric-two-domain#admissions', suffix: '.' },
  },
  {
    question: 'מהו ציון סכם?',
    answer:
      'סכם הוא ציון שמשקלל את נתוני הקבלה שלכם, לרוב את ציוני הבגרות והפסיכומטרי. משווים אותו לסף שקבע החוג למסלול שבחרתם.',
  },
  {
    question: 'למה אותם ציונים נותנים סכם שונה במוסדות שונים?',
    answer:
      'כל מוסד קובע אילו בונוסים לתת למקצועות מוגברים וכמה משקל לתת לפסיכומטרי. למשל, ציון במתמטיקה ברמת חמש יחידות יכול להשפיע אחרת על הסכם בכל מוסד, גם כשהציון בתעודה זהה.',
  },
  {
    question: 'עברתם את סף הקבלה. מה עוד כדאי לבדוק?',
    answer:
      'בדקו בעמוד התוכנית אם צריך לעמוד גם בדרישות נוספות, כמו ציון במתמטיקה, רמת אנגלית או ראיון. סכם מעל הסף עונה על דרישת הציון באותו מסלול.',
  },
  {
    question: 'באילו תוכניות אפשר לבדוק את הסכם?',
    link: { label: 'למחשבון סיכויי הקבלה', href: '/calculator' },
    answer:
      'פתחו את ״בחירת תחום לימודים״ בטופס כדי לראות את התוכניות שאפשר לבדוק. רוצים לראות לאן מתקבלים בתוכניות שבחרתם?',
  },
  ...alternatives.thresholds.faq,
];

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical },
  ...socialMetadata(shareCards.sekhem, title, description, canonical),
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ program?: string; institution?: string; from?: string }>;
}) {
  const [offerings, params] = await Promise.all([loadSekhemCalculatorOfferings(), searchParams]);
  const coveredAverageSources = sekhemAverageSources.filter((source) =>
    offerings.some(
      (offering) =>
        offering.institutionId === source.id &&
        (source.id !== 'huji' || isMedicineAcademicPair(offering.programId, 'huji')),
    ),
  );
  const institution =
    !params.program && typeof params.institution === 'string' ? params.institution : undefined;
  const requestedId = params.program
    ? canonicalProgramId(params.program)
    : institution && Object.hasOwn(institutionSekhem, institution)
      ? institutionSekhem[institution]?.program
      : undefined;
  const initialProgramId = offerings.some(
    (row) => row.programId === requestedId && (!institution || row.institutionId === institution),
  )
    ? requestedId
    : undefined;
  const unavailable = !!requestedId && !initialProgramId;
  const publicPage = unavailable ? await getPublicProgramPageData(requestedId) : null;
  const publicProgram =
    publicPage?.program.type === 'academic' && publicPage.program.isListed !== false
      ? publicPage.program
      : undefined;
  return (
    <WayPageShell contentClassName="pt-28">
      <main
        id="main-content"
        dir="rtl"
        className="sekhem-calculator mx-auto max-w-3xl px-4 pb-16 pt-8 text-right sm:px-6"
      >
        <JsonLd
          data={[
            sekhemCalculatorLd(),
            {
              '@type': 'FAQPage',
              '@id': `${canonical}#faq`,
              mainEntity: faq.map(({ question, answer, link }) => ({
                '@type': 'Question',
                name: question,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: link ? `${answer} ${link.label}${link.suffix ?? ''}` : answer,
                },
              })),
            },
          ]}
        />
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-semibold leading-tight sm:text-4xl">
            מחשבון סכם וממוצע בגרות לפי מוסד
          </h1>
          <p className="mt-4 text-(--text-body)">
            חשבו את הסכם שלכם ובדקו איך הוא משתווה לסף הקבלה לתוכנית שבחרתם.
          </p>
        </header>
        {unavailable ? (
          <section className="space-y-4">
            <p>לתוכנית הזו: בדיקה אישית מול המוסד.</p>
            {publicProgram ? (
              <Link
                className="flex min-h-11 items-center underline underline-offset-4"
                href={canonicalProgramPath(publicProgram.id)}
              >
                לתנאי הקבלה של התוכנית
              </Link>
            ) : (
              <Link
                className="flex min-h-11 items-center underline underline-offset-4"
                href="/contact"
              >
                יצירת קשר
              </Link>
            )}
            <Link
              className="flex min-h-11 items-center underline underline-offset-4"
              href="/sekhem-calculator"
            >
              לחישוב תוכנית אחרת
            </Link>
          </section>
        ) : params.from === 'results' && initialProgramId ? (
          <ProfileSekhemCalculator offerings={offerings} initialProgramId={initialProgramId} />
        ) : (
          <SekhemCalculator
            offerings={offerings}
            initialProgramId={initialProgramId}
            showProgramPicker={Boolean(institution && initialProgramId)}
          />
        )}
        <section className="mt-10 space-y-4 leading-7" aria-labelledby="threshold-timing-title">
          <h2 id="threshold-timing-title" className="text-xl font-semibold">
            {alternatives.thresholds.title}
          </h2>
          <p>
            <AdmissionGuidanceText text={alternatives.thresholds.answer} />
          </p>
          <ul className="list-disc space-y-2 ps-5">
            {alternatives.thresholds.details.map((detail) => (
              <li key={detail}>
                <AdmissionGuidanceText text={detail} />
              </li>
            ))}
          </ul>
        </section>
        <section className="mt-10 space-y-4 leading-7" aria-labelledby="bagrut-average-title">
          <h2 id="bagrut-average-title" className="text-xl font-semibold">
            ממוצע הבגרות שלכם לפי כל מוסד
          </h2>
          <p className="text-(--text-body)">
            ממוצע הבגרות מחושב לפי משקל היחידות, וכל מוסד מוסיף בונוסים לפי הכללים שלו. לכן אותן
            בגרויות יכולות לתת ממוצע שונה ממוסד למוסד. כאן מוצג הממוצע לפי המוסד של התוכנית שבחרתם,
            ורק במוסדות שהמחשבון באמת מכסה. אין נוסחה אחת לכולם.
          </p>
          <table
            className="w-full table-fixed text-right text-sm leading-6"
            aria-labelledby="bagrut-average-title"
          >
            <thead>
              <tr className="border-b border-(--border)">
                <th scope="col" className="py-3 pe-2">
                  מוסד
                </th>
              </tr>
            </thead>
            <tbody>
              {coveredAverageSources.map((source) => (
                <tr key={source.id} className="border-b border-(--border)">
                  <th scope="row" className="py-3 pe-2 align-top font-medium">
                    {source.name}
                    {source.id === 'huji' && (
                      <span className="block font-normal">במסלול הרפואה הנתמך</span>
                    )}
                  </th>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-(--text-body)">
            רוצים לשפר ציון בגרות? כאן תמצאו{' '}
            <Link
              href="/bagrut-improvement"
              className="font-semibold text-[#6554b8] underline underline-offset-4"
            >
              איך נרשמים לשיפור בגרות למועד קיץ 2027
            </Link>
            .
          </p>
        </section>
        <section className="mt-10 space-y-4 leading-7" aria-labelledby="sekhem-improvement-title">
          <h2 id="sekhem-improvement-title" className="text-xl font-semibold">
            איך שיפור בפסיכומטרי וארבע יחידות במתמטיקה נכנסים לסכם?
          </h2>
          <p className="text-(--text-body)">
            הסכם מחושב לפי הנוסחה של כל מוסד, מציון הבגרות המשוקלל ומהפסיכומטרי. שיפור בפסיכומטרי
            וציון בארבע יחידות מתמטיקה נכנסים לחישוב רק לפי כללי אותו מוסד, כולל הבונוס שהוא מפרסם.
            מזינים את הציונים כפי שהם בתעודה ואת הציון החדש בפסיכומטרי, ורואים איך הסכם משתנה
            בתוכנית שבחרתם.
          </p>
          <Link
            href="/without-psychometric"
            className="inline-flex min-h-11 items-center underline underline-offset-4"
          >
            מסלולי קבלה ללא פסיכומטרי
          </Link>
          <Link
            href="/programs/ee"
            className="ms-5 inline-flex min-h-11 items-center underline underline-offset-4"
          >
            ספי הקבלה להנדסת חשמל
          </Link>
        </section>
        <section className="mt-10 space-y-7 leading-7" aria-labelledby="sekhem-faq-title">
          <h2 id="sekhem-faq-title" className="sr-only">
            שאלות על מחשבון הסכם
          </h2>
          {faq.map(({ question, answer, link }) => (
            <div key={question}>
              <h2 className="text-xl font-semibold">{question}</h2>
              <p className="mt-2 text-(--text-body)">
                <AdmissionGuidanceText text={answer} />
                {link && (
                  <>
                    {' '}
                    <Link
                      href={link.href}
                      className="inline-flex min-h-11 items-center underline underline-offset-4"
                    >
                      {link.label}
                    </Link>
                    {link.suffix}
                  </>
                )}
              </p>
            </div>
          ))}
        </section>
        <p className="mt-6 leading-7">
          <Link
            className="inline-flex min-h-11 items-center underline underline-offset-4"
            href="/psychometric-two-domain"
            prefetch={false}
          >
            פסיכומטרי דו־תחומי: מה משתנה ומה קורה לציונים קודמים?
          </Link>
          {' · '}
          <Link
            className="inline-flex min-h-11 items-center underline underline-offset-4"
            href="/psychometric-dates"
            prefetch={false}
          >
            מועדי הפסיכומטרי
          </Link>
        </p>
        <p className="mt-4 leading-7">
          כבר לומדים במוסד אחר?{' '}
          <Link
            className="inline-flex min-h-11 items-center underline underline-offset-4"
            href="/transfer"
          >
            כך מתכננים מעבר בין מוסדות לימוד
          </Link>
        </p>
        {!unavailable && (
          <section className="mt-12 space-y-3 leading-7" aria-labelledby="sekhem-example-title">
            <h2 id="sekhem-example-title" className="text-xl font-semibold">
              דוגמה לחישוב סכם במדעי המחשב באוניברסיטת חיפה
            </h2>
            <p>
              נשתמש בציונים שבכפתור ״ערכים לדוגמה״ ובתעודת בגרות משנת 2020. הציון במתמטיקה הוא 92
              בחמש יחידות. אחרי שקלול כל המקצועות והבונוסים, ממוצע הבגרות לפי חיפה הוא 108.87.
            </p>
            <p>
              בפסיכומטרי משנת 2024 התקבלו 140 בכמותי, 130 במילולי ו־135 באנגלית. בדוגמה הזו, אחרי
              המרת הציונים לסולם של חיפה, הבגרות קובעת רבע מהסכם והפסיכומטרי קובע שלושה רבעים.
            </p>
            <p>
              מתקבל <strong>סכם של 718</strong> — 18 נקודות מעל הסף של 700 לשנת תשפ״ז. הציון
              במתמטיקה עומד גם בדרישת החוג לחמש יחידות. עדיין צריך לבדוק את דרישות העברית והאנגלית.
            </p>
          </section>
        )}
      </main>
    </WayPageShell>
  );
}
