import Link from 'next/link';
import type { ReactNode } from 'react';
import type { SubjectHub } from '@/lib/publicCatalogueLinks';
import { absoluteUrl } from '@/lib/site';
import JsonLd from './JsonLd';

const heading = 'תחומי הנדסה ב-MyWay';
const institutions = {
  tau: 'אוניברסיטת תל אביב',
  technion: 'הטכניון',
  bgu: 'אוניברסיטת בן-גוריון',
  biu: 'אוניברסיטת בר-אילן',
  ariel: 'אוניברסיטת אריאל',
  afeka: 'מכללת אפקה',
  shenkar: 'שנקר',
  huji: 'האוניברסיטה העברית',
  hit: 'המכון הטכנולוגי חולון',
  braude: 'מכללת בראודה',
  sce: 'מכללת סמי שמעון',
  lev: 'המרכז האקדמי לב',
  ruppin: 'המרכז האקדמי רופין',
};
const fields = [
  {
    id: 'ee',
    name: 'הנדסת חשמל',
    providers: [
      'tau',
      'technion',
      'bgu',
      'biu',
      'ariel',
      'afeka',
      'huji',
      'hit',
      'braude',
      'sce',
      'lev',
    ],
  },
  {
    id: 'industrial',
    name: 'הנדסת תעשייה וניהול',
    providers: ['technion', 'tau', 'bgu', 'ariel', 'ruppin', 'hit', 'shenkar', 'sce'],
  },
  { id: 'civil', name: 'הנדסה אזרחית', providers: ['technion', 'ariel'] },
  { id: 'biomedical', name: 'הנדסה ביורפואית', providers: ['technion', 'afeka'] },
  { id: 'softwareeng', name: 'הנדסת תוכנה', providers: ['afeka', 'shenkar'] },
  { id: 'chemical_eng', name: 'הנדסה כימית', providers: ['ariel'] },
] as const;

const itemList = {
  '@type': 'ItemList',
  name: heading,
  itemListElement: fields.map(({ id, name }, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name,
    url: absoluteUrl(`/programs/${id}`),
  })),
};
const link =
  'inline-flex min-h-11 items-center font-semibold text-[#5544a8] underline underline-offset-4 hover:text-[var(--text-heading)]';

export default function EngineeringGuide({
  title,
  hubs,
  atudaLabel,
}: {
  title: string;
  hubs: SubjectHub[];
  atudaLabel: ReactNode;
}) {
  return (
    <main
      dir="rtl"
      data-page-kind="subject"
      className="mx-auto max-w-4xl px-4 py-10 text-right sm:px-6"
    >
      <JsonLd data={itemList} />
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-3 text-lg leading-8">
        לימודי הנדסה מתחילים בבחירת תחום: הנדסת חשמל, תעשייה וניהול, אזרחית, ביורפואית, תוכנה או
        כימית. לכל תחום ולכל מוסד יש תנאי קבלה משלו, ולכן משווים כל ציון רק לסף של אותו מסלול. בטבלה
        תמצאו את תחומי ההנדסה <span className="whitespace-nowrap">ב-MyWay,</span> ובמחשבון תוכלו
        לבדוק את הסיכויים שלכם במסלולים הנתמכים לפי ציוני הבגרות והפסיכומטרי.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
        <Link
          href="/calculator"
          className="inline-flex min-h-11 items-center rounded-full bg-[image:var(--way-action)] px-6 font-semibold text-white"
        >
          בדקו מסלולים נתמכים
        </Link>
        <Link href="/atuda" className={link}>
          {atudaLabel}
        </Link>
      </div>
      <h2 id="engineering-fields" className="mt-8 mb-3 text-2xl font-bold">
        {heading}
      </h2>
      <table aria-labelledby="engineering-fields" className="w-full table-fixed text-right">
        <thead className="bg-[#edf1fc] text-[var(--text-heading)]">
          <tr>
            <th scope="col" className="w-2/5 rounded-r-xl p-3 text-right sm:w-1/4">
              תחום
            </th>
            <th scope="col" className="rounded-l-xl p-3 text-right">
              מוסדות ב-MyWay
            </th>
          </tr>
        </thead>
        <tbody>
          {fields.map(({ id, name, providers }) => {
            const hub = hubs.find((h) => h.id === id);
            return (
              <tr key={id} className="border-b border-[var(--border)] align-top">
                <th scope="row" className="px-3 py-2 text-right">
                  <Link className={link} href={`/programs/${id}`}>
                    {name}
                  </Link>
                </th>
                <td className="px-3 py-2">
                  <div className="flex flex-wrap gap-x-5">
                    {providers.map((provider) => {
                      const programme = hub?.programs.find((p) => p.institutionId === provider);
                      if (!programme) return null;
                      return (
                        <Link
                          key={provider}
                          href={`/programs/${programme.id}`}
                          className="inline-flex min-h-11 min-w-11 items-center underline decoration-[#a0abc5] underline-offset-4 hover:text-[#5544a8]"
                        >
                          {institutions[provider]}
                        </Link>
                      );
                    })}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-2">
        מחפשים הכשרה בסייבר?{' '}
        <Link className={link} href="/programs/cyber">
          לעמוד אבטחת מידע וסייבר
        </Link>
      </p>
      <p className="mt-2">
        רוצים להכין את עצמכם לתואר? קראו על{' '}
        <Link className={link} href="/programs/prep#engineering">
          מכינה להנדסה: השוואת מסלולים ותנאי קבלה
        </Link>
        .
      </p>
      <h2 className="mt-6 mb-2 text-2xl font-bold">הנדסת תוכנה או מדעי המחשב?</h2>
      <p className="text-pretty leading-8">
        מתלבטים בין הנדסת תוכנה למדעי המחשב? בשני התחומים תנאי הקבלה משתנים ממוסד למוסד. השוו את
        המסלולים בעמוד{' '}
        <Link className={link} href="/programs/softwareeng">
          הנדסת תוכנה
        </Link>{' '}
        ובעמוד{' '}
        <Link className={link} href="/programs/cs">
          מדעי המחשב
        </Link>
        , ובדקו{' '}
        <Link className={link} href="/calculator">
          במחשבון
        </Link>{' '}
        את הסיכויים שלכם במסלולים הנתמכים.
      </p>
    </main>
  );
}
