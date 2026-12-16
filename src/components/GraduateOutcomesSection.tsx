import Link from 'next/link';
import type { ReactNode } from 'react';
import outcomes from '@/data/graduateOutcomes.json';

type Field = 'cs' | 'psychology';
type Metric =
  | 'salary_5_6y_ils'
  | 'employment_3_4y_pct'
  | 'admitted_avg_psychometric'
  | 'admitted_avg_bagrut'
  | 'on_time_completion_pct';

const columns: { key: Metric; label: ReactNode; percent?: boolean }[] = [
  {
    key: 'salary_5_6y_ils',
    label: (
      <>
        שכר חודשי ממוצע כעבור <bdi dir="ltr">5–6</bdi> שנים (₪)
      </>
    ),
  },
  {
    key: 'employment_3_4y_pct',
    label: (
      <>
        שיעור תעסוקה כעבור <bdi dir="ltr">3–4</bdi> שנים
      </>
    ),
    percent: true,
  },
  { key: 'admitted_avg_psychometric', label: 'ממוצע פסיכומטרי של המתקבלים' },
  { key: 'admitted_avg_bagrut', label: 'ממוצע בגרות של המתקבלים' },
  { key: 'on_time_completion_pct', label: 'שיעור המסיימים בזמן', percent: true },
];

function formatCell(value: number, percent?: boolean) {
  return `${value.toLocaleString('en-US')}${percent ? '%' : ''}`;
}

export default function GraduateOutcomesSection({ field }: { field: Field }) {
  const data = outcomes[field];
  const fieldName = field === 'cs' ? 'מדעי המחשב' : 'פסיכולוגיה';
  const salaries = data.rows
    .map((row) => row.salary_5_6y_ils)
    .filter((value): value is number => value !== null && value > 0);
  const salaryRange = `${Math.min(...salaries).toLocaleString('en-US')}–${Math.max(...salaries).toLocaleString('en-US')}`;

  return (
    <section
      id="graduate-outcomes"
      aria-labelledby="graduate-outcomes-title"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
    >
      <h2 id="graduate-outcomes-title" className="text-xl font-bold">
        נתוני שכר ותעסוקה של בוגרי {fieldName}, לפי מוסד
      </h2>
      <p className="mt-3 leading-7 text-slate-700">
        השכר החודשי הממוצע של בוגרי {fieldName} כעבור <bdi dir="ltr">5–6</bdi> שנים נע בין{' '}
        <bdi dir="ltr">{salaryRange} ₪</bdi> לפי מוסד הלימודים. הטבלה מציגה גם תעסוקה, ממוצעי
        מתקבלים וסיום בזמן.
      </p>
      <p id="graduate-outcomes-source" className="mt-3 text-sm leading-6 text-slate-600">
        שכר, תעסוקה וסיום בזמן: {data.data_year.salary_5_6y_ils}. ממוצעי המתקבלים:{' '}
        {data.data_year.admitted_avg_psychometric}.
      </p>
      <p className="mt-3 text-sm text-slate-600 sm:hidden">החליקו לצדדים לצפייה בכל הנתונים.</p>
      <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
        <table
          aria-describedby="graduate-outcomes-source"
          className="w-full min-w-[800px] border-collapse text-right text-sm"
        >
          <caption className="sr-only">
            נתוני בוגרי תואר ראשון ב{fieldName} לפי מוסד. שכר, תעסוקה וסיום בזמן: נתוני{' '}
            {data.data_year.salary_5_6y_ils}. ממוצעי המתקבלים: נתוני{' '}
            {data.data_year.admitted_avg_psychometric}.
          </caption>
          <thead className="bg-slate-50 text-slate-700">
            <tr>
              <th
                scope="col"
                className="sticky right-0 z-10 min-w-40 bg-slate-50 p-3 font-semibold"
              >
                מוסד
              </th>
              {columns.map((column) => (
                <th key={column.key} scope="col" className="min-w-28 p-3 font-semibold">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row) => {
              const programPath = row.myway_url ? new URL(row.myway_url).pathname : null;
              return (
                <tr key={row.institution_avodata} className="border-t border-slate-200">
                  <th scope="row" className="sticky right-0 z-10 bg-white p-3 font-medium">
                    {programPath ? (
                      <Link
                        href={programPath}
                        className="inline-flex min-h-11 min-w-11 items-center text-[#6554b8] underline-offset-2 hover:underline"
                      >
                        {row.institution_avodata}
                      </Link>
                    ) : (
                      row.institution_avodata
                    )}
                  </th>
                  {columns.map((column) => {
                    const value = row[column.key];
                    const flagged = row.small_sample.some((flag) => flag === column.key);
                    return (
                      <td key={column.key} className="p-3 text-slate-700">
                        {value === null || value === 0 ? (
                          'אין נתון'
                        ) : (
                          <bdi dir="ltr">
                            {formatCell(value, column.percent)}
                            {flagged && <sup>*</sup>}
                          </bdi>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        * מבוסס על מספר קטן של מקרים. ״אין נתון״: הנתון אינו זמין להצגה.
      </p>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        שיעור התעסוקה של בוגרי רייכמן אינו מוצג: שני עמודים רשמיים בעבודאטה מציגים מידע סותר.
      </p>
      <p className="mt-3 text-sm leading-6 text-slate-700">
        ממוצע המתקבלים אינו סף קבלה. את תנאי הקבלה תמצאו בעמוד התוכנית, ואת הציונים שלכם אפשר{' '}
        <Link
          href="/calculator"
          className="inline-flex min-h-11 min-w-11 items-center font-semibold text-[#6554b8] underline underline-offset-2"
        >
          לבדוק במחשבון
        </Link>
        .
      </p>
    </section>
  );
}
