import Link from 'next/link';
import JsonLd from './JsonLd';
import { breadcrumbLd } from '@/lib/seo/jsonLd';
import { absoluteUrl } from '@/lib/site';
import {
  INFORMATION_SYSTEMS_HUB_PATH,
  informationSystemsAnswer,
  informationSystemsCrumbs,
  informationSystemsCtaLinks,
  informationSystemsFaqHeading,
  informationSystemsFaqs,
  informationSystemsMeta,
  informationSystemsTableColumns,
  informationSystemsTableHeading,
  informationSystemsTableRows,
} from '@/data/informationSystemsGuide';

const linkClass =
  'inline-flex min-h-11 min-w-11 items-center font-semibold text-[#6554b8] underline underline-offset-2';

function BidiNumbers({ text }: { text: string }) {
  return text
    .split(/(B\.A\. \/ B\.Sc\.|\d+(?:[.,]\d+)*(?:[–-]\d+(?:[.,]\d+)*)?\+?|(?:B\.A\.|B\.Sc\.))/g)
    .map((part, index) =>
      /^[\dA-Za-z]/.test(part) ? (
        <bdi key={index} dir="ltr" className="whitespace-nowrap">
          {part}
        </bdi>
      ) : (
        part
      ),
    );
}

export const informationSystemsItemListLd = {
  '@type': 'ItemList',
  '@id': absoluteUrl(`${INFORMATION_SYSTEMS_HUB_PATH}#programs`),
  name: informationSystemsTableHeading,
  numberOfItems: informationSystemsTableRows.length,
  itemListElement: informationSystemsTableRows.map((row, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: `${row.institution} – ${row.degree}`,
    url: absoluteUrl(row.href),
  })),
};

export const informationSystemsFaqLd = {
  '@type': 'FAQPage',
  '@id': absoluteUrl(`${INFORMATION_SYSTEMS_HUB_PATH}#faq`),
  mainEntity: informationSystemsFaqs.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
};

export default function InformationSystemsGuide() {
  return (
    <main
      dir="rtl"
      data-page-kind="subject"
      className="mx-auto max-w-6xl px-4 py-8 text-right text-slate-900 sm:px-6"
    >
      <JsonLd
        data={[
          breadcrumbLd(informationSystemsCrumbs),
          informationSystemsItemListLd,
          informationSystemsFaqLd,
        ]}
      />
      <div className="flex flex-col gap-8">
        <nav aria-label="נתיב ניווט">
          <ol className="flex flex-wrap items-center gap-x-2 text-sm text-slate-600">
            {informationSystemsCrumbs.map(({ path, name }, index) => (
              <li key={path} className="flex items-center gap-2">
                {index > 0 && <span aria-hidden="true">›</span>}
                {index === informationSystemsCrumbs.length - 1 ? (
                  <span aria-current="page" className="font-semibold text-slate-900">
                    {name}
                  </span>
                ) : (
                  <Link href={path} className={linkClass}>
                    {name}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-3xl font-black sm:text-4xl">
            {informationSystemsMeta.information_systems.h1}
          </h1>
          <h2 className="mt-5 text-xl font-bold">{informationSystemsAnswer.heading}</h2>
          <p className="mt-3 max-w-3xl leading-7 text-slate-700">
            <BidiNumbers text={informationSystemsAnswer.beforeLink} />
            <Link
              href={informationSystemsAnswer.linkHref}
              className="font-semibold text-[#6554b8] underline underline-offset-2"
            >
              {informationSystemsAnswer.linkLabel}
            </Link>
            <BidiNumbers text={informationSystemsAnswer.afterLink} />
          </p>
        </section>

        <section
          aria-labelledby="infosystems-comparison-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <h2 id="infosystems-comparison-heading" className="text-xl font-bold">
            {informationSystemsTableHeading}
          </h2>
          <table
            aria-labelledby="infosystems-comparison-heading"
            className="mt-5 block w-full text-right text-sm leading-6 lg:table lg:table-fixed"
          >
            <thead className="hidden bg-slate-50 lg:table-header-group">
              <tr>
                {informationSystemsTableColumns.map(({ key, label, width }) => (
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
              {informationSystemsTableRows.map((row) => (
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
                  {informationSystemsTableColumns.slice(1).map(({ key, label }) => (
                    <td
                      key={key}
                      data-label={label}
                      className="block border-t border-slate-100 py-2 before:mb-1 before:block before:text-xs before:font-semibold before:text-slate-600 before:content-[attr(data-label)] lg:table-cell lg:border lg:border-slate-200 lg:p-3 lg:before:hidden"
                    >
                      <BidiNumbers text={row[key]} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {informationSystemsCtaLinks.map(({ href, label }) => (
              <Link key={href} href={href} className={linkClass}>
                {label}
              </Link>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="infosystems-cards-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <h2 id="infosystems-cards-heading" className="text-xl font-bold">
            מוסדות לימוד
          </h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-3">
            {informationSystemsTableRows.map((row) => (
              <li
                key={row.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 p-4"
              >
                <div>
                  <h3 className="font-bold text-slate-900">
                    <Link href={row.href} className={linkClass}>
                      {row.institution}
                    </Link>
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    <BidiNumbers text={row.degree} />
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-700">
                    <BidiNumbers text={row.main} />
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section
          id="faq"
          aria-labelledby="infosystems-faq-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <h2 id="infosystems-faq-heading" className="text-2xl font-bold">
            {informationSystemsFaqHeading}
          </h2>
          <dl className="mt-5 space-y-5">
            {informationSystemsFaqs.map(({ q, a }) => (
              <div key={q}>
                <dt className="font-semibold">{q}</dt>
                <dd className="mt-2 leading-7 text-slate-700">
                  <BidiNumbers text={a} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </main>
  );
}
