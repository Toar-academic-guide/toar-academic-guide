import Link from 'next/link';
import JsonLd from './JsonLd';
import { breadcrumbLd } from '@/lib/seo/jsonLd';
import { absoluteUrl } from '@/lib/site';
import { industrialRows } from '@/data/industrialEngineering';
import {
  getPublicProgramPageData,
  getPublicProgramRequirementSources,
} from '@/lib/publicCataloguePages';
import type { SubjectHub } from '@/lib/publicCatalogueLinks';

const links = [
  ['/without-psychometric', 'תואר בלי פסיכומטרי'],
  ['/programs/engineering', 'כל תחומי ההנדסה'],
  ['/programs/business', 'מנהל עסקים'],
  ['/programs/information_systems', 'מערכות מידע'],
];

const linkStyle =
  'inline-flex min-h-11 min-w-11 items-center font-semibold text-[#6554b8] underline underline-offset-4';

export async function industrialGuide(hub: SubjectHub) {
  const rows = await Promise.all(
    industrialRows(hub.programs).map(async (row) => {
      const data = await getPublicProgramPageData(row.id);
      if (!data?.program.institutionId) throw new Error(`Missing industrial programme ${row.id}`);
      const sources = await getPublicProgramRequirementSources(data);
      return {
        ...row,
        path: '/programs/' + row.id,
        requirements: sources[data.program.institutionId].requirements,
      };
    }),
  );
  const crumbs = [
    { name: 'דף הבית', path: '/' },
    { name: 'הנדסה', path: '/programs/engineering' },
    { name: hub.name, path: '/programs/industrial' },
  ];
  const items = rows.map(({ name, path }, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    url: absoluteUrl(path),
  }));
  return (
    <main
      dir="rtl"
      data-page-kind="subject"
      className="mx-auto max-w-5xl px-4 py-8 text-right sm:px-6"
    >
      <JsonLd data={[breadcrumbLd(crumbs), { '@type': 'ItemList', itemListElement: items }]} />
      <ol aria-label="נתיב ניווט" className="mb-4 flex flex-wrap items-center gap-x-2 text-sm">
        {crumbs.map(({ path, name }, i) => (
          <li key={path} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true">›</span>}
            {i === crumbs.length - 1 ? (
              <span aria-current="page">{name}</span>
            ) : (
              <Link className={linkStyle} href={path}>
                {name}
              </Link>
            )}
          </li>
        ))}
      </ol>
      <h1 className="text-3xl font-black sm:text-4xl">{hub.name}</h1>
      <p className="mt-4 max-w-3xl text-base leading-8 text-slate-700">
        ב־MyWay תמצאו את תנאי הקבלה להנדסת תעשייה וניהול ב־{rows.length} מוסדות, כולל רופין, HIT,
        שנקר ו־SCE. בטכניון סכם הקבלה הראשוני לחורף תשפ״ז הוא 89, בסולם הסכם של הטכניון. בתל אביב סף
        הקבלה לסמסטר א׳ תשפ״ז הוא 667 בציון ההתאמה להנדסה, עם 5 יחידות מתמטיקה בציון 75 לפחות או 4
        יחידות בציון 85 עם בחינת סיווג, ועמידה בתנאי הפיזיקה והפסיכומטרי של התוכנית.
      </p>
      <Link href="/calculator" className={linkStyle + ' mt-2'}>
        איך מחשבון סיכויי הקבלה עובד
      </Link>
      <table
        aria-label="תנאי קבלה להנדסת תעשייה וניהול"
        className="mt-5 w-full table-fixed border-separate border-spacing-0 overflow-hidden rounded-2xl border border-slate-200 bg-white text-right"
      >
        <thead className="max-sm:sr-only bg-slate-50">
          <tr>
            <th scope="col" className="w-[23%] p-4">
              מוסד
            </th>
            <th scope="col" className="p-4">
              תנאי קבלה
            </th>
            <th scope="col" className="w-[18%] p-4">
              שנת לימודים
            </th>
          </tr>
        </thead>
        <tbody className="max-sm:block">
          {rows.map(({ id, name, path, requirements, cycle }) => (
            <tr
              key={id}
              className="align-top max-sm:grid max-sm:grid-cols-[1fr_auto] max-sm:border-t max-sm:border-slate-200 max-sm:px-4 max-sm:py-3 sm:[&>*]:border-t sm:[&>*]:border-slate-200 sm:[&>*]:px-4"
            >
              <th scope="row" className="sm:py-3">
                <Link href={path} className={linkStyle}>
                  {name}
                </Link>
              </th>
              <td className="space-y-2 leading-7 text-slate-700 max-sm:col-span-2 max-sm:row-start-2 max-sm:pb-2 sm:py-5">
                {requirements.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </td>
              <td className="text-sm leading-7 text-slate-600 max-sm:self-center sm:py-5">
                {cycle}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <section className="mt-7">
        <h2 className="text-xl font-bold">עוד באותו תחום</h2>
        <div className="mt-2 flex flex-wrap gap-x-6">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className={linkStyle}>
              {label}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
