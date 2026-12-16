import Link from 'next/link';
import ProgramName from '@/components/ProgramName';
import {
  economicsAnswer,
  economicsCheckedAt,
  economicsComparison,
  economicsFaq,
  economicsTitle,
} from '@/data/economicsComparison';
import type {
  PublicProgramPageData,
  getPublicProgramRequirementSources,
} from '@/lib/publicCataloguePages';
import { absoluteUrl, SITE_NAME } from '@/lib/site';

const card = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8';
const link =
  'inline-flex min-h-11 items-center font-semibold text-[#6554b8] underline underline-offset-2';
const columns = ['סכם / ציון התאמה', 'בגרות בלבד', 'פסיכומטרי בלבד', 'מתמטיקה'];

export const economicsSchema = [
  {
    '@type': 'WebPage',
    url: absoluteUrl('/programs/economics'),
    name: `${economicsTitle} | ${SITE_NAME}`,
    dateModified: economicsCheckedAt,
  },
  {
    '@type': 'FAQPage',
    mainEntity: economicsFaq.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  },
];

function WithCalculatorLink({ text }: { text: string }) {
  const [before, prefix, after] = text.split(/(וב|ל)מחשבון הסכם/);
  if (!after) return text;
  return (
    <>
      <ProgramName name={before} />
      <span className="whitespace-nowrap">
        {prefix}
        <Link href="/sekhem-calculator" className={link}>
          מחשבון הסכם
        </Link>
      </span>
      {after}
    </>
  );
}

export function EconomicsAnswer() {
  return (
    <p className="mt-4 max-w-3xl leading-7 text-slate-700">
      <WithCalculatorLink text={economicsAnswer} />
    </p>
  );
}

export function EconomicsComparison({
  data,
  sources,
}: {
  data: PublicProgramPageData;
  sources: Awaited<ReturnType<typeof getPublicProgramRequirementSources>>;
}) {
  return (
    <section className={card}>
      <h2 className="text-xl font-bold">השוואת תנאי הקבלה לכלכלה</h2>
      <table
        aria-label="השוואת תנאי הקבלה לכלכלה"
        className="mt-5 block w-full text-right text-sm leading-6 md:table md:table-fixed"
      >
        <thead className="hidden bg-slate-50 md:table-header-group">
          <tr>
            {['מוסד', ...columns].map((label) => (
              <th key={label} scope="col" className="border border-slate-200 p-3 last:w-1/4">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="block space-y-4 md:table-row-group md:space-y-0">
          {data.institutions.map(({ id, name }) => {
            const path = data.institutionProgramPaths[id];
            const row = economicsComparison[path];
            // Withhold a summary if its figures are absent from the current card.
            const figures = new Set(sources[id].requirements.join(' ').match(/\d+(?:\.\d+)?/g));
            return (
              <tr
                key={id}
                className="block rounded-xl border border-slate-200 px-4 py-2 md:table-row md:border-0"
              >
                <th
                  scope="row"
                  className="block text-base md:table-cell md:border md:border-slate-200 md:p-3 md:align-top md:text-sm"
                >
                  <Link href={path} className={link}>
                    {name}
                  </Link>
                </th>
                {columns.map((label, index) => {
                  const value = row?.cells[index];
                  if (!value || value.match(/\d+(?:\.\d+)?/g)?.some((n) => !figures.has(n))) {
                    return (
                      <td
                        key={label}
                        className="hidden md:table-cell md:border md:border-slate-200"
                      />
                    );
                  }
                  return (
                    <td
                      key={label}
                      data-label={label}
                      className="block border-t border-slate-100 py-2 before:block before:text-xs before:font-semibold before:text-slate-500 before:content-[attr(data-label)] md:table-cell md:border md:border-slate-200 md:p-3 md:align-top md:before:hidden"
                    >
                      {value.split(/(\d+–\d+)/).map((part, i) =>
                        i % 2 ? (
                          <bdi dir="ltr" className="whitespace-nowrap" key={i}>
                            {part}
                          </bdi>
                        ) : (
                          part
                        ),
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

export function EconomicsFaq() {
  return (
    <section className={card}>
      <h2 className="text-xl font-bold">שאלות נפוצות</h2>
      <dl className="mt-4 space-y-5">
        {economicsFaq.map(({ question, answer }) => (
          <div key={question}>
            <dt className="font-semibold">{question}</dt>
            <dd className="mt-1 leading-7 text-slate-700">
              <WithCalculatorLink text={answer} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function EconomicsLinks({ fromBusiness = false }: { fromBusiness?: boolean }) {
  const links = fromBusiness
    ? [['כלכלה', '/programs/economics']]
    : [
        ['תואר בלי פסיכומטרי', '/without-psychometric'],
        ['חשבונאות', '/programs/accounting'],
        ['מנהל עסקים', '/programs/business'],
        ['בדיקת סיכויי קבלה', '/calculator'],
      ];
  return (
    <section className={card}>
      <h2 className="text-xl font-bold">עוד באותו תחום</h2>
      <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
        {links.map(([label, href]) => (
          <Link key={href} href={href} className={link}>
            {label}
          </Link>
        ))}
      </div>
    </section>
  );
}
