import Link from 'next/link';
import {
  SOCIAL_WORK_HUB_PATH,
  socialWorkAmirnetNote,
  socialWorkAnswer,
  socialWorkFaq,
  socialWorkFaqHeading,
  socialWorkTableCaption,
  socialWorkTableHeading,
  socialWorkTableRows,
  socialWorkWithoutPsychometricLink,
  type SocialWorkFaqItem,
} from '@/data/socialWorkGuide';
import { absoluteUrl } from '@/lib/site';

const linkClass =
  'inline-flex min-h-11 items-center font-semibold text-[#6554b8] underline underline-offset-2';

const inlineLinkClass = 'font-semibold text-[#6554b8] underline underline-offset-2';

const columns = [
  { key: 'institution', label: 'מוסד', width: 'w-[17%]' },
  { key: 'psychometricOrSekhem', label: 'קבלה עם סכם / פסיכומטרי', width: 'w-[25%]' },
  { key: 'withoutPsychometric', label: 'קבלה בלי פסיכומטרי', width: 'w-[27%]' },
  { key: 'interview', label: 'ראיון', width: 'w-[17%]' },
  { key: 'academicYear', label: 'שנת לימודים', width: 'w-[14%]' },
] as const;

function SocialWorkText({ text }: { text: string }) {
  return text.split(/(\d+(?:[.,]\d+)*(?:[–-]\d+(?:[.,]\d+)*)?[%+]?)/g).map((part, index) =>
    /^\d/.test(part) ? (
      <bdi key={index} dir="ltr" className="whitespace-nowrap">
        {part}
      </bdi>
    ) : (
      part
    ),
  );
}

function renderFaqAnswer({ answer, link }: SocialWorkFaqItem) {
  if (!link) return <SocialWorkText text={answer} />;
  const index = answer.lastIndexOf(link.label);
  if (index === -1) return <SocialWorkText text={answer} />;
  const before = answer.slice(0, index);
  const after = answer.slice(index + link.label.length);
  return (
    <>
      <SocialWorkText text={before} />
      <Link href={link.href} className={inlineLinkClass}>
        {link.label}
      </Link>
      <SocialWorkText text={after} />
    </>
  );
}

export const socialWorkFaqLd = {
  '@type': 'FAQPage',
  '@id': absoluteUrl(`${SOCIAL_WORK_HUB_PATH}#faq`),
  mainEntity: socialWorkFaq.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer },
  })),
};

export function SocialWorkAnswer() {
  return (
    <div className="mt-4 max-w-3xl">
      <h2 className="text-xl font-bold text-slate-900">{socialWorkAnswer.heading}</h2>
      <p className="mt-2 leading-7 text-slate-700">
        <SocialWorkText text={socialWorkAnswer.body} />
      </p>
      <p className="mt-2 leading-7 text-slate-700">
        {socialWorkAnswer.ctaPrefix}
        <Link href={socialWorkAnswer.ctaHref} className={linkClass}>
          {socialWorkAnswer.ctaLabel}
        </Link>
      </p>
    </div>
  );
}

export function SocialWorkComparisonTable() {
  return (
    <section
      aria-labelledby="social-work-comparison-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
    >
      <h2 id="social-work-comparison-heading" className="text-xl font-bold">
        {socialWorkTableHeading}
      </h2>
      <table
        aria-labelledby="social-work-comparison-heading"
        className="mt-4 block w-full text-right text-sm leading-6 lg:table lg:table-fixed"
      >
        <caption className="mb-4 block caption-top text-right text-sm leading-6 text-slate-600 lg:table-caption">
          {socialWorkTableCaption}
        </caption>
        <thead className="hidden bg-slate-50 lg:table-header-group">
          <tr>
            {columns.map(({ key, label, width }) => (
              <th
                key={key}
                scope="col"
                className={`${width} border border-slate-200 p-3 text-right font-semibold`}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="block space-y-4 lg:table-row-group lg:space-y-0">
          {socialWorkTableRows.map((row) => (
            <tr
              key={row.id}
              className="block rounded-xl border border-slate-200 px-4 py-2 lg:table-row lg:rounded-none lg:border-0 lg:p-0 lg:align-top"
            >
              <th
                scope="row"
                className="block py-2 text-right text-base lg:table-cell lg:border lg:border-slate-200 lg:p-3 lg:text-sm"
              >
                {row.href ? (
                  <Link href={row.href} className={linkClass}>
                    {row.institution}
                  </Link>
                ) : (
                  row.institution
                )}
              </th>
              {columns.slice(1).map(({ key, label }) => (
                <td
                  key={key}
                  data-label={label}
                  className="block border-t border-slate-100 py-2 before:mb-1 before:block before:text-xs before:font-semibold before:text-slate-600 before:content-[attr(data-label)] lg:table-cell lg:border lg:border-slate-200 lg:p-3 lg:before:hidden"
                >
                  <SocialWorkText text={row[key]} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-5 leading-7 text-slate-700">
        {socialWorkAmirnetNote.before}
        <Link href={socialWorkAmirnetNote.href} className={inlineLinkClass}>
          {socialWorkAmirnetNote.linkLabel}
        </Link>
        {socialWorkAmirnetNote.after}
      </p>
      <p className="mt-2 leading-7 text-slate-700">
        {socialWorkWithoutPsychometricLink.before}
        <Link href={socialWorkWithoutPsychometricLink.href} className={linkClass}>
          {socialWorkWithoutPsychometricLink.linkLabel}
        </Link>
      </p>
    </section>
  );
}

export function SocialWorkFaq() {
  return (
    <section id="faq" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-2xl font-bold">{socialWorkFaqHeading}</h2>
      <dl className="mt-5 space-y-5">
        {socialWorkFaq.map((item) => (
          <div key={item.question}>
            <dt className="font-semibold">{item.question}</dt>
            <dd className="mt-2 leading-7 text-slate-700">{renderFaqAnswer(item)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
