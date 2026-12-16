import Link from 'next/link';
import { politicalScienceCards } from '@/data/politicalScience';
import type { PublicProgramPageData } from '@/lib/publicCataloguePages';
import { absoluteUrl } from '@/lib/site';

const links = [
  ['/without-psychometric', 'תואר בלי פסיכומטרי'],
  ['/programs/law', 'משפטים'],
  ['/programs/economics', 'כלכלה'],
  ['/programs/psychology', 'פסיכולוגיה'],
  ['/programs/sociology', 'סוציולוגיה'],
];

export function politicalScienceList({
  institutions,
  institutionProgramPaths,
}: PublicProgramPageData) {
  return {
    '@type': 'ItemList',
    itemListElement: institutions.map(({ id, name }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      url: absoluteUrl(institutionProgramPaths[id]),
    })),
  };
}

const labels = ['מוסד', 'שם התוכנית', 'בלי פסיכומטרי', 'סכם/פסיכומטרי', 'שנת לימודים'];
const linkStyle =
  'inline-flex min-h-11 items-center font-semibold text-[#6554b8] underline underline-offset-2';

export function PoliticalScienceComparison({
  institutions,
  institutionProgramPaths,
}: PublicProgramPageData) {
  return (
    <section
      aria-labelledby="political-science-comparison"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
    >
      <h2 id="political-science-comparison" className="text-xl font-bold">
        תנאי קבלה לפי מוסד
      </h2>
      <table className="mt-4 w-full text-right text-sm leading-6 lg:table-fixed max-lg:block">
        <thead className="bg-slate-50 max-lg:sr-only">
          <tr>
            {labels.map((label) => (
              <th scope="col" key={label} className="p-3 first:w-[18%] last:w-[13%]">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 max-lg:block">
          {politicalScienceCards().map(
            ({ institutionId, programme, bagrut, combined, cycle }, index) => (
              <tr key={institutionId} className="align-top max-lg:grid max-lg:gap-2 max-lg:py-4">
                <th scope="row" className="lg:px-3 lg:py-1">
                  <Link className={linkStyle} href={institutionProgramPaths[institutionId]}>
                    {institutions[index].name}
                  </Link>
                </th>
                {[programme, bagrut, combined, cycle].map((value, i) => (
                  <td key={labels[i + 1]} className="text-slate-700 max-lg:empty:hidden lg:p-3">
                    {value && (
                      <>
                        {i > 0 && (
                          <span
                            aria-hidden="true"
                            data-label={labels[i + 1]}
                            className="block font-semibold text-slate-900 before:content-[attr(data-label)] lg:hidden"
                          />
                        )}
                        {value.split(/(\d+–\d+(?:\.\d+)?)/).map((part, j) =>
                          j % 2 ? (
                            <bdi dir="ltr" className="whitespace-nowrap" key={j}>
                              {part}
                            </bdi>
                          ) : (
                            part
                          ),
                        )}
                      </>
                    )}
                  </td>
                ))}
              </tr>
            ),
          )}
        </tbody>
      </table>
      <div className="flex flex-wrap items-center gap-x-5 border-t border-slate-200 pt-3 text-sm">
        <strong>עוד באותו תחום</strong>
        {links.map(([href, label]) => (
          <Link key={href} className={linkStyle} href={href}>
            {label}
          </Link>
        ))}
      </div>
    </section>
  );
}
