import Link from 'next/link';
import { comparisonCells } from '@/data/dataScienceAdmissions';
import type {
  getPublicProgramRequirementSources,
  PublicProgramPageData,
} from '@/lib/publicCataloguePages';

export const dataScienceAnswer =
  'תואר ראשון במדעי הנתונים משלב מתמטיקה, סטטיסטיקה ומדעי המחשב, והוא נלמד באוניברסיטאות בשמות שונים: מדעי הנתונים, סטטיסטיקה ומדע הנתונים או הנדסת נתונים ומידע. בטבלה תמצאו לכל תוכנית את סף הקבלה שפורסם, את אפיקי הקבלה בלי פסיכומטרי, את דרישת המתמטיקה ואם התוכנית חד-חוגית או דו-חוגית, כדי שתוכלו להשוות ביניהן לפני ההרשמה.';

export function dataScienceRows(
  data: PublicProgramPageData,
  sources: Awaited<ReturnType<typeof getPublicProgramRequirementSources>>,
) {
  return data.institutions.map(({ id, name }) => {
    const source = sources[id];
    return {
      id,
      institution: name,
      program: source.program.name,
      href: data.institutionProgramPaths[id],
      cells: comparisonCells(source.program.id, source.requirements),
    };
  });
}
type Rows = ReturnType<typeof dataScienceRows>;

export function dataScienceDescription(rows: Rows) {
  const names: Record<string, string> = {
    tau: 'באוניברסיטת תל אביב',
    huji: 'באוניברסיטה העברית',
    technion: 'בטכניון',
    bgu: 'בבן-גוריון',
  };
  const institutions = rows
    .filter((row) => row.cells.threshold)
    .map((row) => names[row.id])
    .filter(Boolean);
  const named =
    institutions.length > 1
      ? `${institutions.slice(0, -1).join(', ')} ו${institutions.at(-1)}`
      : institutions[0];
  if (rows.length > institutions.length && named) {
    return `לימודי מדעי הנתונים: תנאי קבלה ב-${rows.length} תוכניות, כולל ${named}. מתמטיקה, קבלה בלי פסיכומטרי וההבדל ממדעי המחשב.`;
  }
  const scope = named ?? `ב-${rows.length} תוכניות לימוד`;
  return `לימודי מדעי הנתונים: סף הקבלה, אפיקים בלי פסיכומטרי ודרישות מתמטיקה ${scope}, וההבדל ממדעי המחשב.`;
}

const link =
  'inline-flex min-h-11 items-center font-semibold text-[#6554b8] underline underline-offset-2';
const section = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8';
const columns = ['מוסד', 'תוכנית', 'סף שפורסם', 'בלי פסיכומטרי', 'מתמטיקה', 'מבנה'];
export function DataScienceComparison({ rows }: { rows: Rows }) {
  return (
    <section className={section}>
      <h2 className="text-xl font-bold" id="data-science-comparison">
        השוואת תנאי הקבלה למדעי הנתונים
      </h2>
      <table
        aria-labelledby="data-science-comparison"
        className="mt-5 block w-full text-right text-sm leading-6 lg:table lg:table-fixed"
      >
        <thead className="max-lg:sr-only bg-slate-50">
          <tr>
            {columns.map((label) => (
              <th key={label} scope="col" className="p-3">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="max-lg:block">
          {rows.map(({ id, institution, program, href, cells }) => (
            <tr key={id} className="border-t border-slate-200 align-top max-lg:block max-lg:py-3">
              <th scope="row" className="max-lg:block lg:p-3">
                <Link href={href} className={link}>
                  {institution}
                </Link>
              </th>
              {[program, cells.threshold, cells.without, cells.math, cells.structure].map(
                (value, index) => (
                  <td
                    key={columns[index + 1]}
                    className="max-lg:grid max-lg:grid-cols-[6.5rem_1fr] max-lg:gap-2 max-lg:py-1 max-lg:empty:hidden lg:p-3"
                  >
                    {value && (
                      <>
                        <span
                          aria-hidden="true"
                          data-label={columns[index + 1]}
                          className="font-semibold before:content-[attr(data-label)] lg:hidden"
                        />
                        <span>{value}</span>
                      </>
                    )}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

const calculator = { text: 'מחשבון הסכם', href: '/sekhem-calculator' };
const without = { text: 'תואר בלי פסיכומטרי', href: '/without-psychometric' };
const faq = [
  {
    question: 'מה תנאי הקבלה לתואר ראשון במדעי הנתונים?',
    answer:
      'כל מוסד קובע תנאים משלו ומחשב אותם בדרך אחרת: בתל אביב הקבלה היא לפי ציון התאמה למדעים מדויקים, בטכניון לפי סכם, ובאוניברסיטה העברית לפי ציון משוקלל של בגרות ופסיכומטרי או בקבלה ישירה. בכל התוכניות נדרשים בגרות במתמטיקה ורמת אנגלית מינימלית, ובתל אביב גם מקצוע ריאלי נוסף. כדי לראות איפה אתם עומדים, הכניסו את הציונים שלכם ',
    action: { ...calculator, text: 'למחשבון הסכם' },
  },
  {
    question: 'אפשר ללמוד מדעי הנתונים בלי פסיכומטרי?',
    answer:
      'כן, בחלק מהתוכניות. באוניברסיטה העברית יש קבלה ישירה לפי ממוצע בגרות בלבד, ובטכניון אפשר להיבחן בבחינת סיווג במתמטיקה, שהציון בה נכנס לחישוב הסכם במקום הפסיכומטרי. בתל אביב הקבלה היא לפי ציון התאמה שכולל פסיכומטרי. תוכניות נוספות שמקבלות בלי פסיכומטרי תמצאו בעמוד ',
    action: without,
  },
];
export const dataScienceFaqLd = {
  '@type': 'FAQPage',
  mainEntity: faq.map(({ question, answer, action }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer + action.text + '.' },
  })),
};

export function DataScienceFaq() {
  return (
    <>
      <section className={section}>
        <h2 className="text-xl font-bold">שאלות נפוצות</h2>
        {faq.map(({ question, answer, action }) => (
          <div key={question} className="mt-5 max-w-3xl">
            <h3 className="font-semibold">{question}</h3>
            <p className="mt-2 leading-7 text-slate-700">
              {answer}
              <Link className={link} href={action.href}>
                {action.text}
              </Link>
              .
            </p>
          </div>
        ))}
      </section>
      <section className={section}>
        <h2 className="text-xl font-bold">עוד באותו תחום</h2>
        <div className="mt-2 flex flex-wrap gap-x-6">
          {[without, { text: 'מדעי המחשב', href: '/programs/cs' }, calculator].map(
            ({ text, href }) => (
              <Link key={href} className={link} href={href}>
                {text}
              </Link>
            ),
          )}
        </div>
      </section>
    </>
  );
}
