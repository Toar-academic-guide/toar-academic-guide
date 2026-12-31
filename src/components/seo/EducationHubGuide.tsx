import Link from 'next/link';
import { educationHubs, type EducationHub } from '@/data/educationHubs';
import { breadcrumbLd } from '@/lib/seo/jsonLd';
import { absoluteUrl } from '@/lib/site';
import JsonLd from './JsonLd';

const linkClass =
  'inline-flex min-h-11 min-w-11 items-center font-semibold text-[#6554b8] underline underline-offset-4';
const specialEarly = 'חינוך מיוחד בגיל הרך';
const specialEducationPhrase = 'החינוך המיוחד';
const calculatorPhrase = 'למחשבון';
const headings = ['מוסד', 'תואר', 'תעודת הוראה', 'בלי פסיכומטרי', 'עם פסיכומטרי', 'עוד תנאים'];

function Text({
  text,
  linkSpecialEarly = false,
  linkSpecialEducation = false,
  linkCalculator = false,
}: {
  text: string;
  linkSpecialEarly?: boolean;
  linkSpecialEducation?: boolean;
  linkCalculator?: boolean;
}) {
  return text
    .split(/(\(B\.Ed\.\)|B\.Ed\.|B\.A\.|\d+–\d+|חינוך מיוחד בגיל הרך|החינוך המיוחד|למחשבון)/)
    .map((part, index) => {
      if (index % 2 === 0) return part;
      if (part === specialEarly)
        return linkSpecialEarly ? (
          <Link key={index} className={linkClass} href="/programs/special_early_childhood">
            {part}
          </Link>
        ) : (
          part
        );
      if (part === specialEducationPhrase)
        return linkSpecialEducation ? (
          <Link key={index} className={linkClass} href="/programs/special_education">
            {part}
          </Link>
        ) : (
          part
        );
      if (part === calculatorPhrase)
        return linkCalculator ? (
          <Link key={index} className={linkClass} href="/calculator">
            {part}
          </Link>
        ) : (
          part
        );
      return (
        <bdi key={index} dir="ltr">
          {part}
        </bdi>
      );
    });
}

type Props = { id: string; guide: EducationHub };

export function EducationHubIntro({ id, guide }: Props) {
  const itemListRows = guide.includeAllRowsInItemList
    ? guide.rows
    : guide.rows.filter((row) => row.programId);
  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd([
            { name: 'דף הבית', path: '/' },
            { name: 'חינוך והוראה', path: '/programs/education' },
            { name: guide.heading, path: `/programs/${id}` },
          ]),
          {
            '@type': 'ItemList',
            itemListElement: itemListRows.map((row, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: `${row.institution} – ${guide.subject}`,
              ...(row.programId ? { url: absoluteUrl(`/programs/${row.programId}`) } : {}),
            })),
          },
          {
            '@type': 'FAQPage',
            mainEntity: guide.faq.map(([question, answer]) => ({
              '@type': 'Question',
              name: question,
              acceptedAnswer: { '@type': 'Answer', text: answer },
            })),
          },
        ]}
      />
      <h1 className="text-3xl font-bold text-balance">
        <Text text={guide.heading} />
      </h1>
      <h2 className="mt-6 text-xl font-bold">{guide.question}</h2>
      <p className="mt-2 max-w-3xl text-lg leading-8 text-slate-700">
        <Text text={guide.answer} linkCalculator />
      </p>
      <h2 id="education-admissions" className="mt-8 mb-4 text-xl font-bold">
        {guide.tableTitle}
      </h2>
      <table
        aria-labelledby="education-admissions"
        className="mb-8 block w-full text-right text-sm leading-6 lg:table lg:table-fixed"
      >
        <thead className="sr-only bg-slate-100 lg:not-sr-only lg:table-header-group">
          <tr>
            {headings.map((label) => (
              <th
                key={label}
                scope="col"
                className="p-3 text-right first:w-[15%] nth-2:w-[11%] last:w-[22%]"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="block space-y-4 lg:table-row-group lg:space-y-0">
          {guide.rows.map((row) => (
            <tr
              key={row.institution}
              className="block rounded-xl border border-slate-200 bg-white px-4 py-2 lg:table-row lg:rounded-none lg:border-x-0 lg:even:bg-slate-50"
            >
              <th
                scope="row"
                className="block py-2 text-right text-base lg:table-cell lg:p-3 lg:align-middle"
              >
                {row.programId ? (
                  <Link className={linkClass} href={`/programs/${row.programId}`}>
                    {row.institution}
                  </Link>
                ) : (
                  row.institution
                )}
              </th>
              {[row.degree, row.certificate, row.bagrut, row.combined, row.other].map((value, i) =>
                value ? (
                  <td
                    key={headings[i + 1]}
                    className="grid grid-cols-[7rem_1fr] gap-2 border-t border-slate-100 py-2 lg:table-cell lg:p-3 lg:align-middle"
                  >
                    <span aria-hidden="true" className="font-semibold text-slate-600 lg:hidden">
                      {headings[i + 1]}
                    </span>
                    <span>
                      <Text text={value} />
                    </span>
                  </td>
                ) : (
                  <td key={headings[i + 1]} />
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

export function EducationHubFooter({ id, guide }: Props) {
  const isSpecialEarly = id === 'special_early_childhood';
  const relatedLinks: [string, string][] = guide.relatedLinks ?? [
    ['/programs/education', 'כל מסלולי החינוך וההוראה'],
    ...(id !== 'non_formal_education'
      ? ([['/programs/special_early_childhood', specialEarly]] as [string, string][])
      : []),
    ...[...educationHubs]
      .filter(([slug]) => slug !== id && slug !== 'special_early_childhood')
      .map(([slug, hub]): [string, string] => [`/programs/${slug}`, hub.subject]),
    ['/without-psychometric', 'תארים בלי פסיכומטרי'],
  ];

  return (
    <>
      <section className="mt-8 max-w-3xl">
        <h2 className="text-xl font-bold">שאלות נפוצות על לימודי {guide.subject}</h2>
        {guide.faq.map(([question, answer]) => (
          <div key={question} className="mt-5">
            <h3 className="text-lg font-semibold">
              <Text text={question} />
            </h3>
            <p className="mt-1 leading-7 text-slate-700">
              <Text
                text={answer}
                linkSpecialEarly={!isSpecialEarly}
                linkSpecialEducation={isSpecialEarly}
              />
            </p>
          </div>
        ))}
      </section>
      <nav className="mt-8" aria-labelledby="education-related">
        <h2 id="education-related" className="text-xl font-bold">
          מסלולים קרובים
        </h2>
        <div className="mt-2 flex flex-wrap gap-x-6">
          {relatedLinks.map(([href, label]) => (
            <Link key={href} className={linkClass} href={href}>
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
