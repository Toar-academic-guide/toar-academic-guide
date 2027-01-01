import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '@/components/seo/JsonLd';
import AdmissionGuidanceText from '@/components/seo/AdmissionGuidanceText';
import alternatives from '@/data/admissionAlternatives.json';
import WayPageShell from '@/components/WayPageShell';
import { withoutPsychometricRoutes } from '@/data/withoutPsychometricRoutes';
import { allowsNoPsychometric } from '@/lib/calculatorInputRequirements';
import { loadPublicCatalogue } from '@/lib/publicCataloguePages';
import {
  canLinkToSekhemCalculator,
  loadSekhemCalculatorOfferings,
} from '@/lib/sekhemCalculatorSupport';
import { absoluteUrl, SITE_NAME } from '@/lib/site';
import styles from './page.module.css';

export const revalidate = 3600;

const title = 'לימודים בלי פסיכומטרי ופטור מפסיכומטרי: כל המסלולים | MyWay';
const description =
  'כל הדרכים לפטור מפסיכומטרי במקום אחד: קבלה לפי ממוצע בגרות, מכינה, SAT, הנדסאי, תואר קודם ומסלולים ייעודיים. בדקו לאן הבגרות שלכם כבר מספיקה.';
const canonical = absoluteUrl('/without-psychometric');
const faq = [...alternatives.prep.faq, ...alternatives.sat.faq, ...alternatives.exemption.faq];
const accommodationsLabel = 'התאמות בפסיכומטרי';
const satColumns = [
  ['sat', 'SAT'],
  ['act', 'ACT'],
  ['excluded', 'לא מתקבל ל־'],
  ['conversion', 'איך מומר הציון'],
  ['both', 'יש גם פסיכומטרי?'],
] as const;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical },
  openGraph: {
    title,
    description,
    url: canonical,
    type: 'website',
    locale: 'he_IL',
    siteName: SITE_NAME,
  },
  twitter: { card: 'summary', title, description },
};

