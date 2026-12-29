import Link from 'next/link';
import {
  MEDICINE_HUB_LINK_LABEL,
  MEDICINE_HUB_PATH,
  medicineAnswer,
  medicineFaq,
  medicineFaqHeading,
  medicineQuestionBlocks,
  medicineTableHeading,
  medicineTableLinks,
  medicineTableRows,
  type MedicineFaqItem,
} from '@/data/medicineGuide';
import { absoluteUrl } from '@/lib/site';

const linkClass =
  'inline-flex min-h-11 min-w-11 items-center font-semibold text-[#6554b8] underline underline-offset-2';

const columns = [
  { key: 'institution', label: 'מוסד', width: 'w-[28%]' },
  { key: 'opens', label: 'פתיחת ההרשמה', width: 'w-[26%]' },
  { key: 'closes', label: 'סיום ההרשמה', width: 'w-[24%]' },
  { key: 'lastPsychometric', label: 'מועד פסיכומטרי אחרון', width: 'w-[22%]' },
] as const;

function MedicineText({ text }: { text: string }) {
  return text
    .split(/(\d{1,2}:\d{2}|\d+(?:[.,]\d+)*(?:[–-]\d+(?:[.,]\d+)*)?|M\.D\.)/g)
    .map((part, index) =>
      /^[\dA-Za-z]/.test(part) ? (
        <bdi key={index} dir="ltr" className="whitespace-nowrap">
          {part}
        </bdi>
      ) : (
        part
      ),
    );
}

function FaqAnswer({ item }: { item: MedicineFaqItem }) {
  if (!item.link) return <MedicineText text={item.answer} />;
  const index = item.answer.lastIndexOf(item.link.label);
  if (index === -1) return <MedicineText text={item.answer} />;
  const before = item.answer.slice(0, index);
  const after = item.answer.slice(index + item.link.label.length);
  return (
    <>
      <MedicineText text={before} />
      <Link
        href={item.link.href}
        className="font-semibold text-[#6554b8] underline underline-offset-2"
      >
        {item.link.label}
      </Link>
      <MedicineText text={after} />
    </>
  );
}

export const medicineItemListLd = {
  '@type': 'ItemList',
  '@id': absoluteUrl(`${MEDICINE_HUB_PATH}#programs`),
  name: medicineTableHeading,
  numberOfItems: medicineTableRows.length,
  itemListElement: medicineTableRows.map((row, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: row.institution,
    url: absoluteUrl(row.href),
  })),
};

export const medicineFaqLd = {
  '@type': 'FAQPage',
  '@id': absoluteUrl(`${MEDICINE_HUB_PATH}#faq`),
  mainEntity: medicineFaq.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer },
  })),
};

export function MedicineAnswer() {
  return (
    <p className="mt-4 max-w-3xl leading-7 text-slate-700">
      {medicineAnswer.beforeLink}
      <Link
        href="/calculator"
        className="font-semibold text-[#6554b8] underline underline-offset-2"
      >
        {medicineAnswer.linkLabel}
      </Link>
      {medicineAnswer.afterLink}
    </p>
  );
}

export function MedicineQuestionsAndTable() {
  return (
    <>
      {medicineQuestionBlocks.map((block) => (
        <section
          key={block.id}
          aria-labelledby={`medicine-${block.id}`}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <h2 id={`medicine-${block.id}`} className="text-xl font-bold">
            {block.heading}
          </h2>
          <p className="mt-3 max-w-3xl leading-7 text-slate-700">
            <MedicineText text={block.body} />
          </p>
          {block.id === 'registration' && (
            <div className="mt-8 border-t border-slate-200 pt-6">
              <h2 id="medicine-registration-table" className="text-xl font-bold">
                {medicineTableHeading}
              </h2>
              <table
                aria-labelledby="medicine-registration-table"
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
                  {medicineTableRows.map((row) => (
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
                            data-label={label}
                            className="block border-t border-slate-100 py-2 before:mb-1 before:block before:text-xs before:font-semibold before:text-slate-600 before:content-[attr(data-label)] lg:table-cell lg:border lg:border-slate-200 lg:p-3 lg:before:hidden"
                          >
                            <MedicineText text={value} />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                {medicineTableLinks.map(({ href, label }) => (
                  <Link key={href} href={href} className={linkClass}>
                    {label}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      ))}
    </>
  );
}

export function MedicineFaq() {
  return (
    <section id="faq" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-2xl font-bold">{medicineFaqHeading}</h2>
      <dl className="mt-5 space-y-5">
        {medicineFaq.map((item) => (
          <div key={item.question}>
            <dt className="font-semibold">{item.question}</dt>
            <dd className="mt-2 leading-7 text-slate-700">
              <FaqAnswer item={item} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function MedicineHubLink() {
  return (
    <Link href={MEDICINE_HUB_PATH} className={`${linkClass} mt-4`}>
      {MEDICINE_HUB_LINK_LABEL}
    </Link>
  );
}
