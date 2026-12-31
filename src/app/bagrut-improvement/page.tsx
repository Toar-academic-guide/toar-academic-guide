import type { Metadata } from 'next';
import Link from 'next/link';
import WayPageShell from '@/components/WayPageShell';
import JsonLd from '@/components/seo/JsonLd';
import { siteShareImage } from '@/lib/seo/shareCards';
import { absoluteUrl, SITE_NAME } from '@/lib/site';

const path = '/bagrut-improvement';
const canonical = absoluteUrl(path);
const pageTitle = 'שיפור ציון בגרות 2027: איך נרשמים ומשפרים ציונים | MyWay';
const ogTitle = 'שיפור ציון בגרות 2027: איך נרשמים ומשפרים ציונים';
const description =
  'רוצים לשפר ציון בגרות? כך נרשמים נבחני משנה דרך בית הספר או כנבחנים אקסטרנים למועד קיץ 2027, מהו הציון הסופי בשיפור, ומתי בחינת האנגלית בעל פה.';

const h1 = 'שיפור ציון בגרות: איך נרשמים למועד קיץ 2027?';

const answerBeforeLink =
  'רוצים לשפר ציון בגרות? אם סיימתם 12 שנות לימוד וניגשתם לפחות לבחינת בגרות חיצונית אחת, אתם נבחני משנה, ויכולים להמשיך להיבחן דרך בית הספר שבו סיימתם כדי לשפר את ציוניכם. אפשר לפתוח תיק נבחן אקסטרני, ולמועד הקיץ פותחים אותו בין 1.2 ל־20.3. אצל נבחני משנה ציון הבחינה הוא הציון הסופי בשאלון. בדקו ב';
const answerLinkLabel = 'מחשבון הסכם';
const answerAfterLink = ' איך הציון החדש משנה את הסכם.';

const sections = [
  {
    id: 'eligibility',
    heading: 'מי יכול לשפר ציון בגרות?',
    paragraphs: [
      'נבחן משנה הוא מי שסיים 12 שנות לימוד מלאות בבית ספר תיכון, ובמהלך לימודיו ניגש לבחינת בגרות חיצונית אחת לפחות. אם אתם נבחני משנה, אתם יכולים להמשיך להיבחן דרך בית הספר שלכם כדי להשלים את הלימודים או לשפר את הציונים. אפשר גם לפתוח תיק נבחן אקסטרני ולהיבחן בבחינות בגרות כדי לשפר ציונים או להוסיף יחידות לימוד.',
    ],
  },
  {
    id: 'registration',
    heading: 'איך נרשמים לשיפור בגרות למועד קיץ 2027?',
    paragraphs: [
      'נבחני משנה נרשמים ונבחנים בבית הספר שבו סיימו את לימודיהם.',
      'בוחרים במסלול האקסטרני? פותחים פנייה אישית, של הנבחן עצמו, במוקד הנבחנים האקסטרנים, עם תעודת זהות של משרד הפנים. לבחינות במועד הקיץ פותחים את התיק בין 1.2 ל־20.3, ולנבחנים בחו״ל עד 15.3, למועד הקיץ בלבד. תיק הנבחן תקף לשבע שנים.',
      'לפתיחת התיק מצרפים תעודה מזהה, את טופס ״שאלון למועמד לבחינות חיצוניות״ שהמוקד שולח למייל, וסריקה של תמונת פספורט. לצד פתיחת התיק מסדירים גם את הרישום לבחינות.',
      'מועד הקיץ נערך במאי–יולי, בכל המקצועות ובכל השאלונים.',
    ],
  },
  {
    id: 'final-score',
    heading: 'מה הציון הסופי כשמשפרים בגרות?',
    paragraphs: [
      'נבחני משנה נבחנים בתנאים דומים לנבחנים אקסטרניים: הציון הסופי אינו כולל ציון הגשה, וציון הבחינה הוא הציון הסופי בשאלון. כשהציון החדש מופיע בתעודה, הזינו אותו במחשבון הסכם וראו איך הוא משנה את הסכם בתוכנית שבחרתם.',
    ],
  },
  {
    id: 'english-oral',
    heading: 'בחינת האנגלית בעל פה בקיץ 2027: COBE ו־BOOST',
    paragraphs: [
      'באנגלית, בחינת השפה הדבורה ל־4 ול־5 יחידות היא COBE, בחינה ממוחשבת בשלושה חלקים: תגובה אישית (25 נקודות), הצגת פרויקט (25 נקודות) ותגובה לקטע שמע־חזותי (50 נקודות). ל־3 יחידות הבחינה היא BOOST. מספרי השאלונים: 016486 ל־4 יחידות, 016586 ל־5 יחידות ו־016387 ל־BOOST.',
      'מועדי COBE ו־BOOST למועד קיץ תשפ״ז: 25.2.2027, 1–3.3.2027 ו־8.3.2027. מועד ב׳: 6.7.2027.',
    ],
  },
] as const;