export default async function WithoutPsychometricPage() {
  const [catalogue, offerings] = await Promise.all([
    loadPublicCatalogue(),
    loadSekhemCalculatorOfferings(),
  ]);
  const programsById = new Map(catalogue.programs.map((program) => [program.id, program]));
  const rows = withoutPsychometricRoutes.filter((route) => {
    if (!route.programId) return true; // Verified official identity has no matching MyWay page.
    const program = programsById.get(route.programId);
    return (
      !!program &&
      program.isListed !== false &&
      program.linkedInstitutionIds.includes(route.institutionId)
    );
  });

  return (
    <WayPageShell className={styles.shell}>
      <main id="main-content" dir="rtl" className={styles.main}>
        <JsonLd
          data={{
            '@type': 'FAQPage',
            '@id': `${canonical}#faq`,
            mainEntity: faq.map(({ question, answer }) => ({
              '@type': 'Question',
              name: question,
              acceptedAnswer: { '@type': 'Answer', text: answer },
            })),
          }}
        />
        <article>
          <header className={styles.header}>
            <p className={styles.eyebrow}>תנאי קבלה</p>
            <h1>לימודים בלי פסיכומטרי</h1>
            <p className={styles.lead}>
              <AdmissionGuidanceText text={alternatives.prep.intro} />
            </p>
          </header>

          <section className={styles.guidance} aria-labelledby="exemption-heading">
            <h2 id="exemption-heading">{alternatives.exemption.title}</h2>
            <p>
              <AdmissionGuidanceText text={alternatives.exemption.answer} />
            </p>
            <ul className={styles.routes}>
              {alternatives.exemption.routes.map(({ name, text, href, label }) => (
                <li key={href}>
                  <h3>{name}</h3>
                  <p>{text}</p>
                  {name === 'קבלה לפי ממוצע בגרות' && (
                    <p>
                      הממוצע לא מספיק? כאן תמצאו{' '}
                      <Link href="/bagrut-improvement">איך נרשמים לשיפור בגרות למועד קיץ 2027</Link>
                      .
                    </p>
                  )}
                  <Link href={href}>{label}</Link>
                </li>
              ))}
            </ul>
            <div className={styles.accommodations}>
              <div>
                <h3>פטור בגלל לקות למידה או קשב?</h3>
                <p>
                  בפסיכומטרי מקבלים התאמות במקום פטור: תוספת זמן, בחינה ממוחשבת, השמעת הבחינה ועוד.
                </p>
              </div>
              <Link href="/psychometric-accommodations">{accommodationsLabel}</Link>
            </div>
            <div className={styles.calculator}>
              <p>הזינו את ציוני הבגרות, בלי פסיכומטרי, וראו לאן אתם כבר עומדים בתנאים.</p>
              <Link href="/calculator">בדקו את הבגרות שלכם במחשבון</Link>
            </div>
          </section>

          <section className={styles.guidance} aria-labelledby="prep-choice-heading">
            <h2 id="prep-choice-heading">{alternatives.prep.title}</h2>
            <p>
              <AdmissionGuidanceText text={alternatives.prep.answer} />
            </p>
            <p>
              <AdmissionGuidanceText text={alternatives.prep.haifa} />
            </p>
            <p>
              להשוואת מכינות לפי מה שהתעודה מחליפה:{' '}
              <Link href="/programs/prep">מכינה קדם־אקדמית</Link>.
            </p>
            <Link href="/sekhem-calculator">בדקו איך הפסיכומטרי נכנס לסכם</Link>
          </section>
          <section aria-labelledby="routes-heading">
            <h2 id="routes-heading">מסלולים לפי ממוצע בגרות</h2>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">ממוצע בגרות</th>
                  <th scope="col">תוכנית ותנאים</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((route, index) => {
                  const program = route.programId ? programsById.get(route.programId) : undefined;
                  const programHref = program
                    ? `/programs/${encodeURIComponent(program.id)}`
                    : undefined;
                  const calculator =
                    !!program &&
                    route.calculatorEligible === true &&
                    !route.status?.includes('ההרשמה סגורה') &&
                    allowsNoPsychometric(program.id) &&
                    canLinkToSekhemCalculator(program, route.institutionId, offerings);
                  return (
                    <tr key={`${route.institutionId}:${route.programme}:${index}`}>
                      <td className={styles.average}>{route.averageLabel ?? '—'}</td>
                      <td>
                        <h3>{route.programme}</h3>
                        <p className={styles.institution}>{route.institution}</p>
                        <p>
                          <AdmissionGuidanceText text={route.conditions} />
                        </p>
                        {route.status && <p className={styles.status}>{route.status}</p>}
                        <div className={styles.links}>
                          {programHref && <Link href={programHref}>עמוד התוכנית</Link>}
                          {program?.id.endsWith('_accounting') && (
                            <Link href="/programs/accounting">השוואת מוסדות לחשבונאות</Link>
                          )}
                          {(route.programId === 'huji_economics' ||
                            route.programId === 'bgu_business') && (
                            <Link href="/programs/economics">השוואת מוסדות לכלכלה</Link>
                          )}
                          {route.institutionId === 'haifa' && route.programme === 'אדריכלות' && (
                            <Link href="/programs/architecture#faq">
                              אדריכלות בלי פסיכומטרי באוניברסיטת חיפה
                            </Link>
                          )}
                          {calculator && (
                            <Link
                              href={`/sekhem-calculator?program=${encodeURIComponent(program.id)}`}
                            >
                              בדקו במחשבון
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>

          <section className={styles.guidance} aria-labelledby="sat-heading">
            <h2 id="sat-heading">{alternatives.sat.title}</h2>
            <p>
              <AdmissionGuidanceText text={alternatives.sat.answer} />
            </p>
            <table className={styles.satTable} aria-labelledby="sat-heading">
              <caption>{alternatives.sat.caption}</caption>
              <thead>
                <tr>
                  <th scope="col">מוסד</th>
                  {satColumns.map(([key, label]) => (
                    <th scope="col" key={key}>
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {alternatives.sat.rows.map((row) => (
                  <tr key={row.institution}>
                    <th scope="row">{row.institution}</th>
                    {satColumns.map(([key, label]) => (
                      <td key={key} data-label={label}>
                        <AdmissionGuidanceText text={row[key]} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <section className={styles.guidance} aria-labelledby="faq-heading">
            <h2 id="faq-heading">שאלות נפוצות</h2>
            {faq.map(({ question, answer }) => (
              <div className={styles.faq} key={question}>
                <h3>{question}</h3>
                <p>
                  {answer.endsWith(`${accommodationsLabel}.`) ? (
                    <>
                      {answer.slice(0, -accommodationsLabel.length - 1)}
                      <Link href="/psychometric-accommodations">{accommodationsLabel}</Link>.
                    </>
                  ) : (
                    <AdmissionGuidanceText text={answer} />
                  )}
                </p>
                {question === 'האם מכינה מחליפה בגרות או פסיכומטרי?' && (
                  <Link href="/programs/prep">לטבלת המכינות</Link>
                )}
              </div>
            ))}
          </section>
          <p className={styles.guidance}>
            עבודה סוציאלית: אריאל, אשקלון, רופין, ספיר, צפת והמרכז הרב-תחומי בירושלים מפרסמים מסלול
            קבלה לפי בגרות. ההשוואה המלאה בעמוד{' '}
            <Link href="/programs/social_work">עבודה סוציאלית בלי פסיכומטרי</Link>.
          </p>
          <nav aria-label="דרכים נוספות ללימודים" className={styles.more}>
            <h2>עוד דרכים להתחיל ללמוד</h2>
            <Link href="/programs/prep">מכינה קדם־אקדמית</Link>
            <Link href="/calculator">מחשבון סיכויי קבלה</Link>
            <Link href="/transfer">אפיקי מעבר והכרה בלימודים</Link>
            <Link href="/psychometric-two-domain">על הפסיכומטרי הדו־תחומי</Link>
          </nav>
        </article>
      </main>
    </WayPageShell>
  );
}
