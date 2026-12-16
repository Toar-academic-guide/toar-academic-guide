import Link from 'next/link';

const groups = [
  {
    heading: 'גן ילדים',
    links: [
      ['early_childhood', 'חינוך לגיל הרך'],
      ['special_early_childhood', 'חינוך מיוחד בגיל הרך'],
    ],
  },
  {
    heading: 'בית הספר',
    links: [
      ['primary_education', 'הוראה ביסודי'],
      ['secondary_education', 'הוראה בעל-יסודי'],
    ],
  },
  { heading: 'חינוך מיוחד', links: [['special_education', 'חינוך מיוחד (B.Ed. ו-B.A.)']] },
  { heading: 'מחוץ לכיתה', links: [['non_formal_education', 'חינוך בלתי פורמלי וקידום נוער']] },
  {
    heading: 'הוראת מקצוע',
    links: [
      ['english_teaching', 'הוראת אנגלית'],
      ['art_teaching', 'אמנות והוראת אמנות'],
      ['art_education', 'חינוך לאמנות'],
    ],
  },
];

const linkStyle =
  'inline-flex min-h-11 items-center font-semibold text-[#6554b8] underline underline-offset-4';

export function EducationBackLink({ id }: { id: string }) {
  if (!groups.some(({ links }) => links.some(([slug]) => slug === id))) return null;
  return (
    <Link className={linkStyle} href="/programs/education">
      כל מסלולי החינוך וההוראה
    </Link>
  );
}

function Degrees({ text }: { text: string }) {
  return text.split(/(B\.Ed\.|B\.A\.)/).map((part, index) =>
    index % 2 ? (
      <bdi key={index} dir="ltr">
        {part}
      </bdi>
    ) : (
      part
    ),
  );
}

export function EducationIntro() {
  return (
    <>
      <h1 className="text-3xl font-black sm:text-4xl">
        לימודי חינוך והוראה:{' '}
        <span className="whitespace-nowrap">
          <Degrees text="B.Ed. ו-B.A." />
        </span>
      </h1>
      <h2 className="mt-6 text-xl font-bold">
        מה זה תואר <bdi dir="ltr">B.Ed.</bdi>?
      </h2>
      <p className="mt-2 max-w-3xl leading-7 text-slate-700">
        <Degrees text="B.Ed. הוא תואר ראשון בחינוך והוראה שנלמד במכללות האקדמיות לחינוך. במסלולי ההוראה תקבלו גם תעודת הוראה. תוכלו לבחור לעבוד עם ילדים בגיל הגן, בבית הספר היסודי או בתיכון, או להתמחות בחינוך מיוחד. באוניברסיטאות לומדים לרוב לתואר B.A. בחינוך, ואת תעודת ההוראה אפשר ללמוד לצד התואר או אחריו." />
      </p>
    </>
  );
}

export function EducationTracks() {
  return (
    <nav
      aria-labelledby="education-tracks"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <h2 id="education-tracks" className="text-xl font-bold">
        בחרו מסלול לפי גיל
      </h2>
      <div className="mt-3 divide-y divide-slate-200">
        {groups.map(({ heading, links }) => (
          <div key={heading} className="py-3 sm:grid sm:grid-cols-[9rem_1fr] sm:items-baseline">
            <h3 className="font-bold">{heading}</h3>
            <div className="flex flex-wrap gap-x-6">
              {links.map(([slug, label]) => (
                <Link key={slug} className={linkStyle} href={`/programs/${slug}`}>
                  <span>
                    <Degrees text={label} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </nav>
  );
}

const faq = [
  [
    'מה ההבדל בין B.Ed. ל-B.A. בחינוך?',
    'במסלולי הוראה לתואר B.Ed. משלבים לימודים אקדמיים עם התנסות בהוראה ומקבלים גם תעודת הוראה. בתואר B.A. בחינוך לומדים לתעודת הוראה בנפרד, לצד התואר או אחריו.',
  ],
  [
    'אפשר ללמוד הוראה בלי פסיכומטרי?',
    'כן. למשל, במסלול לגיל הרך תוכלו להגיש מועמדות על סמך ממוצע בגרות של 85 ומעלה בבית ברל או 92 ומעלה בדוד ילין. בחלק מהמסלולים תצטרכו לעבור גם ראיון או ועדת קבלה.',
  ],
  [
    'איך בוחרים מסלול הוראה?',
    'חשבו עם אילו גילאים תרצו לעבוד ומה תרצו ללמד. אם אתם מתלבטים בין מסלולים, השוו את תנאי הקבלה ובדקו באילו כיתות או גנים תתנסו בהוראה במהלך התואר.',
  ],
];

export const educationFaqLd = {
  '@type': 'FAQPage',
  mainEntity: faq.map(([name, text]) => ({
    '@type': 'Question',
    name,
    acceptedAnswer: { '@type': 'Answer', text },
  })),
};

export function EducationFaq() {
  return (
    <section
      aria-labelledby="education-faq"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <h2 id="education-faq" className="text-xl font-bold">
        שאלות נפוצות על לימודי הוראה
      </h2>
      {faq.map(([question, answer]) => (
        <div className="mt-5" key={question}>
          <h3 className="font-bold">
            <Degrees text={question} />
          </h3>
          <p className="mt-1 max-w-3xl leading-7 text-slate-700">
            <Degrees text={answer} />
          </p>
        </div>
      ))}
      <Link className={`mt-3 ${linkStyle}`} href="/without-psychometric">
        תארים בלי פסיכומטרי
      </Link>
    </section>
  );
}
