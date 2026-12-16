import Link from 'next/link';
import type { ReactNode } from 'react';
import ProgramTrackedLink from '@/components/ProgramTrackedLink';
import ThresholdAlertCta from '@/components/ThresholdAlertCta';
import JsonLd from '@/components/seo/JsonLd';
import { ROUTES } from '@/lib/routes';
import { breadcrumbLd } from '@/lib/seo/jsonLd';
import { absoluteUrl } from '@/lib/site';

export const pharmacyTitle = 'לימודי רוקחות: תנאי קבלה ב-2 האוניברסיטאות';

const schools = [
  {
    id: 'huji',
    name: 'האוניברסיטה העברית בירושלים',
    source: 'https://info.huji.ac.il/bachelor/School-Of-Pharmacy',
  },
  {
    id: 'bgu',
    name: 'אוניברסיטת בן-גוריון בנגב',
    source: 'https://www.bgu.ac.il/welcome/ba/catalog/categories/pharmacy/',
  },
];
const path = '/programs/pharmacy';
const structuredData = [
  {
    '@type': 'EducationalOccupationalProgram',
    '@id': absoluteUrl(`${path}#program`),
    url: absoluteUrl(path),
    name: 'רוקחות',
    inLanguage: 'he',
    provider: schools.map(({ id, name }) => ({
      '@type': 'CollegeOrUniversity',
      '@id': absoluteUrl(`/institutions/${id}#institution`),
      url: absoluteUrl(`/institutions/${id}`),
      name,
    })),
    isBasedOn: schools.map(({ source }) => source),
  },
  breadcrumbLd([
    { name: 'בית', path: '/' },
    { name: 'תחומי לימוד', path: '/programs' },
    { name: 'רוקחות', path },
  ]),
];

const card = 'min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6';
const link =
  'inline-flex min-h-11 items-center font-semibold text-[#6554b8] underline underline-offset-4';
const list = 'mt-3 list-disc space-y-3 ps-5 leading-7 text-slate-700 marker:text-[#6554b8]';

