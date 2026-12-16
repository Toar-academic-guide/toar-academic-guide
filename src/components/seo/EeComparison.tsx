import Link from 'next/link';
import ProgramTrackedLink from '@/components/ProgramTrackedLink';
import { eeRows } from '@/data/eeComparison';
import { absoluteUrl } from '@/lib/site';

const heading = 'איפה לומדים הנדסת חשמל — תנאי הקבלה לפי מוסד';
const link =
  'inline-flex min-h-11 min-w-11 items-center font-semibold text-[#5544a8] underline underline-offset-4';
const columns = [
  ['מוסד', 'w-[15%]'],
  ['שם התואר', 'w-[13%]'],
  ['סף הקבלה כפי שפורסם', 'w-[23%]'],
  ['סולם', 'w-[16%]'],
  ['מתמטיקה ופיזיקה בבגרות', 'w-[24%]'],
  ['מחזור', 'w-[9%]'],
];

export const eeItemList = {
  '@type': 'ItemList',
  name: heading,
  itemListElement: eeRows.map(({ id, institution }, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: institution,
    url: absoluteUrl(`/programs/${id}`),
  })),
};

export function EeComparison({ biuRequirements }: { biuRequirements: string[] }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <h2 id="ee-thresholds" className="text-xl font-bold">
        {heading}
      </h2>
      <table
        aria-labelledby="ee-thresholds"
        className="mt-5 block w-full text-right text-sm leading-6 lg:table lg:table-fixed"
      >
        <thead className="hidden bg-slate-50 lg:table-header-group">
          <tr>
            {columns.map(([label, width]) => (
              <th
                key={label}
                scope="col"
                className={`${width} border border-slate-200 p-2 text-right`}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="block space-y-4 lg:table-row-group lg:space-y-0">
          {eeRows.map((row) => (
            <tr
              key={row.id}
              className="block rounded-xl border border-slate-200 px-4 lg:table-row lg:align-top"
            >
              <th
                scope="row"
                className="block py-1 text-right text-base lg:table-cell lg:border lg:border-slate-200 lg:p-2 lg:text-sm"
              >
                <Link className={link} href={`/programs/${row.id}`}>
                  {row.institution}
                </Link>
                {!row.card && (
                  <ProgramTrackedLink
                    event="program_contact_cta_clicked"
                    programId="ee"
                    institutionId={row.institutionId}
                    href={`/enquiry?program=ee&institution=${row.institutionId}`}
                    className="ms-3 inline-flex min-h-11 items-center text-sm font-normal text-[#5544a8] underline underline-offset-4 lg:ms-0"
                  >
                    קבלו שיחה מהמוסד
                  </ProgramTrackedLink>
                )}
              </th>
              {[
                row.degree,
                row.id === 'biu_ee' ? biuRequirements.join(' ') : row.threshold,
                row.scale,
                row.bagrut,
                row.cycle,
              ].map((text, index) => (
                <td
                  key={columns[index + 1][0]}
                  className="block border-t border-slate-100 py-2 lg:table-cell lg:border lg:border-slate-200 lg:p-2"
                >
                  <span className="block text-xs font-semibold text-slate-600 lg:hidden">
                    {columns[index + 1][0]}
                  </span>
                  {text}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <Link href="/calculator" className={`mt-4 ${link}`}>
        רוצים לדעת איפה אתם עומדים? חשבו את הסיכויים שלכם במחשבון ←
      </Link>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 border-t border-slate-200 pt-3">
        <h3 className="font-bold">עוד באותו תחום</h3>
        <Link className={link} href="/programs/engineering">
          כל תחומי ההנדסה
        </Link>
        <Link className={link} href="/programs/cs">
          מדעי המחשב
        </Link>
        <Link className={link} href="/sekhem-calculator">
          מחשבון סכם
        </Link>
        <Link className={link} href="/without-psychometric">
          תואר בלי פסיכומטרי
        </Link>
      </div>
    </section>
  );
}
