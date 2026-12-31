import { Fragment } from 'react';
import Link from 'next/link';
import ProgramName from '@/components/ProgramName';
import { notFound } from 'next/navigation';
import WayPageShell from '@/components/WayPageShell';

import { getPublicInstitutionPageData } from '@/lib/publicCataloguePages';
import { institutionProgramName } from '@/lib/institutionProgramName';
import { institutionAdmissions } from '@/lib/institutionAdmissions';
import { absoluteUrl } from '@/lib/site';
import { ROUTES } from '@/lib/routes';
import { buildInstitutionMetadata } from '@/lib/seo/metadata';
import { institutionLd, institutionBreadcrumbLd } from '@/lib/seo/jsonLd';
import JsonLd from '@/components/seo/JsonLd';

import { openUniversityTransferTracks } from '@/data/openUniversityTransferTracks';
import { PREP_INSTITUTION_LINKS } from '@/lib/prepGuide';
import { architectureInstitutionLinks } from '@/data/architectureGuide';
import ThresholdAlertCta from '@/components/ThresholdAlertCta';

export const revalidate = 3600;

export async function generateStaticParams() {
  return [];
}

interface InstitutionPageProps {
  params: Promise<{ institutionId: string }>;
}

function OpenUniversityTransferSection() {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-xl font-bold">אפיקי מעבר מהאוניברסיטה הפתוחה</h2>{' '}
      <p className="mt-3 leading-7 text-slate-700">
        האוניברסיטה הפתוחה מפרסמת אפיקי מעבר למסלולי לימוד באוניברסיטאות אחרות. בכל אפיק מפורטים
        הקורסים, דרישות הציונים ותנאים נוספים של המסלול. התחילו בבחירת מוסד ומסלול בעמוד אפיקי המעבר
        הרשמי, ופתחו את תיאור האפיק ואת העדכונים לפני תכנון הקורסים.
      </p>{' '}
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {openUniversityTransferTracks.map((track) => (
          <li
            key={track.href}
            className="rounded-xl border border-slate-200 px-4 py-3 font-semibold text-cyan-800"
          >
            {track.label}
          </li>
        ))}
      </ul>{' '}
      <p className="mt-5 border-t border-slate-100 pt-4 text-sm text-slate-600">
        עוד לא התחלתם לימודים אקדמיים?{' '}
        <Link
          href="/sekhem-calculator"
          className="inline-flex min-h-11 items-center font-semibold text-cyan-800 underline underline-offset-4 hover:text-slate-900"
        >
          למחשבון הסכם
        </Link>
      </p>{' '}
    </section>
  );
}

function AdmissionText({ text }: { text: string }) {
  return text.split(/(\d+(?:[.–:-]\d+)*(?:[%+])?)/).map((part, i) =>
    i % 2 ? (
      <bdi className="font-semibold text-slate-900" dir="ltr" key={i}>
        {part}
      </bdi>
    ) : (
      <ProgramName key={i} name={part} />
    ),
  );
}

function ProgramCards({ programs }: { programs: { id: string; name: string; line?: string }[] }) {
  return (
    <ul className="mt-4 divide-y divide-slate-200">
      {programs.map(({ id, name, line }) => (
        <Fragment key={id}>
          <li data-program={id} className="py-2">
            <Link
              href={`/programs/${encodeURIComponent(id)}`}
              className="inline-flex min-h-11 items-center font-bold text-cyan-800 underline underline-offset-4 hover:text-slate-900"
            >
              <span>
                <ProgramName name={name} />
              </span>
            </Link>
            {line && ' '}
            {line && (
              <p data-route-line="" className="pb-2 leading-7 text-slate-700">
                <AdmissionText text={line} />
              </p>
            )}
          </li>{' '}
        </Fragment>
      ))}
    </ul>
  );
}

export async function generateMetadata({ params }: InstitutionPageProps) {
  return buildInstitutionMetadata((await params).institutionId);
}

