import Link from 'next/link';
import CalculatorExampleLink from './CalculatorExampleLink';
import { calculatorExamples } from '@/data/calculatorExamples';
import {
  exampleOutcome,
  type buildCalculatorExamples,
} from '@/server/admissions/calculatorExamples';

type Data = Awaited<ReturnType<typeof buildCalculatorExamples>>;
const number = (value: number) => (
  <bdi dir="ltr">{new Intl.NumberFormat('he-IL', { maximumFractionDigits: 2 }).format(value)}</bdi>
);

export default function CalculatorExamples({ data }: { data: Data }) {
  return (
    <section
      id="psychometric-650"
      aria-labelledby="psychometric-650-title"
      className="mt-16 text-right leading-8"
    >
      <h2 id="psychometric-650-title" className="text-3xl font-semibold">
        לאן אפשר להתקבל עם פסיכומטרי <bdi dir="ltr">650</bdi>?
      </h2>
      <p className="mt-5 max-w-3xl text-[#435072]">
        עם פסיכומטרי 650, האפשרויות תלויות בציוני הבגרות, ברמות הלימוד ובציוני הפרקים. הטבלה מדגימה
        חישוב לשתי תעודות בגרות מלאות, ולא מנבאת קבלה אישית. הממוצע מחושב לפי המוסד, והעמידה בסף
        אינה מחליפה תנאי שפה, מיון או החלטת קבלה. השוו את הדוגמאות ואז הזינו את הציונים שלכם; מחזור
        שכבר נסגר אינו אפשרות הרשמה נוכחית.
      </p>
      <div className="mt-6 space-y-3">
        {calculatorExamples.map((example) => (
          <details key={example.id} className="rounded-xl border border-[#dce4f7] px-4">
            <summary className="min-h-11 cursor-pointer py-3 font-semibold">
              הנתונים של {example.label}
            </summary>
            <p>
              תעודת בגרות מלאה בעברית, משנת{' '}
              <bdi dir="ltr">{example.extraInputs.haifaBagrutYear}</bdi>. פסיכומטרי משנת{' '}
              <bdi dir="ltr">{example.extraInputs.haifaPsychometricYear}</bdi>: כמותי{' '}
              {number(example.extraInputs.psychometricMath!)}, מילולי{' '}
              {number(example.extraInputs.psychometricVerbal!)}, אנגלית{' '}
              {number(example.extraInputs.psychometricEnglish!)}.
            </p>
            <p className="mb-4">
              {example.subjects.map((subject, i) => (
                <span key={subject.label}>
                  {i > 0 ? ' · ' : ''}
                  {subject.label}: {number(subject.units)} יח״ל, {number(subject.grade)}
                </span>
              ))}
            </p>
          </details>
        ))}
      </div>
      <table
        aria-label="דוגמאות חישוב עם פסיכומטרי 650 ו־670"
        className="mt-6 w-full border-collapse text-right"
      >
        <thead className="hidden bg-[#edf2ff] sm:table-header-group">
          <tr>
            {[
              'דוגמה ותוכנית',
              'מסלול ומחזור',
              'ממוצע בגרות במוסד',
              'פסיכומטרי 650',
              'פסיכומטרי 670',
            ].map((title) => (
              <th className="p-3" key={title}>
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.rows.map((row) => (
            <tr
              key={row.example + row.id}
              className="mb-4 block rounded-xl border border-[#dce4f7] bg-white/85 p-4 sm:table-row sm:p-0"
            >
              <th scope="row" className="block text-right align-top sm:table-cell sm:p-3">
                {row.exampleLabel}
                <br />
                <Link
                  className="inline-flex min-h-11 items-center underline underline-offset-4"
                  href={'/programs/' + row.id}
                >
                  {row.name} — {row.institutionName}
                </Link>
              </th>
              <td className="block align-top sm:table-cell sm:p-3">
                {row.route}, <bdi dir="ltr">{row.cycle}</bdi>
                <p className="text-sm text-[#52607f]">{row.condition}</p>
              </td>
              <td className="block align-top sm:table-cell sm:p-3">
                <span className="sm:hidden">ממוצע בגרות: </span>
                {row.average === undefined
                  ? row.id === 'ono_cs'
                    ? 'לא משמש במסלול זה'
                    : 'לא זמין לחישוב'
                  : number(row.average)}
              </td>
              {[row.at650, row.at670].map((result, i) => (
                <td key={i} className="mt-2 block align-top sm:table-cell sm:p-3">
                  <span className="sm:hidden">פסיכומטרי {number(i === 0 ? 650 : 670)}: </span>
                  {exampleOutcome(result)}
                  {result?.score !== undefined &&
                    result.threshold != null &&
                    ['exact', 'manual_gate', 'estimated'].includes(result.kind) && (
                      <p className="text-sm">
                        {result.scoreLabel ?? 'ציון'}: {number(result.score)}; סף{' '}
                        {number(result.threshold)}
                      </p>
                    )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!data.rows.length && (
        <p>אין כרגע דוגמאות זמינות לחישוב. אפשר להזין את הציונים שלכם במחשבון.</p>
      )}
      <div className="mt-6">
        <CalculatorExampleLink />
      </div>
      <div className="mt-8 space-y-3">
        {data.faq.map((item) => (
          <details className="rounded-xl border border-[#dce4f7] px-4" key={item.question}>
            <summary className="min-h-11 cursor-pointer py-3 font-semibold">
              {item.question}
            </summary>
            <p className="pb-4">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
