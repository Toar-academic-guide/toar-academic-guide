import Link from 'next/link';
import JsonLd from '@/components/seo/JsonLd';
import {
  FASHION_HUB_LINK_LABEL,
  FASHION_HUB_PATH,
  fashionHubCopy,
  getFashionFaq,
  getFashionTableRows,
  type FashionFaqItem,
} from '@/data/fashionGuide';
import { breadcrumbLd } from '@/lib/seo/jsonLd';
import { absoluteUrl } from '@/lib/site';

const linkClass =
  'inline-flex min-h-11 min-w-11 items-center font-semibold text-[#6554b8] underline underline-offset-2';

const columns = [
  { key: 'institution', label: 'מוסד', width: 'w-[15%]' },
  { key: 'programme', label: 'התוכנית והתואר', width: 'w-[22%]' },
  { key: 'duration', label: 'משך הלימודים', width: 'w-[10%]' },
  { key: 'psychometric', label: 'פסיכומטרי', width: 'w-[13%]' },
  { key: 'stages', label: 'שלבי המיון', width: 'w-[23%]' },
  { key: 'dates', label: 'מועדי תשפ״ח', width: 'w-[17%]' },
] as const;

function FashionText({ text }: { text: string }) {
  return text
    .split(
      /(\([A-Za-z]+(?:\.[A-Za-z]+)*\.?(?: [A-Za-z]+)*\)|\d+(?:[.,]\d+)*(?:[–-]\d+(?:[.,]\d+)*)?|[A-Za-z]+(?:\.[A-Za-z]+)*\.?(?: [A-Za-z]+)*)/g,
    )
    .map((part, index) => {
      if (/^\([A-Za-z]/.test(part)) {
        return (
          <bdi key={index} dir="ltr" className="inline-block max-w-full">
            {part}
          </bdi>
        );
      }
      if (/^[\dA-Za-z]/.test(part)) {
        return (
          <bdi key={index} dir="ltr" className={/^\d/.test(part) ? 'whitespace-nowrap' : undefined}>
            {part}
          </bdi>
        );
      }
      return part;
    });
}

function FaqAnswer({ item }: { item: FashionFaqItem }) {
  if (!item.link) return <FashionText text={item.answer} />;
  const index = item.answer.indexOf(item.link.label);
  if (index === -1) return <FashionText text={item.answer} />;
  const before = item.answer.slice(0, index);
  const after = item.answer.slice(index + item.link.label.length);
  return (
    <>
      <FashionText text={before} />
      <Link
        href={item.link.href}
        className="font-semibold text-[#6554b8] underline underline-offset-2"
      >
        {item.link.label}
      </Link>
      <FashionText text={after} />
    </>
  );
}

export function FashionHubLink() {
  return (
    <Link href={FASHION_HUB_PATH} className={`${linkClass} mt-4`}>
      {FASHION_HUB_LINK_LABEL}
    </Link>
  );
}

export default function FashionGuide({ now = new Date() }: { now?: Date }) {
  const rows = getFashionTableRows(now);
  const faq = getFashionFaq(now);

  const structuredData = [
    breadcrumbLd([
      { name: 'בית', path: '/' },
      { name: 'תחומי לימוד', path: '/programs' },
      { name: fashionHubCopy.heading, path: FASHION_HUB_PATH },
    ]),
    {
      '@type': 'ItemList',
      '@id': absoluteUrl(`${FASHION_HUB_PATH}#programs`),
      name: fashionHubCopy.tableHeading,
      numberOfItems: rows.length,
      itemListElement: rows.map((row, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: row.institution,
        url: absoluteUrl(row.href),
      })),
    },
    {
      '@type': 'FAQPage',
      '@id': absoluteUrl(`${FASHION_HUB_PATH}#faq`),
      mainEntity: faq.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    },
  ];

  return (
    <>
      <JsonLd data={structuredData} />
      <main
        dir="rtl"
        data-page-kind="subject"
        className="mx-auto max-w-6xl px-4 py-10 text-right text-slate-900 sm:px-6"
      >
        <section className="flex flex-col gap-8">
          <nav
            aria-label="מיקום באתר"
            className="flex flex-wrap items-center gap-3 text-sm font-semibold text-slate-600"
          >
            <Link className="inline-flex min-h-11 min-w-11 items-center" href="/">
              בית
            </Link>
            <span aria-hidden="true">/</span>
            <Link className="inline-flex min-h-11 items-center" href="/programs">
              תחומי לימוד
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{fashionHubCopy.heading}</span>
          </nav>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-sm font-semibold text-cyan-700">אמנות ועיצוב</p>
            <h1 className="mt-2 text-3xl font-black sm:text-4xl">{fashionHubCopy.heading}</h1>
            <h2 className="mt-6 text-xl font-bold">{fashionHubCopy.answerHeading}</h2>
            <p className="mt-3 max-w-4xl leading-7 text-slate-700">
              {fashionHubCopy.answerBeforeLink}
              <Link
                href="/calculator"
                className="font-semibold text-[#6554b8] underline underline-offset-2"
              >
                {fashionHubCopy.answerLinkLabel}
              </Link>
              {fashionHubCopy.answerAfterLink}
            </p>
          </div>

          <section
            aria-labelledby="fashion-routes"
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
          >
            <h2 id="fashion-routes" className="text-xl font-bold">
              {fashionHubCopy.tableHeading}
            </h2>
            <table
              aria-labelledby="fashion-routes"
              className="mt-5 block w-full text-right text-sm leading-6 lg:table lg:table-fixed"
            >
              <thead className="hidden bg-slate-50 lg:table-header-group">
                <tr>
                  {columns.map(({ key, label, width }) => (
                    <th
                      key={key}
                      scope="col"
                      className={`${width} border border-slate-200 p-2 text-right font-semibold`}
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="block space-y-4 lg:table-row-group lg:space-y-0">
                {rows.map((row) => (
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
                    {columns.slice(1).map(({ key, label }) => {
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
                          className="block border-t border-slate-100 py-2 lg:table-cell lg:border lg:border-slate-200 lg:p-3"
                        >
                          <span className="mb-1 block text-xs font-semibold text-slate-600 lg:hidden">
                            {label}
                          </span>
                          <FashionText text={value} />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section
            id="faq"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <h2 className="text-2xl font-bold">{fashionHubCopy.faqHeading}</h2>
            <dl className="mt-5 space-y-5">
              {faq.map((item) => (
                <div key={item.question}>
                  <dt className="font-semibold">{item.question}</dt>
                  <dd className="mt-2 leading-7 text-slate-700">
                    <FaqAnswer item={item} />
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-200 pt-4 text-sm">
              {fashionHubCopy.relatedLinks.map(({ href, label }) => (
                <Link key={href} href={href} className={linkClass}>
                  {label}
                </Link>
              ))}
            </div>
          </section>
        </section>
      </main>
    </>
  );
}
