import type { Metadata } from 'next';
import Link from 'next/link';
import WayPageShell from '@/components/WayPageShell';
import PsychometricScoreHelp from '@/components/PsychometricScoreHelp';
import { decemberScoreForecast } from '@/lib/psychometricDates';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbLd } from '@/lib/seo/jsonLd';
import { shareCards, socialMetadata } from '@/lib/seo/shareCards';
import { absoluteUrl } from '@/lib/site';

const title = 'לאן אני מתקבל/ת? מחשבון סיכויי קבלה לתואר | MyWay';
const description =
  'מזינים בגרות ופסיכומטרי ורואים באילו תוכניות אתם עומדים בתנאי הקבלה, מה עוד חסר ואיפה יש מסלול נוסף. חינם, בלי הרשמה, מול תנאי הקבלה שהמוסדות מפרסמים.';
const canonical = absoluteUrl('/calculator');
const steps = [
  {
    title: 'מה ללמוד',
    text: 'בוחרים תחום אחד או כמה. לא בטוחים? שאלון קצר יעזור לכם לבחור.',
  },
  {
    title: 'איפה ללמוד',
    text: 'בוחרים אזור וסוג מוסד שמעניינים אתכם, באוניברסיטאות ובמכללות.',
  },
  {
    title: 'הציונים שלי',
    showScoreHelp: true,
    text: 'מזינים ממוצע בגרות או ציונים לפי מקצוע, ופסיכומטרי אם יש לכם. את השקלול לפי המוסד אנחנו עושים בשבילכם.',
  },
  {
    title: 'האפשרויות שלי',
    text: 'רואים איפה אתם עומדים בכל תוכנית, מסננים לפי סוג מוסד ואזור, ועוברים לאתר המוסד בלחיצה.',
  },
];
const generalFaq = [
  {
    question: 'צריך לדעת מה הסכם שלי?',
    answer: [
      { text: 'לא. מזינים את ציוני הבגרות והפסיכומטרי, ו־MyWay עושה את השקלול לפי המוסד בשבילכם.' },
    ],
  },
  {
    question: 'אין לי עדיין פסיכומטרי. אפשר לבדוק?',
    answer: [
      {
        text: 'כן. בתוכניות שתומכות בקבלה לפי בגרות בלבד אפשר לראות תוצאה גם בלי פסיכומטרי. בתוכניות אחרות תראו אילו נתונים חסרים לבדיקה.',
      },
    ],
  },
  {
    question: 'מה ההבדל בין המחשבון הזה למחשבון הסכם?',
    answer: [
      { text: 'כאן בודקים תוכניות שבחרתם ורואים לאן אתם מתקבלים. ' },
      { text: 'מחשבון הסכם', href: '/sekhem-calculator' },
      { text: ' מתמקד בתוכנית אחת ומראה את הסכם שלכם מול הסף שלה.' },
    ],
  },
  {
    question: 'עברתי את הסף. מה הלאה?',
    answer: [
      {
        text: 'בעמוד התוכנית תראו גם מה עוד המוסד מבקש, כמו רמת אנגלית, מתמטיקה או ראיון. בדקו את כל התנאים לפני ההרשמה.',
      },
    ],
  },
  {
    question: 'כמה זה עולה? צריך להירשם?',
    answer: [
      { text: 'הבדיקה חינם ובלי הרשמה. אם תרצו לשמור תוכניות ולעקוב אחריהן, אפשר לפתוח חשבון.' },
    ],
  },
  {
    question: 'מאיפה המידע?',
    answer: [
      {
        text: 'מתנאי הקבלה שהמוסדות מפרסמים. בתוצאות הבדיקה יש קישורים לאתרי המוסדות.',
      },
    ],
  },
];

export const revalidate = 3600;
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical },
  ...socialMetadata(
    { ...shareCards.admission, imagePath: '/calculator/opengraph-image' },
    title,
    description,
    canonical,
  ),
};

