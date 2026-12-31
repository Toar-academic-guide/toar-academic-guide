import Link from 'next/link';
import {
  ARCHITECTURE_HUB_PATH,
  architectureAnswer,
  architectureFaq,
  architectureFaqHeading,
  architectureTableHeading,
  architectureTableRows,
} from '@/data/architectureGuide';
import { absoluteUrl } from '@/lib/site';

const linkClass =
  'inline-flex min-h-11 min-w-11 items-center font-semibold text-[#6554b8] underline underline-offset-2';

const columns = [
  { key: 'institution', label: 'מוסד', width: 'w-[20%]' },
  { key: 'admissionRoute', label: 'מסלול קבלה', width: 'w-[38%]' },
  { key: 'screening', label: 'מבחן מיון/ראיון', width: 'w-[24%]' },
  { key: 'dates', label: 'מועדים', width: 'w-[18%]' },
] as const;

function ArchitectureText({ text }: { text: string }) {
  return text.split(/(B\.Arch|\d+(?:[.,]\d+)*(?:[–-]\d+(?:[.,]\d+)*)?%?)/g).map((part, index) =>
    /^[\dA-Za-z]/.test(part) ? (
      <bdi key={index} dir="ltr" className="whitespace-nowrap">
        {part}
      </bdi>
    ) : (
      part
    ),
  );
}

export const architectureFaqLd = {
  '@type': 'FAQPage',
  '@id': absoluteUrl(`${ARCHITECTURE_HUB_PATH}#faq`),
  mainEntity: architectureFaq.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer },
  })),
};

export function ArchitectureAnswer() {
  return (
    <div className="mt-4 max-w-3xl">
      <h2 className="text-xl font-bold text-slate-900">{architectureAnswer.heading}</h2>
      <p className="mt-2 leading-7 text-slate-700">
        <ArchitectureText text={architectureAnswer.body} />
      </p>
    </div>
  );
}

export function ArchitectureComparisonTable() {
  return (
    <section
      aria-labelledby="architecture-comparison-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
    >
      <h2 id="architecture-comparison-heading" className="text-xl font-bold">
        {architectureTableHeading}
      </h2>
      <table
        aria-labelledby="architecture-comparison-heading"
        className="mt-5 block w-full text-right text-sm leading-6 lg:table lg:table-fixed"
      >
        <thead className="hidden bg-slate-50 lg:table-header-group">
          <tr>
            {columns.map(({ key, label, width }) => (
              <th
                key={key}
                scope="col"
                className={`${width} border border-slate-200 p-3 text-right font-semibold`}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="block space-y-4 lg:table-row-group lg:space-y-0">
          {architectureTableRows.map((row) => (
            <tr
              key={row.id}
              className="block rounded-xl border border-slate-200 px-4 py-2 lg:table-row lg:rounded-none lg:border-0 lg:p-0 lg:align-top"
            >
              <th
                scope="row"
                className="block py-2 text-right text-base lg:table-cell lg:border lg:border-slate-200 lg:p-3 lg:text-sm"
              >
                <Link href={row.href} className={linkClass}>
                  {row.institution}
                </Link>
              </th>
              {columns.slice(1).map(({ key, label }) => (
                <td
                  key={key}
                  data-label={label}
                  className="block border-t border-slate-100 py-2 before:mb-1 before:block before:text-xs before:font-semibold before:text-slate-600 before:content-[attr(data-label)] lg:table-cell lg:border lg:border-slate-200 lg:p-3 lg:before:hidden"
                >
                  <ArchitectureText text={row[key]} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function ArchitectureFaq() {
  return (
    <section id="faq" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-2xl font-bold">{architectureFaqHeading}</h2>
      <dl className="mt-5 space-y-5">
        {architectureFaq.map(({ question, answer }) => (
          <div key={question}>
            <dt className="font-semibold">{question}</dt>
            <dd className="mt-2 leading-7 text-slate-700">
              <ArchitectureText text={answer} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