export default async function InstitutionPage({ params }: InstitutionPageProps) {
  const { institutionId } = await params;
  const data = await getPublicInstitutionPageData(institutionId);

  if (!data) {
    notFound();
  }

  const { institution, officialProgrammes = [], categoryPages = [] } = data;
  const { rows, answer, faq, sekhem } = await institutionAdmissions(data);
  const categories = categoryPages.filter((p) => !rows.some((row) => row.id === p.id));
  const otherProgrammes = officialProgrammes.filter(
    (p) => !['sce_softwareeng', 'kinneret_softwareeng', 'shenkar_softwareeng'].includes(p.id),
  );
  const prepInstitutionLink = PREP_INSTITUTION_LINKS[institution.id];
  const archLink = architectureInstitutionLinks[institution.id];
  const graph: object[] = [institutionLd(data), institutionBreadcrumbLd(data)];
  if (faq.length)
    graph.push({
      '@type': 'FAQPage',
      '@id': absoluteUrl(`/institutions/${encodeURIComponent(institution.id)}#faq`),
      mainEntity: faq.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    });
  return (
    <WayPageShell>
      <JsonLd data={graph} />
      <main
        dir="rtl"
        className="px-4 pb-10 pt-8 text-right text-slate-900 [overflow-wrap:anywhere] sm:px-6"
      >
        <section className="mx-auto flex max-w-4xl flex-col gap-6">
          <Link
            href={ROUTES.home}
            className="flex min-h-11 items-center text-sm font-semibold text-slate-600 hover:text-slate-900"
          >
            חזרה לדף הבית
          </Link>{' '}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            <h1 className="text-3xl font-black leading-tight sm:text-4xl">
              {answer ? `${institution.name.trim()}: תנאי קבלה` : institution.name.trim()}
            </h1>{' '}
            {answer && (
              <p data-testid="institution-answer" className="mt-4 leading-7 text-slate-700">
                <AdmissionText text={answer} />
              </p>
            )}{' '}
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link
                href={ROUTES.assessment}
                className="inline-flex min-h-11 items-center rounded-full border border-slate-300 px-5 text-sm font-semibold hover:border-slate-900"
              >
                שאלון התאמה
              </Link>{' '}
              <ThresholdAlertCta surface="institution_page" institutionId={institution.id} />
            </div>
          </div>
          {sekhem && (
            <section
              data-testid="institution-sekhem"
              className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8"
            >
              <h2 className="text-xl font-bold">{sekhem.heading}</h2>{' '}
              <p data-testid="institution-sekhem-answer" className="mt-3 leading-7 text-slate-700">
                <AdmissionText text={sekhem.answer} />
              </p>{' '}
              <a
                href={`/sekhem-calculator?institution=${institution.id}`}
                className="mt-3 inline-flex min-h-11 items-center font-bold text-cyan-800 underline underline-offset-4"
              >
                {sekhem.cta}
              </a>
            </section>
          )}{' '}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            {(rows.length > 0 || otherProgrammes.length > 0 || archLink) && (
              <h2 className="text-xl font-bold">מסלולי לימוד</h2>
            )}{' '}
            {institution.id === 'schechter' && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <a
                  href="https://schechter.ac.il/tracks/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 font-semibold text-cyan-800 underline underline-offset-4"
                >
                  מסלולי תואר שני <bdi dir="ltr">(M.A.)</bdi>
                </a>{' '}
                <a
                  href="https://schechter.ac.il/diplomas/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 font-semibold text-cyan-800 underline underline-offset-4"
                >
                  לימודי תעודה
                </a>
              </div>
            )}{' '}
            {rows.length > 0 && <ProgramCards programs={rows.slice(0, 12)} />}
            {rows.length > 12 && (
              <details className="mt-4 open:mt-3 [&[open]>summary]:hidden">
                <summary className="min-h-11 cursor-pointer py-2.5 font-semibold text-cyan-700">
                  {rows.length === 13 ? 'הצגת מסלול נוסף' : `הצגת עוד ${rows.length - 12} מסלולים`}
                </summary>{' '}
                <ProgramCards programs={rows.slice(12)} />
              </details>
            )}
            {archLink && (
              <p className="mt-3">
                <Link
                  href={archLink.href}
                  className="inline-flex min-h-11 items-center font-bold text-cyan-800 underline underline-offset-4 hover:text-slate-900"
                >
                  {archLink.label}
                </Link>
              </p>
            )}
            {otherProgrammes.map((p) => (
              <p key={p.id} className="mt-4 font-semibold">
                {p.name}{' '}
              </p>
            ))}
            {prepInstitutionLink && (
              <p className="mt-4 text-sm leading-7 text-slate-700">
                {prepInstitutionLink.before}
                <Link
                  href={prepInstitutionLink.href}
                  className="font-semibold text-cyan-800 underline underline-offset-4 hover:text-slate-900"
                >
                  {prepInstitutionLink.anchor}
                </Link>
                {prepInstitutionLink.after}
              </p>
            )}
            <Link
              href="/calculator"
              className="way-button-primary mt-4 inline-flex min-h-11 max-w-full items-center justify-center px-4 py-3 text-center text-sm font-semibold"
            >
              בדקו את הסיכויים שלכם במחשבון הקבלה
            </Link>
          </section>{' '}
          {faq.length > 0 && (
            <section
              id="faq"
              data-testid="institution-faq"
              className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8"
            >
              <h2 className="text-xl font-bold">שאלות נפוצות</h2>{' '}
              {faq.map(({ question, answer }) => {
                const label = 'לימודים בלי פסיכומטרי';
                const [before, after] = answer.split(label);
                return (
                  <div key={question} className="mt-5">
                    <h3 className="font-bold">
                      <ProgramName name={question} />
                    </h3>{' '}
                    <p className="mt-1 leading-7 text-slate-700">
                      <AdmissionText text={before} />
                      {after !== undefined && (
                        <>
                          <Link
                            href="/without-psychometric"
                            className="inline-flex min-h-11 items-center font-semibold text-cyan-800 underline underline-offset-4"
                          >
                            {label}
                          </Link>
                          {after}
                        </>
                      )}
                    </p>{' '}
                  </div>
                );
              })}
            </section>
          )}
          {categories.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
              <h2 className="text-xl font-bold">תחומי לימוד</h2>{' '}
              {categories.map((p) => (
                <Fragment key={p.id}>
                  <Link
                    href={`/programs/${encodeURIComponent(p.id)}`}
                    className="mt-3 flex min-h-11 items-center font-semibold text-cyan-800 underline underline-offset-4"
                  >
                    <span>{institutionProgramName(p, institution)}</span>
                  </Link>{' '}
                </Fragment>
              ))}
            </section>
          )}
          {institution.id === 'open_university' && <OpenUniversityTransferSection />}
        </section>
      </main>
    </WayPageShell>
  );
}
