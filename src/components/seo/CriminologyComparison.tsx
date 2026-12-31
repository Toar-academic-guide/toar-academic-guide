import Link from 'next/link';
import {
  criminologyAnswerHeading,
  criminologyAnswerLinkLabel,
  criminologyAnswerPrefix,
  criminologyAnswerSuffix,
  criminologyColumns,
  criminologyCtaLinks,
  criminologyFaq,
  criminologyFaqHeading,
  criminologyRows,
  criminologyTableHeading,
} from '@/data/criminologyComparison';
import { absoluteUrl } from '@/lib/site';

const card = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8';
const linkClass =
  'inline-flex min-h-11 items-center font-semibold text-[#6554b8] underline underline-offset-2';

function isolateRanges(text: string) {
  return text.split(/(\d+–\d+(?:\.\d+)?)/).map((part, index) =>
    index % 2 ? (
      <bdi key={index} dir="ltr" className="whitespace-nowrap">
        {part}
      </bdi>
    ) : (
      part
    ),
  );
}

export const criminologySchema = [
  {
    '@type': 'ItemList',
    name: criminologyTableHeading,
    itemListElement: criminologyRows.map(({ institution, href }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: institution,
      ...(href ? { url: absoluteUrl(href) } : {}),
    })),
  },
  {
    '@type': 'FAQPage',
    mainEntity: criminologyFaq.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  },
];

export function CriminologyAnswer() {
  return (
    <div className="mt-4 max-w-3xl">
      <h2 className="text-xl font-bold text-slate-900">{criminologyAnswerHeading}</h2>
      <p className="mt-2 leading-7 text-slate-700">
        {criminologyAnswerPrefix}
        <Link href="/calculator" className={linkClass}>
          {criminologyAnswerLinkLabel}
        </Link>
        {criminologyAnswerSuffix}
      </p>
    </div>
  );
}

export function CriminologyComparison() {
  const valueColumns = criminologyColumns.slice(1);
  return (
    <section aria-labelledby="criminology-comparison" className={card}>
      <h2 id="criminology-comparison" className="text-xl font-bold">
        {criminologyTableHeading}
      </h2>
      <table
        aria-labelledby="criminology-comparison"
        className="mt-5 block w-full text-right text-sm leading-6 md:table md:table-fixed"
      >
        <thead className="hidden bg-slate-50 md:table-header-group">
          <tr>
            {criminologyColumns.map((label, index) => (
              <th
                key={label}
                scope="col"
                className={`border border-slate-200 p-3 text-right ${
                  index === 0 ? 'w-[18%]' : index === 3 ? 'w-[34%]' : 'w-[24%]'
                }`}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="block space-y-4 md:table-row-group md:space-y-0">
          {criminologyRows.map((row) => (
            <tr
              key={row.institution}
              className="block rounded-xl border border-slate-200 px-4 py-2 md:table-row md:border-0"
            >
              <th
                scope="row"
                className="block py-1 text-right text-base md:table-cell md:border md:border-slate-200 md:p-3 md:align-top md:text-sm"
              >
                {row.href ? (
                  <Link href={row.href} className={linkClass}>
                    {row.institution}
                  </Link>
                ) : (
                  row.institution
                )}
              </th>
              {[row.withoutPsychometric, row.withPsychometric, row.otherRequirements].map(
                (value, index) =>
                  value ? (
                    <td
                      key={valueColumns[index]}
                      data-label={valueColumns[index]}
                      className="block border-t border-slate-100 py-2 before:block before:text-xs before:font-semibold before:text-slate-500 before:content-[attr(data-label)] md:table-cell md:border md:border-slate-200 md:p-3 md:align-top md:before:hidden"
                    >
                      {isolateRanges(value)}
                    </td>
                  ) : (
                    <td
                      key={valueColumns[index]}
                      className="hidden md:table-cell md:border md:border-slate-200"
                    />
                  ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-200 pt-4 text-sm">
        {criminologyCtaLinks.map(({ label, href }) => (
          <Link key={href} href={href} className={linkClass}>
            {label}
          </Link>
        ))}
      </div>
    </section>
  );
}

export function CriminologyFaq() {
  return (
    <section className={card}>
      <h2 className="text-xl font-bold">{criminologyFaqHeading}</h2>
      <div className="mt-4 max-w-3xl space-y-5">
        {criminologyFaq.map(({ question, answer }) => (
          <div key={question}>
            <h3 className="font-bold">{question}</h3>
            <p className="mt-1 leading-7 text-slate-700">{isolateRanges(answer)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