export default function PharmacyGuide({
  hasCalculator,
  children,
}: {
  hasCalculator: boolean;
  children: ReactNode;
}) {
  return (
    <>
      <JsonLd data={structuredData} />
      <main
        dir="rtl"
        data-page-kind="subject"
        className="mx-auto max-w-6xl px-4 py-6 text-right text-slate-900 sm:px-6"
      >
        <nav
          aria-label="מיקום באתר"
          className="mb-4 flex items-center gap-3 text-sm font-semibold text-slate-600"
        >
          <Link className="inline-flex min-h-11 min-w-11 items-center" href="/">
            בית
          </Link>
          <span aria-hidden="true">/</span>
          <Link className="inline-flex min-h-11 items-center" href="/programs">
            תחומי לימוד
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">רוקחות</span>
        </nav>
        <h1 className="text-3xl font-black sm:text-4xl">{pharmacyTitle}</h1>
        <p className="mt-4 max-w-3xl leading-7 text-slate-700">
          בישראל אפשר ללמוד לתואר ראשון ברוקחות (פרמציה) בשתי אוניברסיטאות. בבית הספר לרוקחות של
          האוניברסיטה העברית בירושלים לומדים 3.5 שנים (7 סמסטרים) לתואר{' '}
          <bdi dir="ltr">B.Sc.Pharm</bdi> ובשנה הרביעית משלימים סטאז׳ של 6 חודשים. באוניברסיטת
          בן-גוריון בנגב לומדים 4 שנים לתואר <bdi dir="ltr">B.Pharm</bdi> ואחריהן משלימים סטאז׳ של 6
          חודשים. בשני המסלולים הסטאז׳ נדרש לקבלת רישיון רוקח ממשרד הבריאות.
        </p>
        <section className="mt-7">
          <h2 className="text-2xl font-bold">תנאי קבלה</h2>
          <div className="mt-4 grid gap-5 lg:grid-cols-2">
            <article className={card}>
              <h3 className="text-xl font-bold">
                <Link href="/institutions/huji" className={link}>
                  {schools[0].name}
                </Link>
              </h3>
              <ul className={list}>
                <li>
                  סף הקבלה לחוג הוא <strong>22.500</strong>. שקלול הפסיכומטרי והבגרות נעשה ביחס של{' '}
                  <bdi dir="ltr">50%/50%</bdi> או <bdi dir="ltr">70%/30%</bdi>, בהתאמה. אפשר להשתמש
                  בציון רב־תחומי או בציון בדגש כמותי.
                </li>
                <li>
                  קבלה ישירה לפי ממוצע בגרות של <strong>11.30</strong> ומעלה בסולם האוניברסיטה
                  העברית (10.95 לראויים לקידום).
                </li>
                <li>
                  קבלה ישירה עם זכאות לבגרות ופסיכומטרי <strong>725</strong> ומעלה (690 לראויים
                  לקידום).
                </li>
                <li>
                  נדרש ציון 100 לפחות באנגלית. אם למדתם בתיכון בשפה שאינה עברית, נדרש גם ציון 105
                  לפחות בעברית.
                </li>
                <li>נדרשת אזרחות ישראלית או תושבות קבע.</li>
                <li>ההרשמה למסלול החד־חוגי לתשפ״ז נסגרה.</li>
              </ul>
              <details className="mt-4 border-t border-slate-200">
                <summary className="min-h-11 cursor-pointer py-3 font-semibold text-[#6554b8]">
                  מכינה ולימודים קודמים
                </summary>
                <ul className={list}>
                  <li>
                    אפשר לשקלל פסיכומטרי עם ציוני מכינה במסלולי טבע בלבד או עם ציון תואר ראשון,
                    במשקל שווה. קבלה ישירה על סמך תואר אפשרית לבעלי דוקטורט בלבד.
                  </li>
                  <li>
                    אם התחלתם תואר ולא סיימתם אותו, פנו למדור רישום וקבלה לשקלול הציונים עם הבגרות
                    והפסיכומטרי.
                  </li>
                  <li>
                    אם לימודי הרוקחות שלכם בישראל הופסקו בגלל כישלון אקדמי או משמעתי, ועדת ההוראה
                    תדון בבקשה כעבור 3 שנים, ובמקרים חריגים גם קודם לכן.
                  </li>
                </ul>
              </details>
              <div className="[&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center">{children}</div>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                {hasCalculator && (
                  <ProgramTrackedLink
                    event="program_calculator_cta_clicked"
                    programId="pharmacy"
                    institutionId="huji"
                    href={`${ROUTES.calculator}?program=pharmacy`}
                    className="way-button-primary inline-flex min-h-11 items-center px-4 font-semibold"
                  >
                    בדקו סיכויי קבלה לעברית
                  </ProgramTrackedLink>
                )}
                <ProgramTrackedLink
                  event="program_contact_cta_clicked"
                  programId="pharmacy"
                  institutionId="huji"
                  href="/enquiry?program=pharmacy&institution=huji"
                  className={link}
                >
                  קבלו שיחה מהמוסד
                </ProgramTrackedLink>
              </div>
              <ThresholdAlertCta surface="program_page" programId="pharmacy" institutionId="huji" />
            </article>
            <article className={card}>
              <h3 className="text-xl font-bold">
                <Link href="/institutions/bgu" className={link}>
                  {schools[1].name}
                </Link>
              </h3>
              <ul className={list}>
                <li>
                  לזימון למבחן אישיותי ממוחשב נדרשים סכם <strong>660</strong> לפחות וציון{' '}
                  <strong>580</strong> לפחות בפסיכומטרי הרב־תחומי או בנתיב לאקדמיה.
                </li>
                <li>במתמטיקה נדרש ציון 80 לפחות ב־4 יחידות או 60 לפחות ב־5 יחידות.</li>
                <li>באנגלית נדרשת רמת מתקדמים א׳, ובעברית רמה ו׳ למי שנדרשים לכך.</li>
                <li>יש לבחור ברוקחות בעדיפות ראשונה או שנייה בלבד.</li>
                <li>
                  אם עמדתם בדרישות השפה וחסרות לכם עד 20 נקודות בפסיכומטרי ועד 30 נקודות בסכם, ועדת
                  הקבלה של המחלקה תבחן את מועמדותכם על בסיס מקום פנוי. הוועדה דנה גם בחריגים עם ציון
                  70 ומעלה ב־4 יחידות במתמטיקה. עם 3 יחידות אין דיון בחריגים. אם הוועדה תאשר את
                  מועמדותכם, תקבלו זימון למבחן.
                </li>
                <li>
                  אם יש לכם רקע אקדמי, נדרשים גיליון ציונים, פסיכומטרי 550 לפחות וסכם 600 לפחות
                  לדיון במחלקה.
                </li>
                <li>
                  ההרשמה לתשפ״ז נסגרה ב־<bdi dir="ltr">7.9.2026</bdi>. ההרשמה לעתודה הסתיימה ב־
                  <bdi dir="ltr">31.7.2026</bdi>.
                </li>
              </ul>
            </article>
          </div>
        </section>
        <section className={`mt-5 ${card}`}>
          <h2 className="text-xl font-bold">רוקחות בלי פסיכומטרי</h2>
          <p className="mt-2 leading-7 text-slate-700">
            בעברית אפשר להתקבל ישירות עם ממוצע בגרות 11.30 ומעלה, או 10.95 לראויים לקידום.
            בבן-גוריון אפשר להחליף את הפסיכומטרי בנתיב לאקדמיה. בתנאי הקבלה לתשפ״ז לא מופיע מסלול על
            סמך בגרות בלבד.
          </p>
          <Link className={link} href="/without-psychometric">
            למסלולים נוספים בלי פסיכומטרי
          </Link>
        </section>
        <div className="mt-4 flex flex-wrap gap-x-6 text-sm">
          <Link className={link} href="/calculator">
            איך מחשבון סיכויי הקבלה עובד
          </Link>
          <Link className={link} href={ROUTES.assessment}>
            מה מתאים לי?
          </Link>
        </div>
      </main>
    </>
  );
}
