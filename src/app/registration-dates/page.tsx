import type { Metadata } from 'next';
import Link from 'next/link';
import WayPageShell from '@/components/WayPageShell';
import JsonLd from '@/components/seo/JsonLd';
import { RegistrationText, SpringRegistrationTable } from '@/components/RegistrationTable';
import {
  autumnRegistration,
  springRegistration,
  springProgrammeLists,
  registrationCheckedOn,
  registrationFaq,
  semesterValiditySources,
} from '@/data/registrationDates';
import { absoluteUrl } from '@/lib/site';
import styles from './page.module.css';

const title = 'מועדי הרשמה לתואר ראשון 2027: סמסטר ב\' ושנת תשפ"ח';
const description =
  'מתי נפתחת ההרשמה לסמסטר ב׳ ולשנת תשפ״ח? מועדי הרשמה ותחילת סמסטר לפי מוסד, ואילו חוגים אפשר להתחיל באביב.';
const canonical = absoluteUrl('/registration-dates');
export const metadata: Metadata = {
  title: { absolute: `${title} | MyWay` },
  description,
  alternates: { canonical },
  openGraph: { title, description, url: canonical, type: 'website', locale: 'he_IL' },
};
const openu = springRegistration.find((row) => row.id === 'openu')!;
export default function Page() {
  return (
    <WayPageShell>
      <main id="main-content" dir="rtl" className={styles.main}>
        <JsonLd
          data={[
            {
              '@type': 'WebPage',
              '@id': `${canonical}#webpage`,
              url: canonical,
              name: title,
              inLanguage: 'he',
              dateModified: registrationCheckedOn,
              isPartOf: { '@id': absoluteUrl('/#website') },
              publisher: { '@id': absoluteUrl('/#organization') },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'ראשי', item: absoluteUrl('/') },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: 'מועדי הרשמה לתואר ראשון',
                  item: canonical,
                },
              ],
            },
            {
              '@type': 'FAQPage',
              mainEntity: registrationFaq.map(({ question, answer }) => ({
                '@type': 'Question',
                name: question,
                acceptedAnswer: { '@type': 'Answer', text: answer },
              })),
            },
          ]}
        />
        <header>
          <h1>
            <RegistrationText text={title} />
          </h1>
          <p className={styles.lead}>
            רוצים להתחיל תואר כבר במרץ <bdi dir="ltr">2027</bdi>? ההרשמה לסמסטר ב׳ תשפ״ז פתוחה בחלק
            מהמוסדות, ובאחרים נפתחת בסוף נובמבר או בתחילת ינואר. כאן תמצאו מתי נפתחת ונסגרת ההרשמה
            ומתי מתחיל הסמסטר, לצד החוגים שנפתחו באביב בשנה שעברה. בדקו שהחוג המבוקש נפתח גם השנה,
            והשוו את האפשרויות שלכם <Link href="/calculator">במחשבון</Link> לפני ההרשמה.
          </p>
        </header>
        <section aria-labelledby="sem-b-5787">
          <h2 id="sem-b-5787">
            סמסטר ב׳ תשפ״ז (מרץ <bdi dir="ltr">2027</bdi>): מתי נרשמים
          </h2>
          <SpringRegistrationTable className={styles.table} showUnknown />
        </section>
        <section aria-labelledby="year-5788">
          <h2 id="year-5788">
            שנת תשפ״ח (אוקטובר <bdi dir="ltr">2027</bdi>): מתי נפתחת ההרשמה
          </h2>
          <table className={styles.table}>
            <caption className={styles.srOnly}>פתיחת הרשמה לשנת תשפ״ח</caption>
            <thead>
              <tr>
                <th scope="col">מוסד</th>
                <th scope="col">פתיחת הרשמה</th>
                <th scope="col">פרטים נוספים</th>
              </tr>
            </thead>
            <tbody>
              {autumnRegistration.map((row) => (
                <tr key={row.id}>
                  <th scope="row">{row.institution}</th>
                  <td data-label="פתיחת הרשמה">
                    <RegistrationText text={row.opens ?? 'לא פורסם'} />
                  </td>
                  <td data-label="פרטים נוספים">
                    <RegistrationText text={row.note} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Link href="/psychometric-dates#semester-validity">איזה מועד פסיכומטרי נחשב לתשפ״ח?</Link>
        </section>
        <section aria-labelledby="start-in-march">
          <h2 id="start-in-march">אפשר להתחיל תואר ראשון במרץ?</h2>
          <p>
            כן, בחוגים שנפתחים בסמסטר האביב. הרשימות הבאות הן מתשפ״ו; הן אינן רשימות ההרשמה לשנת
            תשפ״ז. בדקו את הרשימה העדכנית במוסד לפני ההרשמה.
          </p>
          <div className={styles.lists}>
            {springProgrammeLists.map((list) => (
              <article key={list.institution}>
                <h3>{list.institution}</h3>
                <p className={styles.year}>רשימת {list.year} — תואר ראשון</p>
                <ul>
                  {list.items.map((item) => (
                    <li key={item}>
                      {item.startsWith('מדעי המחשב') ? (
                        <Link href="/programs/huji_cs">{item}</Link>
                      ) : (
                        item
                      )}
                    </li>
                  ))}
                </ul>
                {list.academicBackgroundOnly && (
                  <p>
                    <strong>לבעלי רקע אקדמי בלבד:</strong> {list.academicBackgroundOnly.join(', ')}.
                  </p>
                )}
                {list.note && <p>{list.note}</p>}
                <a href={list.sourceUrl} target="_blank" rel="noopener noreferrer">
                  לרשימת המסלולים באתר המוסד
                </a>
              </article>
            ))}
          </div>
          <article>
            <h3>האוניברסיטה הפתוחה</h3>
            <p>
              הרשמה לתואר ראשון בסמסטר אביב תשפ״ז: הרשמה רגילה עד{' '}
              <RegistrationText text={openu.closes!} />; תחילת הלימודים ב־
              <RegistrationText text={openu.semesterStart!} />.
            </p>
            <a href={semesterValiditySources.openuSpring} target="_blank" rel="noopener noreferrer">
              לפרטי ההרשמה לאוניברסיטה הפתוחה
            </a>
          </article>
          <p>בטכניון ובאוניברסיטת חיפה יש לבדוק אילו חוגים נפתחים בסמסטר האביב.</p>
          <div className={styles.links}>
            <a
              href={semesterValiditySources.technionDates}
              target="_blank"
              rel="noopener noreferrer"
            >
              למועדי ההרשמה בטכניון
            </a>
            <a href={semesterValiditySources.haifa} target="_blank" rel="noopener noreferrer">
              למועדי ההרשמה באוניברסיטת חיפה
            </a>
          </div>
          <Link href="/open-days">ימים פתוחים באוניברסיטאות ובמכללות</Link>
        </section>
        <section aria-labelledby="faq">
          <h2 id="faq">שאלות נפוצות</h2>
          <dl className={styles.faq}>
            {registrationFaq.map(({ question, answer }) => (
              <div key={question}>
                <dt>{question}</dt>
                <dd>
                  <RegistrationText text={answer} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
    </WayPageShell>
  );
}
