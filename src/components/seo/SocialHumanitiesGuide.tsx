import Link from 'next/link';
import ProgramName from '@/components/ProgramName';
import JsonLd from '@/components/seo/JsonLd';
import { absoluteUrl } from '@/lib/site';
import { socialHumanitiesRows, type SocialHumanitiesSubject } from '@/lib/seo/socialHumanities';

const headings = ['מוסד', 'שם התוכנית', 'סכם / ציון התאמה', 'בלי פסיכומטרי', 'מסלולים אחרים'];
const related = [
  ['/without-psychometric', 'תואר בלי פסיכומטרי'],
  ['/programs/prep', 'מכינה קדם־אקדמית'],
  ['/programs/sociology', 'סוציולוגיה'],
  ['/programs/political_science', 'מדע המדינה'],
  ['/programs/general_academic', 'לימודים אקדמיים כלליים'],
];
const linkClass =
  'inline-flex min-h-11 items-center font-semibold text-[#6554b8] underline underline-offset-4';

function withRanges(text: string) {
  return text.split(/(\d+[–-]\d+)/).map((part, index) =>
    index % 2 ? (
      <bdi key={index} dir="ltr">
        {part}
      </bdi>
    ) : (
      part
    ),
  );
}

export default function SocialHumanitiesGuide({ subject }: { subject: SocialHumanitiesSubject }) {
  const rows = socialHumanitiesRows(subject);
  return (
    <main
      dir="rtl"
      data-page-kind="subject"
      className="mx-auto max-w-5xl px-4 py-10 text-right sm:px-6"
    >
      <JsonLd
        data={{
          '@type': 'ItemList',
          itemListElement: rows.map(({ institution, path }, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: institution,
            url: absoluteUrl(path),
          })),
        }}
      />
      <h1 className="text-balance text-3xl font-bold sm:text-4xl">
        <ProgramName name="תואר רב תחומי במדעי החברה והרוח (B.A.)" />
      </h1>
      <p className="mt-4 max-w-3xl leading-7 text-slate-700">
        תואר רב תחומי (B.A.) מאפשר לכם ללמוד כמה תחומים במדעי הרוח והחברה ולא רק חוג אחד, ולבחור
        בעצמכם את השילוב שמתאים לתחומי העניין שלכם. לכל מוסד יש תנאי קבלה משלו, ויש מסלולי קבלה על
        סמך ממוצע בגרות, בלי פסיכומטרי. בטבלה תמצאו לכל מוסד את הסכם או ציון ההתאמה, את ממוצע הבגרות
        הנדרש ואת המסלולים האחרים.
      </p>
      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table
          aria-label="תנאי קבלה לתואר רב תחומי לפי מוסד"
          className="block w-full text-right leading-6 [overflow-wrap:anywhere] md:table md:table-fixed"
        >
          <thead className="hidden bg-slate-50 md:table-header-group">
            <tr>
              {headings.map((heading) => (
                <th
                  scope="col"
                  key={heading}
                  className="border-b border-slate-200 px-4 py-3 font-semibold"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="block divide-y divide-slate-200 md:table-row-group">
            {rows.map(({ institution, path, cells }) => (
              <tr key={path} className="block px-5 py-3 align-top md:table-row">
                <th scope="row" className="block text-lg md:table-cell md:p-4 md:text-base">
                  <Link className={linkClass} href={path}>
                    {institution}
                  </Link>
                </th>
                {cells.map((cell, index) => (
                  <td
                    key={headings[index + 1]}
                    data-label={headings[index + 1]}
                    className="block py-2 text-slate-700 before:block before:font-semibold before:text-slate-900 before:content-[attr(data-label)] empty:hidden md:table-cell md:p-4 md:before:hidden md:empty:table-cell"
                  >
                    {index === 0 ? <ProgramName name={cell} /> : withRanges(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <nav aria-label="עוד באותו תחום" className="mt-7">
        <h2 className="text-xl font-bold">עוד באותו תחום</h2>
        <div className="mt-1 flex flex-wrap gap-x-5">
          {related.map(([href, label]) => (
            <Link className={linkClass} href={href} key={href}>
              {label}
            </Link>
          ))}
        </div>
      </nav>
      <Link className={`mt-3 ${linkClass}`} href="/calculator">
        איך מחשבון סיכויי הקבלה עובד
      </Link>
    </main>
  );
}
