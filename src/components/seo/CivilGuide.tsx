import Link from 'next/link';
import JsonLd from './JsonLd';
import { breadcrumbLd } from '@/lib/seo/jsonLd';
import { absoluteUrl } from '@/lib/site';
import {
  CIVIL_HUB_PATH,
  civilAnswer,
  civilCrumbs,
  civilCtaLinks,
  civilFaqHeading,
  civilFaqs,
  civilMeta,
  civilTableColumns,
  civilTableHeading,
  civilTableRows,
} from '@/data/civilGuide';

const linkClass =
  'inline-flex min-h-11 min-w-11 items-center font-semibold text-[#6554b8] underline underline-offset-2';

function BidiTokens({ text }: { text: string }) {
  return text.split(/(B\.Sc\.|SCE|\d+\+?)/g).map((part, index) =>
    /^[\dA-Za-z]/.test(part) ? (
      <bdi key={index} dir="ltr" className="whitespace-nowrap">
        {part}
      </bdi>
    ) : (
      part
    ),
  );
}

export const civilItemListLd = {
  '@type': 'ItemList',
  '@id': absoluteUrl(`${CIVIL_HUB_PATH}#programs`),
  name: civilTableHeading,
  numberOfItems: civilTableRows.length,
  itemListElement: civilTableRows.map((row, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: `${row.institution} – ${row.program}`,
    ...(row.href ? { url: absoluteUrl(row.href) } : {}),
  })),
};

export const civilFaqLd = {
  '@type': 'FAQPage',
  '@id': absoluteUrl(`${CIVIL_HUB_PATH}#faq`),
  mainEntity: civilFaqs.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer },
  })),
};

export default function CivilGuide() {
  return (
    <main
      dir="rtl"
      data-page-kind="subject"
      className="mx-auto max-w-6xl px-4 py-8 text-right text-slate-900 sm:px-6"
    >
      <JsonLd data={[breadcrumbLd(civilCrumbs), civilItemListLd, civilFaqLd]} />
      <div className="flex flex-col gap-8">
        <nav aria-label="נתיב ניווט">
          <ol className="flex flex-wrap items-center gap-x-2 text-sm text-slate-600">
            {civilCrumbs.map(({ path, name }, index) => (
              <li key={path} className="flex items-center gap-2">
                {index > 0 && <span aria-hidden="true">›</span>}
                {index === civilCrumbs.length - 1 ? (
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
          <h1 className="text-3xl font-black sm:text-4xl">{civilMeta.civil.h1}</h1>
          <h2 className="mt-5 text-xl font-bold">{civilAnswer.heading}</h2>
          <p className="mt-3 max-w-3xl leading-7 text-slate-700">
            {civilAnswer.beforeLink}
            <Link
              href={civilAnswer.linkHref}
              className="font-semibold text-[#6554b8] underline underline-offset-2"
            >
              {civilAnswer.linkLabel}
            </Link>
            {civilAnswer.afterLink}
          </p>
        </section>

        <section
          aria-labelledby="civil-comparison-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <h2 id="civil-comparison-heading" className="text-xl font-bold">
            {civilTableHeading}
          </h2>
          <table
            aria-labelledby="civil-comparison-heading"
            className="mt-5 block w-full text-right text-sm leading-6 lg:table lg:table-fixed"
          >
            <thead className="hidden bg-slate-50 lg:table-header-group">
              <tr>
                {civilTableColumns.map(({ key, label, width }) => (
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
              {civilTableRows.map((row) => (
                <tr
                  key={row.id}
                  className="block rounded-xl border border-slate-200 px-4 py-2 lg:table-row lg:rounded-none lg:border-0 lg:p-0 lg:align-top"
                >
                  <th
                    scope="row"
                    className="block py-2 text-right text-base lg:table-cell lg:border lg:border-slate-200 lg:p-3 lg:text-sm"
                  >
                    {row.href ? (
                      <Link href={row.href} className={linkClass}>
                        {row.institution}
                      </Link>
                    ) : (
                      row.institution
                    )}
                  </th>
                  {civilTableColumns.slice(1).map(({ key, label }) => {
                    const value = row[key];
                    if (!value) {
                      return (
                        <td
                          key={key}
                          className="hidden lg:table-cell lg:border lg:border-slate-200 lg:p-3"
                        />
                      );
                    }
                    return (
                      <td
                        key={key}
                        data-label={label}
                        className="block border-t border-slate-100 py-2 before:mb-1 before:block before:text-xs before:font-semibold before:text-slate-600 before:content-[attr(data-label)] lg:table-cell lg:border lg:border-slate-200 lg:p-3 lg:before:hidden"
                      >
                        <BidiTokens text={value} />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {civilCtaLinks.map(({ href, label }) => (
              <Link key={href} href={href} className={linkClass}>
                {label}
              </Link>
            ))}
          </div>
        </section>

        <section
          id="faq"
          aria-labelledby="civil-faq-heading"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <h2 id="civil-faq-heading" className="text-2xl font-bold">
            {civilFaqHeading}
          </h2>
          <dl className="mt-5 space-y-5">
            {civilFaqs.map(({ question, answer }) => (
              <div key={question}>
                <dt className="font-semibold">{question}</dt>
                <dd className="mt-2 leading-7 text-slate-700">{answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </main>
  );
}
