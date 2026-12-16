import Link from 'next/link';
import { accountingCells } from '@/lib/accountingComparison';
import type { getPublicProgramRequirementSources } from '@/lib/publicCataloguePages';

export const accountingAnswer =
  'לימודי חשבונאות (B.A.) פותחים לכם דרך לקריירה בראיית חשבון, בפיננסים ובעולם העסקים, ולכל מוסד תנאי קבלה משלו. בטבלה תמצאו לכל מוסד את סף הפסיכומטרי או הסכם, את מסלול הקבלה לפי ממוצע בגרות בלי פסיכומטרי ואת דרישת המתמטיקה. ברוב המוסדות נדרשת מתמטיקה ברמת 4 יחידות לפחות, ובחלקם ציון בפרק הכמותי בפסיכומטרי משמש חלופה.';
const headings = ['מוסד', 'תוכנית', 'פסיכומטרי / סכם', 'בלי פסיכומטרי (ממוצע בגרות)', 'מתמטיקה'];
const linkStyle =
  'inline-flex min-h-11 items-center font-semibold text-[#6554b8] underline underline-offset-4';
const panel = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8';

function isolateRanges(text: string) {
  return text.split(/(\d+–\d+(?:\.\d+)?)/).map((part, i) =>
    i % 2 ? (
      <bdi key={i} dir="ltr" className="whitespace-nowrap">
        {part}
      </bdi>
    ) : (
      part
    ),
  );
}

export function AccountingComparison({
  sources,
}: {
  sources: Awaited<ReturnType<typeof getPublicProgramRequirementSources>>;
}) {
  return (
    <section className={panel}>
      <h2 className="text-xl font-bold" id="accounting-comparison">
        השוואת תנאי הקבלה לחשבונאות
      </h2>
      <table
        aria-labelledby="accounting-comparison"
        className="mt-4 w-full table-fixed text-right text-sm leading-6 text-slate-700 max-md:block md:text-base"
      >
        <thead className="bg-slate-50 max-md:sr-only">
          <tr>
            {headings.map((label) => (
              <th key={label} scope="col" className="p-3 align-top">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="max-md:block">
          {Object.values(sources).map(({ program, requirements }) => (
            <tr key={program.id} className="border-t border-slate-200 max-md:block max-md:py-3">
              <th scope="row" className="align-top max-md:block md:p-3">
                <Link className={linkStyle} href={`/programs/${program.id}`}>
                  {program.institution}
                </Link>
              </th>
              {[
                program.id === 'bgu_accounting' ? 'כלכלה וחשבונאות' : program.name,
                ...accountingCells(program.id, requirements),
              ].map((value, index) => (
                <td
                  key={headings[index + 1]}
                  data-label={headings[index + 1]}
                  className="align-top max-md:block max-md:py-1 max-md:empty:hidden max-md:before:block max-md:before:font-semibold max-md:before:content-[attr(data-label)] md:p-3"
                >
                  {value && isolateRanges(value)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

const calculator = 'מחשבון הסכם';
const faq = [
  {
    question: 'אפשר ללמוד חשבונאות בלי פסיכומטרי?',
    answer:
      'כן, ברוב המוסדות יש מסלול קבלה לפי ממוצע בגרות, אבל לרוב הוא מגיע עם תנאים נוספים. בתל אביב נדרשים גם שני קורסים מקוונים, ובחיפה הקבלה היא דרך מסלול אופק: אחרי שישה קורסים בציון 60 לפחות בסמסטר הראשון ממשיכים כסטודנטים מן המניין.',
  },
  {
    question: 'כמה פסיכומטרי צריך לחשבונאות?',
    answer:
      'זה תלוי במוסד ובאפיק הקבלה. חלק מהמוסדות קובעים סף פסיכומטרי ישיר, וחלק מחשבים סכם או ציון משוקלל שמשלב פסיכומטרי ובגרות, כך שבגרות חזקה יכולה לפצות על ציון פסיכומטרי נמוך יותר. כדי לראות איפה אתם עומדים, הכניסו את הציונים שלכם למחשבון הסכם.',
  },
];
export const accountingFaqLd = {
  '@type': 'FAQPage',
  mainEntity: faq.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer },
  })),
};
export function AccountingFaq() {
  return (
    <>
      <section className={panel}>
        <h2 className="text-xl font-bold">שאלות נפוצות</h2>
        {faq.map(({ question, answer }) => {
          const [before, after] = answer.split(calculator);
          return (
            <div className="mt-5 max-w-3xl" key={question}>
              <h3 className="font-bold">{question}</h3>
              <p className="mt-1 leading-7 text-slate-700">
                {before}
                {after !== undefined && (
                  <>
                    <Link className={linkStyle} href="/sekhem-calculator">
                      {calculator}
                    </Link>
                    {after}
                  </>
                )}
              </p>
            </div>
          );
        })}
      </section>
      <section className={panel}>
        <h2 className="text-xl font-bold">עוד באותו תחום</h2>
        <div className="mt-2 flex flex-wrap gap-x-6">
          <Link className={linkStyle} href="/without-psychometric">
            תואר בלי פסיכומטרי
          </Link>
          <Link className={linkStyle} href="/programs/economics">
            כלכלה
          </Link>
          <Link className={linkStyle} href="/programs/business">
            מנהל עסקים
          </Link>
        </div>
      </section>
    </>
  );
}
