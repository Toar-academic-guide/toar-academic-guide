import type { Metadata } from 'next';
import Link from 'next/link';
import WayPageShell from '@/components/WayPageShell';
import JsonLd from '@/components/seo/JsonLd';
import { formatPsychometricDate } from '@/lib/psychometricDates';
import { PAGE_CONTENT_DATES } from '@/lib/seo/pageContentDates';
import { getSchedule } from './schedule';
import { absoluteUrl, SITE_NAME } from '@/lib/site';
import styles from './page.module.css';
import SemesterValidity from './SemesterValidity';

const canonical = absoluteUrl('/psychometric-dates');

export const dynamic = 'force-dynamic';
export function generateMetadata(): Metadata {
  const { year, description } = getSchedule();
  const title = `מועדי פסיכומטרי ${year}: תאריכים, סיום הרשמה וציונים | MyWay`;
  return {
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
}

// Keep numeric dates (including non-consecutive days) in reading order in Hebrew.
function withDates(text: string) {
  return text.split(/(\d+(?:[–,]\d+)?\.\d+\.\d{4})/).map((part, index) =>
    index % 2 ? (
      <bdi key={index} dir="ltr">
        {part}
      </bdi>
    ) : (
      part
    ),
  );
}

export default async function Page() {
  const { today, statuses, year, answer, registrationInfo, questions } = getSchedule();
  const examDates = statuses.flatMap(({ sitting }) =>
    sitting.testDays
      .filter((day) => day >= today)
      .map((startDate) => ({
        '@type': 'ListItem',
        item: {
          '@type': 'Event',
          name: `הבחינה הפסיכומטרית — ${formatPsychometricDate(startDate)}`,
          startDate,
          url: sitting.sourceUrl,
          location: {
            '@type': 'Place',
            name: sitting.regions.join(', '),
            address: { '@type': 'PostalAddress', addressCountry: 'IL' },
          },
        },
      })),
  );
  return (
    <WayPageShell className={styles.shell}>
      <main id="main-content" dir="rtl" className={styles.main}>
        <JsonLd
          data={[
            {
              '@type': 'WebPage',
              url: canonical,
              dateModified: PAGE_CONTENT_DATES['/psychometric-dates'],
            },
            {
              '@type': 'FAQPage',
              '@id': `${canonical}#faq`,
              mainEntity: questions.map(({ question, answer }) => ({
                '@type': 'Question',
                name: question,
                acceptedAnswer: { '@type': 'Answer', text: answer },
              })),
            },
            {
              '@type': 'ItemList',
              '@id': `${canonical}#exam-dates`,
              name: 'מועדי הבחינה הפסיכומטרית',
              itemListElement: examDates.map((item, index) => ({ ...item, position: index + 1 })),
            },
          ]}
        />
        <div className={styles.intro}>
          <h1>
            מועדי פסיכומטרי <bdi dir="ltr">{year}</bdi>
          </h1>
          <p className={styles.answer}>
            {answer && <>{withDates(answer)} </>}
            <Link
              className="inline-flex min-h-11 items-center"
              href="/psychometric-two-domain#admissions"
              prefetch={false}
            >
              איזה ציון נחשב בכל אוניברסיטה
            </Link>{' '}
            {registrationInfo}
          </p>
        </div>
        <section className={styles.tool} aria-label="מועדי הבחינה הקרובים">
          <table>
            <caption className={styles.srOnly}>מועדי פסיכומטרי</caption>
            <thead>
              <tr>
                <th scope="col">מועד הבחינה</th>
                <th scope="col">סיום הרשמה</th>
                <th scope="col">תחזית לדיווח ציונים</th>
                <th scope="col">אזורי בחינה</th>
                <th scope="col">שפות</th>
              </tr>
            </thead>
            <tbody>
              {statuses.map(({ sitting, hasEnded, registrationOpen, isNextOpen }) => (
                <tr key={sitting.id} className={isNextOpen ? styles.next : undefined}>
                  <th scope="row">
                    <bdi dir="ltr">{sitting.displayLabel}</bdi>
                    {hasEnded && <small>התקיים</small>}
                    {isNextOpen && <small>המועד הקרוב</small>}
                  </th>
                  <td data-label="סיום הרשמה">
                    <bdi dir="ltr">{formatPsychometricDate(sitting.registrationDeadline)}</bdi>
                    {!hasEnded && !registrationOpen && (
                      <small className={styles.statusBadge}>ההרשמה נסגרה</small>
                    )}
                  </td>
                  <td data-label="תחזית לדיווח ציונים">
                    {sitting.scoresForecast && (
                      <bdi dir="ltr">{formatPsychometricDate(sitting.scoresForecast)}</bdi>
                    )}
                  </td>
                  <td data-label="אזורי בחינה">{sitting.regions.join(', ')}</td>
                  <td data-label="שפות">{sitting.languages.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <p className={styles.reformNote}>
          <Link href="/atuda" prefetch={false}>
            מתכננים עתודה אקדמית? מועד אפריל 2027 הוא האחרון שנחשב
          </Link>
        </p>
        <SemesterValidity />
        <section className={styles.faq} aria-labelledby="faq">
          <h2 id="faq">שאלות נפוצות</h2>
          {questions.map(({ question, answer, link }) => {
            const [before, after] = link ? answer.split(link.text) : [answer];
            return (
              <div key={question}>
                <h3>{question}</h3>
                <p>
                  {withDates(before)}
                  {link && (
                    <Link prefetch={false} href={link.href}>
                      {link.text}
                    </Link>
                  )}
                  {after}
                </p>
              </div>
            );
          })}
        </section>
        <div className={styles.ctaArea}>
          <Link className={styles.primary} href="/sekhem-calculator" prefetch={false}>
            יש לכם ציון? בדקו לאן אתם מתקבלים
            <svg
              data-icon="iconoir-arrow-left"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M19 12H5m0 0 6 6m-6-6 6-6" />
            </svg>
          </Link>
          <Link href="/calculator" prefetch={false}>
            איך מחשבון סיכויי הקבלה עובד
          </Link>
          <Link href="/institutions" prefetch={false}>
            מוסדות לימוד
          </Link>
        </div>
      </main>
    </WayPageShell>
  );
}