export default function CalculatorLandingPage() {
  const forecast = decemberScoreForecast(new Date());
  const faq = [
    ...generalFaq,
    {
      question: 'מתי מתפרסמים ציוני הפסיכומטרי ומה המועד הבא?',
      answer: [
        { text: 'תאריכי הבחינה, סיום ההרשמה ותחזית פרסום הציונים מופיעים בעמוד ' },
        { text: 'מועדי הפסיכומטרי', href: '/psychometric-dates' },
        {
          text: forecast ? `. ציוני מועד דצמבר 2026 צפויים להתפרסם ב־${forecast}, לפי מאל״ו.` : '.',
        },
      ],
    },
  ];
  const breadcrumb = breadcrumbLd([
    { name: 'דף הבית', path: '/' },
    { name: 'מחשבון סיכויי קבלה', path: '/calculator' },
  ]);
  return (
    <WayPageShell contentClassName="pt-24 sm:pt-28">
      <main
        id="main-content"
        dir="rtl"
        className="mx-auto max-w-5xl px-5 pb-20 pt-10 text-right text-[#172445] sm:px-8 sm:pt-14"
      >
        <JsonLd
          data={[
            {
              '@type': 'WebPage',
              '@id': `${canonical}#webpage`,
              name: title,
              url: canonical,
              inLanguage: 'he',
              breadcrumb: { '@id': breadcrumb['@id'] },
            },
            breadcrumb,
            {
              '@type': 'WebApplication',
              '@id': `${canonical}#webapp`,
              name: 'מחשבון סיכויי קבלה לתואר',
              url: canonical,
              applicationCategory: 'EducationalApplication',
              operatingSystem: 'Web',
              inLanguage: 'he',
              isAccessibleForFree: true,
              offers: { '@type': 'Offer', price: 0, priceCurrency: 'ILS' },
              featureList: steps.map(({ title }) => title),
              publisher: { '@id': absoluteUrl('/#organization') },
            },
            {
              '@type': 'FAQPage',
              '@id': `${canonical}#faq`,
              mainEntity: faq.map(({ question, answer }) => ({
                '@type': 'Question',
                name: question,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: answer.map(({ text }) => text).join(''),
                },
              })),
            },
          ]}
        />
        <nav aria-label="פירורי לחם" className="text-sm text-[#52607f]">
          <Link href="/" className="inline-flex min-h-11 items-center underline underline-offset-4">
            דף הבית
          </Link>
          <span aria-hidden="true" className="mx-2">
            ›
          </span>
          <span>מחשבון סיכויי קבלה</span>
        </nav>

        <header className="mt-8 max-w-3xl sm:mt-12">
          <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">
            לאן אני מתקבל/ת עם הציונים שלי?
          </h1>
          <p className="mt-6 text-lg leading-9 text-[#435072]">
            בוחרים תחום, מזינים את ציוני הבגרות ואת הפסיכומטרי, ו־MyWay משווה אותם לתנאי הקבלה
            שהמוסדות פרסמו. בכל תוכנית שיש לנו את נתוני הקבלה שלה מקבלים תשובה ברורה: עומדים בתנאי
            הציון, מתחת לסף, או איזה נתון עוד חסר. מכל תוצאה אפשר לעבור לאתר המוסד ולהתקדם להרשמה.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              href="/app/calculator"
              className="inline-flex min-h-12 items-center rounded-xl bg-[#4765cc] px-6 py-3 font-semibold text-white hover:bg-[#3c57b7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2945cb]"
            >
              בדקו לאן אתם מתקבלים
            </Link>
            <Link
              href="/sekhem-calculator"
              className="inline-flex min-h-11 items-center text-[#34456f] underline underline-offset-4"
            >
              רוצים לבדוק תוכנית אחת לעומק? למחשבון הסכם
            </Link>
          </div>
        </header>

        <section
          id="core-answers"
          aria-labelledby="psychometric-650"
          className="mt-16 scroll-mt-28 space-y-8 rounded-2xl border border-[#dce4f7] bg-white/85 p-6 shadow-sm sm:p-8"
        >
          <div>
            <h2 id="psychometric-650" className="scroll-mt-28 text-2xl font-semibold sm:text-3xl">
              לאן אני יכול להתקבל עם פסיכומטרי <bdi dir="ltr">650</bdi>?
            </h2>
            <p className="mt-3 max-w-3xl leading-8 text-[#435072]">
              עם פסיכומטרי <bdi dir="ltr">650</bdi>, התשובה לשאלה לאן אתם יכולים להתקבל נקבעת יחד עם
              ממוצע הבגרות שלכם. הפסיכומטרי מצטרף לציוני הבגרות ונכנס לסכם לפי הכללים של כל תוכנית,
              ולכן אותו <bdi dir="ltr">650</bdi> נותן תוצאה שונה בכל תוכנית. הזינו את הבגרות ואת
              הפסיכומטרי{' '}
              <Link
                href="/app/calculator"
                className="text-[#365bc8] underline underline-offset-4 hover:text-[#2945cb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2945cb]"
              >
                במחשבון סיכויי הקבלה
              </Link>
              , וראו בכל תוכנית שבחרתם אם אתם עומדים בתנאי הציון.
            </p>
          </div>

          <div className="grid gap-7 border-t border-[#dce4f7] pt-7 md:grid-cols-2">
            <div>
              <h3 id="sekhem-calculator-answer" className="scroll-mt-28 text-xl font-semibold">
                איך מחשבים סכם?
              </h3>
              <p className="mt-2 leading-8 text-[#435072]">
                <Link
                  href="/sekhem-calculator"
                  className="text-[#365bc8] underline underline-offset-4 hover:text-[#2945cb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2945cb]"
                >
                  מחשבון הסכם של <bdi dir="ltr">MyWay</bdi>
                </Link>{' '}
                מחשב את הסכם שלכם לתוכנית אחת ומראה אותו מול הסף שפורסם לה. מזינים את ציוני הבגרות
                ואת הפסיכומטרי, והשקלול נעשה לפי הכללים של המוסד בתוכנית שבחרתם. רוצים לראות בכמה
                תוכניות אתם עומדים בתנאי הציון? בדקו את כולן יחד{' '}
                <Link
                  href="/app/calculator"
                  className="text-[#365bc8] underline underline-offset-4 hover:text-[#2945cb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2945cb]"
                >
                  במחשבון סיכויי הקבלה
                </Link>
                .
              </p>
            </div>

            <div>
              <h3 id="compare-universities" className="scroll-mt-28 text-xl font-semibold">
                איך משווים בין אוניברסיטאות?
              </h3>
              <p className="mt-2 leading-8 text-[#435072]">
                כדי להשוות בין אוניברסיטאות, משווים את תנאי הקבלה של אותו תחום לימוד.{' '}
                <Link
                  href="/programs"
                  className="text-[#365bc8] underline underline-offset-4 hover:text-[#2945cb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2945cb]"
                >
                  בעמודי התחומים
                </Link>{' '}
                תמצאו טבלת השוואה של מסלולי הקבלה והסף של כל תוכנית, בסולם של המוסד שלה. אחר כך
                מזינים את הציונים שלכם{' '}
                <Link
                  href="/app/calculator"
                  className="text-[#365bc8] underline underline-offset-4 hover:text-[#2945cb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2945cb]"
                >
                  במחשבון סיכויי הקבלה
                </Link>{' '}
                ורואים איפה אתם עומדים בכל תוכנית.
              </p>
            </div>

            <div>
              <h3 id="psychology-admission" className="scroll-mt-28 text-xl font-semibold">
                מה תנאי הקבלה לפסיכולוגיה?
              </h3>
              <p className="mt-2 leading-8 text-[#435072]">
                תנאי הקבלה לפסיכולוגיה נקבעים בכל מוסד ובכל מסלול קבלה בנפרד, בסולם של אותו מוסד:
                סכם, ציון התאמה, ציון פסיכומטרי או ממוצע בגרות.{' '}
                <Link
                  href="/programs/psychology"
                  className="text-[#365bc8] underline underline-offset-4 hover:text-[#2945cb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2945cb]"
                >
                  בעמוד הפסיכולוגיה של <bdi dir="ltr">MyWay</bdi>
                </Link>{' '}
                תמצאו טבלת השוואה של המסלולים והספים, ואז תוכלו להזין את הציונים שלכם ולראות איפה
                אתם עומדים.
              </p>
            </div>

            <div>
              <h3 id="cs-admission" className="scroll-mt-28 text-xl font-semibold">
                מה תנאי הקבלה למדעי המחשב?
              </h3>
              <p className="mt-2 leading-8 text-[#435072]">
                תנאי הקבלה למדעי המחשב משתנים בין המוסדות, וכל מוסד מפרסם אותם בסולם שלו: סכם, ציון
                התאמה, ציון מתואם או ממוצע בגרות.{' '}
                <Link
                  href="/programs/cs"
                  className="text-[#365bc8] underline underline-offset-4 hover:text-[#2945cb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2945cb]"
                >
                  בעמוד מדעי המחשב של <bdi dir="ltr">MyWay</bdi>
                </Link>{' '}
                תמצאו טבלת ספים לפי מוסד ומסלול, ואז תוכלו לבדוק{' '}
                <Link
                  href="/app/calculator"
                  className="text-[#365bc8] underline underline-offset-4 hover:text-[#2945cb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2945cb]"
                >
                  במחשבון סיכויי הקבלה
                </Link>{' '}
                אם הציונים שלכם עומדים בתנאי הציון.
              </p>
            </div>

            <div>
              <h3 id="two-domain-psychometric" className="scroll-mt-28 text-xl font-semibold">
                מה זה פסיכומטרי דו־תחומי?
              </h3>
              <p className="mt-2 leading-8 text-[#435072]">
                ממועד דצמבר <bdi dir="ltr">2026</bdi> הבחינה הפסיכומטרית היא דו־תחומית: חשיבה
                מילולית וחשיבה כמותית, במשקל שווה בציון הדו־תחומי, שניתן בסולם{' '}
                <bdi dir="ltr" className="whitespace-nowrap">
                  200–800
                </bdi>
                . האנגלית נבחנת בנפרד בבחינת אמירנט.{' '}
                <Link
                  href="/psychometric-two-domain"
                  className="text-[#365bc8] underline underline-offset-4 hover:text-[#2945cb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2945cb]"
                >
                  בעמוד הפסיכומטרי הדו־תחומי
                </Link>{' '}
                תראו מה השתנה בבחינה ואיזה ציון נחשב בקבלה בכל מוסד, ואז תזינו את הציון שלכם במחשבון
                סיכויי הקבלה.
              </p>
            </div>

            <div>
              <h3 id="psychometric-dates-answer" className="scroll-mt-28 text-xl font-semibold">
                מתי הפסיכומטרי הבא?
              </h3>
              <p className="mt-2 leading-8 text-[#435072]">
                המועד הבא של הבחינה הפסיכומטרית הוא{' '}
                <bdi dir="ltr" className="whitespace-nowrap">
                  18–19.4.2027
                </bdi>
                , וההרשמה אליו נסגרת ב־
                <bdi dir="ltr" className="whitespace-nowrap">
                  10.2.2027
                </bdi>
                . אחריו מתקיימים מועדים ב־
                <bdi dir="ltr" className="whitespace-nowrap">
                  1.7.2027
                </bdi>
                , ב־
                <bdi dir="ltr" className="whitespace-nowrap">
                  6–7.9.2027
                </bdi>{' '}
                וב־
                <bdi dir="ltr" className="whitespace-nowrap">
                  24,26.12.2027
                </bdi>
                .{' '}
                <Link
                  href="/psychometric-dates"
                  className="text-[#365bc8] underline underline-offset-4 hover:text-[#2945cb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2945cb]"
                >
                  בעמוד מועדי הפסיכומטרי
                </Link>{' '}
                תמצאו את כל התאריכים, את מועד סיום ההרשמה לכל מועד ואת המועד הפסיכומטרי שנחשב לכל
                סמסטר, כדי שתבחרו את המועד שמתאים לתוכנית שלכם.
              </p>
            </div>
          </div>

          <div className="border-t border-[#dce4f7] pt-6">
            <h3 className="text-lg font-semibold">כל מה שצריך כדי לבדוק לאן אתם מתקבלים</h3>
            <div className="mt-4 flex flex-wrap gap-3">
              {[
                { label: 'מחשבון סכם', href: '/sekhem-calculator' },
                { label: 'השוואת מוסדות לימוד לפי תחום', href: '/institutions' },
                { label: 'תנאי קבלה לפסיכולוגיה', href: '/programs/psychology' },
                { label: 'תנאי קבלה למדעי המחשב', href: '/programs/cs' },
                { label: 'פסיכומטרי דו־תחומי', href: '/psychometric-two-domain' },
                { label: 'מועדי פסיכומטרי 2027', href: '/psychometric-dates' },
              ].map(({ label, href }) => (
                <Link
                  key={href}
                  href={href}
                  className="inline-flex min-h-11 items-center rounded-xl border border-[#dce4f7] bg-[#f6f8ff] px-4 py-2 text-sm font-medium text-[#172445] hover:border-[#b7c6f2] hover:bg-[#edf2ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2945cb]"
                >
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-20" aria-labelledby="how-it-works">
          <h2 id="how-it-works" className="text-3xl font-semibold">
            איך זה עובד
          </h2>
          <ol className="mt-7 grid gap-4 sm:grid-cols-2">
            {steps.map(({ title, text, showScoreHelp }, index) => (
              <li
                key={title}
                className="rounded-2xl border border-[#dce4f7] bg-white/85 p-6 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#e8edff] font-semibold text-[#365bc8]"
                  >
                    {index + 1}
                  </span>
                  <h3 className="text-xl font-semibold">{title}</h3>
                </div>
                <p className="mt-3 leading-8 text-[#435072]">{text}</p>
                {showScoreHelp && <PsychometricScoreHelp />}
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-20" aria-labelledby="more-than-one-route">
          <h2 id="more-than-one-route" className="text-3xl font-semibold">
            למה לאותו תואר יש כמה דרכים להתקבל
          </h2>
          <p className="mt-5 max-w-3xl leading-8 text-[#435072]">
            באותה תוכנית יכולים להיות כמה מסלולי קבלה, וכל אחד בודק תנאים אחרים. למשל, אוניברסיטת
            חיפה מפרסמת כמה מסלולים למדעי המחשב:
          </p>
          <div className="mt-6 rounded-2xl border border-[#dce4f7] bg-white/85">
            <table className="w-full border-collapse text-right leading-8">
              <thead className="hidden bg-[#edf2ff] text-[#172445] sm:table-header-group">
                <tr>
                  <th scope="col" className="w-1/3 p-4">
                    מסלול
                  </th>
                  <th scope="col" className="p-4">
                    תנאים שפורסמו
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dce4f7] text-[#435072]">
                <tr className="block p-4 sm:table-row sm:p-0">
                  <th
                    scope="row"
                    className="block align-top font-semibold text-[#172445] sm:table-cell sm:p-4"
                  >
                    קבלה לפי סכם
                  </th>
                  <td className="block pt-2 sm:table-cell sm:p-4">
                    סכם 700 ומעלה; טווח המתנה <bdi dir="ltr">680–699</bdi>, שמועבר לדיון בוועדת
                    הקבלה החוגית. בגרות במתמטיקה: 90 ומעלה ב־4 יח״ל או 75 ומעלה ב־5 יח״ל.
                  </td>
                </tr>
                <tr className="block p-4 sm:table-row sm:p-0">
                  <th
                    scope="row"
                    className="block align-top font-semibold text-[#172445] sm:table-cell sm:p-4"
                  >
                    מסלול אופק לקראת תואר, ללא פסיכומטרי, החל מתשפ״ז
                  </th>
                  <td className="block pt-2 sm:table-cell sm:p-4">
                    בגרות מלאה בממוצע משוקלל 105 ומעלה; מתמטיקה 85 ומעלה ב־4 יח״ל או 75 ומעלה ב־5
                    יח״ל; והגשת קורות חיים. הקבלה אינה מובטחת וכפופה לשיקול ועדת הקבלה של החוג. רק
                    אחרי סיום מסלול הקדם הופכים לסטודנטים מן המניין.
                  </td>
                </tr>
                <tr className="block p-4 sm:table-row sm:p-0">
                  <th
                    scope="row"
                    className="block align-top font-semibold text-[#172445] sm:table-cell sm:p-4"
                  >
                    אפיק מעבר מהאוניברסיטה הפתוחה
                  </th>
                  <td className="block pt-2 sm:table-cell sm:p-4">
                    נדרשת בגרות. למעבר לשנה א׳, סמסטר ב׳: שלושה קורסי שנה א׳ בממוצע 80 וציון 70
                    לפחות בכל קורס. למעבר לשנה ב׳: שמונה קורסי שנה א׳ בממוצע 80 וציון 70 לפחות בכל
                    קורס. רשימות הקורסים המלאות מופיעות באתר האוניברסיטה.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-5 max-w-3xl leading-8 text-[#435072]">
            בכל המסלולים נדרשת גם רמת אנגלית טרום בסיסי ומעלה, לפי אמירנט או פרק האנגלית בפסיכומטרי,
            ורמת עברית 120 ומעלה ביעלנט או חלופה שמפרסמת האוניברסיטה. המחשבון אינו בודק את מסלול
            אופק או את אפיק המעבר מהאוניברסיטה הפתוחה. בדקו את כל התנאים באתר האוניברסיטה.
          </p>
        </section>

        <section className="mt-20" aria-labelledby="faq-title">
          <h2 id="faq-title" className="text-3xl font-semibold">
            שאלות נפוצות
          </h2>
          <div className="mt-6 divide-y divide-[#dce4f7] rounded-2xl border border-[#dce4f7] bg-white/85 px-5 sm:px-7">
            {faq.map(({ question, answer }) => (
              <details key={question} className="group">
                <summary className="cursor-pointer list-none py-5 text-lg font-semibold marker:hidden">
                  {question}
                  <span
                    aria-hidden="true"
                    className="float-left mx-2 text-[#365bc8] group-open:rotate-45"
                  >
                    ＋
                  </span>
                </summary>
                <p className="mt-3 max-w-3xl leading-8 text-[#435072]">
                  {answer.map(({ text, href }, index) =>
                    href ? (
                      <Link
                        key={index}
                        href={href}
                        className="inline-flex min-h-11 items-center align-middle underline underline-offset-4"
                      >
                        {text}
                      </Link>
                    ) : (
                      <span key={index}>{text}</span>
                    ),
                  )}
                </p>
              </details>
            ))}
          </div>
        </section>

        <aside className="mt-20 rounded-2xl bg-[#172445] px-6 py-10 text-right text-white sm:px-10">
          <p className="text-2xl font-semibold leading-snug">הציונים שלכם. התואר שלכם.</p>
          <Link
            href="/app/calculator"
            className="mt-5 inline-flex min-h-12 items-center rounded-xl bg-white px-6 py-3 font-semibold text-[#172445] hover:bg-[#edf2ff]"
          >
            בדקו עכשיו לאן אתם מתקבלים
          </Link>
        </aside>
      </main>
    </WayPageShell>
  );
}