const faq = [
  {
    question: 'איך נרשמים לשיפור ציון בגרות?',
    answer:
      'אם אתם נבחני משנה, אתם נרשמים ונבחנים בבית הספר שבו סיימתם ללמוד. אפשר גם לפתוח תיק נבחן אקסטרני בפנייה אישית, עם תעודת זהות של משרד הפנים. לבחינות במועד הקיץ פותחים את התיק בין 1.2 ל־20.3, והתיק תקף לשבע שנים.',
  },
  {
    question: 'מה הציון הסופי כשמשפרים ציון בגרות?',
    answer:
      'אצל נבחני משנה הציון הסופי אינו כולל ציון הגשה, וציון הבחינה הוא הציון הסופי בשאלון. הזינו את הציון שמופיע בתעודה במחשבון הסכם, וראו איך הוא משפיע על הסכם בתוכנית שבחרתם.',
  },
  {
    question: 'מתי נבחנים באנגלית בעל פה בקיץ 2027?',
    answer:
      'מועדי COBE ו־BOOST למועד קיץ תשפ״ז הם 25.2.2027, 1–3.3.2027 ו־8.3.2027, ומועד ב׳ הוא 6.7.2027. ל־4 ול־5 יחידות הבחינה היא COBE, ול־3 יחידות היא BOOST.',
  },
] as const;

const relatedLinks = [
  { href: '/sekhem-calculator', label: 'בדיקת סכם עם ציון הבגרות החדש' },
  { href: '/without-psychometric', label: 'קבלה ללימודים ללא פסיכומטרי' },
  { href: '/programs/prep', label: 'מכינות קדם־אקדמיות' },
] as const;

const linkClass =
  'inline-flex min-h-11 items-center font-semibold text-[#6554b8] underline underline-offset-2';

function BidiText({ text }: { text: string }) {
  return text.split(/(\d+(?:[.,]\d+)*(?:[–-]\d+(?:[.,]\d+)*)?|COBE|BOOST)/g).map((part, index) =>
    /^(?:\d|COBE$|BOOST$)/.test(part) ? (
      <bdi key={index} dir="ltr" className="whitespace-nowrap">
        {part}
      </bdi>
    ) : (
      part
    ),
  );
}

const structuredData = [
  {
    '@type': 'WebPage',
    '@id': `${canonical}#webpage`,
    url: canonical,
    name: ogTitle,
    description,
    inLanguage: 'he-IL',
    isPartOf: {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: absoluteUrl('/'),
    },
  },
  {
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'דף הבית',
        item: absoluteUrl('/'),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'שיפור ציון בגרות',
        item: canonical,
      },
    ],
  },
  {
    '@type': 'FAQPage',
    mainEntity: faq.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: answer,
      },
    })),
  },
];

export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description,
  alternates: { canonical },
  openGraph: {
    title: ogTitle,
    description,
    url: canonical,
    type: 'website',
    locale: 'he_IL',
    siteName: SITE_NAME,
    images: [siteShareImage],
  },
  twitter: {
    card: 'summary_large_image',
    title: ogTitle,
    description,
    images: [siteShareImage],
  },
};

export default function BagrutImprovementPage() {
  return (
    <WayPageShell>
      <JsonLd data={structuredData} />
      <main
        id="main-content"
        dir="rtl"
        className="mx-auto max-w-4xl px-4 py-10 text-right text-slate-900 sm:px-6"
      >
        <article className="flex flex-col gap-8">
          <nav
            aria-label="מיקום באתר"
            className="flex flex-wrap items-center gap-3 text-sm font-semibold text-slate-600"
          >
            <Link className="inline-flex min-h-11 min-w-11 items-center" href="/">
              דף הבית
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">שיפור ציון בגרות</span>
          </nav>

          <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-sm font-semibold text-cyan-700">בגרויות וקבלה</p>
            <h1 className="mt-2 text-3xl font-black sm:text-4xl">
              <BidiText text={h1} />
            </h1>
            <p className="mt-4 max-w-3xl leading-7 text-slate-700">
              <BidiText text={answerBeforeLink} />
              <Link
                href="/sekhem-calculator"
                className="font-semibold text-[#6554b8] underline underline-offset-2"
              >
                {answerLinkLabel}
              </Link>
              <BidiText text={answerAfterLink} />
            </p>
          </header>

          {sections.map((section) => (
            <section
              key={section.id}
              aria-labelledby={`bagrut-${section.id}`}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
            >
              <h2 id={`bagrut-${section.id}`} className="text-xl font-bold">
                <BidiText text={section.heading} />
              </h2>
              <div className="mt-3 max-w-3xl space-y-4 leading-7 text-slate-700">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>
                    <BidiText text={paragraph} />
                  </p>
                ))}
              </div>
            </section>
          ))}

          <section
            id="faq"
            aria-labelledby="bagrut-faq-heading"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <h2 id="bagrut-faq-heading" className="text-2xl font-bold">
              שאלות נפוצות על שיפור ציון בגרות
            </h2>
            <dl className="mt-5 space-y-5">
              {faq.map((item) => (
                <div key={item.question}>
                  <dt className="font-semibold">
                    <BidiText text={item.question} />
                  </dt>
                  <dd className="mt-2 max-w-3xl leading-7 text-slate-700">
                    <BidiText text={item.answer} />
                  </dd>
                </div>
              ))}
            </dl>
            <nav
              aria-label="קישורים שימושיים"
              className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-200 pt-4 text-sm"
            >
              {relatedLinks.map(({ href, label }) => (
                <Link key={href} href={href} className={linkClass}>
                  {label}
                </Link>
              ))}
            </nav>
          </section>
        </article>
      </main>
    </WayPageShell>
  );
}
