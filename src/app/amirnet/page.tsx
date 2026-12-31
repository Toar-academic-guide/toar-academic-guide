import type { Metadata } from 'next';
import Link from 'next/link';
import WayPageShell from '@/components/WayPageShell';
import JsonLd from '@/components/seo/JsonLd';
import { AMIRNET_INSTITUTIONS } from '@/data/amirnetInstitutions';
import { absoluteUrl, SITE_NAME } from '@/lib/site';
import AmirnetChecker from './AmirnetChecker';
import styles from './page.module.css';

const title = 'רמות אמירנט ופטור באנגלית לפי מוסד | MyWay';
const description =
  'מה אומר הציון באמירנט, מאיזו רמה מתחיל הפטור, והאם רמת האנגלית יכולה לחסום קבלה. טבלה לפי מוסד.';
const canonical = absoluteUrl('/amirnet');

const questions = [
  {
    question: 'מה אומר הציון באמירנט?',
    answer:
      'הציון ניתן בסולם 50–150, והוא שקול לציון באמיר״ם, באמי״ר ובפרק האנגלית בפסיכומטרי. את הרמה ואת מספר הקורסים קובע המוסד שאליו נרשמים, לא מאל״ו.',
  },
  {
    question: 'מאיזה ציון מקבלים פטור באנגלית?',
    answer:
      'אין סף פטור ארצי של מאל״ו. בכל תשעת המוסדות בטבלה סיווג הפטור מתחיל ב־134. בחיפה ובפתוחה סיווג ״פטור״ עדיין מחייב קורסי תוכן באנגלית.',
  },
  {
    question: 'האם רמת האנגלית יכולה לחסום קבלה, או שהיא רק קובעת את מספר הקורסים?',
    answer:
      'בשני המובנים, לפי המוסד והתוכנית. מאל״ו מציין שבחלק מהמוסדות הציון הוא גם תנאי קבלה. בטכניון ציון 103 ומטה מונע קבלה למסלולים שאינם רפואה. בתל אביב סיווג טרום בסיסי נדחה אוטומטית, למעט החריג המפורסם לעולים. בעברית בסיסי 85–99 הוא סף הקבלה הכללי לתואר ראשון, ובחיפה סף 85 כולל מסלול קבלה מותנית בטווח 50–84 לפי עמוד היחידה.',
  },
  {
    question: 'האם 120 מעביר למתקדמים א׳?',
    answer:
      'לא. בשמונה מהמוסדות בטבלה, 120 הוא תחילת מתקדמים ב׳ ו־119 הוא סוף מתקדמים א׳. בטכניון 120 הוא גם תחילת מתקדמים ב׳, אבל מתקדמים א׳ מתחילה שם ב־104.',
  },
] as const;

function isolatedNumbers(value: string) {
  return value.split(/(\d+(?:[.–]\d+)*(?:\+)?)/g).map((part, index) =>
    /^\d/.test(part) ? (
      <bdi dir="ltr" key={index}>
        {part}
      </bdi>
    ) : (
      part
    ),
  );
}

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

const webApplicationLd = {
  '@type': 'WebApplication',
  name: 'בדיקת רמת אמירנט ופטור באנגלית לפי מוסד',
  url: 'https://findmyway.co.il/amirnet',
  applicationCategory: 'EducationalApplication',
  operatingSystem: 'Web',
  inLanguage: 'he',
  isAccessibleForFree: true,
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'ILS',
  },
};

export default function Page() {
  return (
    <WayPageShell className={styles.shell}>
      <main id="main-content" dir="rtl" className={styles.main}>
        <article>
          <header>
            <h1>מה אומר הציון באמירנט, והאם הוא יכול לחסום קבלה?</h1>
            <p className={styles.lead}>
              רמת האנגלית נקבעת לפי הציון באמירנט, באמיר״ם או בפרק האנגלית בפסיכומטרי, בסולם{' '}
              <bdi dir="ltr">50–150</bdi>. מאל״ו לא קובע את סף הפטור: כל מוסד מחליט בעצמו, ובחלק
              מהמוסדות הציון הוא גם תנאי קבלה. בטכניון ציון <bdi dir="ltr">103</bdi> ומטה חוסם קבלה
              למסלולים שאינם רפואה. בתל אביב סיווג טרום בסיסי נדחה אוטומטית, למעט החריג המפורסם
              לעולים. בכל תשעת המוסדות בטבלה הפטור מתחיל ב־<bdi dir="ltr">134</bdi>, אבל הרמות
              שמתחתיו והחובות אחרי הפטור אינן זהות.
            </p>
          </header>

          <section className={styles.section} aria-labelledby="nite">
            <h2 id="nite">מה מאל״ו קובע, ומה הוא משאיר למוסד</h2>
            <p>
              אמירנט היא בחינת אנגלית ממוחשבת. הציון בסולם <bdi dir="ltr">50–150</bdi> שקול לציון
              באמיר״ם, באמי״ר ובפרק האנגלית בפסיכומטרי. כל מוסד קובע בעצמו את הרמה, את הקורסים
              הנדרשים ואת השימוש בציון לקבלה. הכרה ברמה ממוסד אחר אינה אוטומטית; אפשר לבקש ממאל״ו
              לשלוח את הציון למוסד נוסף.
            </p>
            <p>
              מאל״ו מציין שהציון תקף לפחות שבע שנים, לפי מדיניות המוסד, ושבדרך כלל מובא בחשבון הציון
              הגבוה; בדקו זאת במוסד שלכם. בין בחינות אמירנט נדרשים <bdi dir="ltr">35</bdi> ימים:
              הספירה מתחילה ביום שאחרי הבחינה, ואפשר להיבחן שוב ביום ה־<bdi dir="ltr">35</bdi>.
            </p>
          </section>

          <section className={styles.section} aria-labelledby="levels">
            <h2 id="levels">טבלת רמות וסף קבלה לפי מוסד</h2>
            <AmirnetChecker />
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <caption>רמות אמירנט בתשעה מוסדות</caption>
                <thead>
                  <tr>
                    <th scope="col">מוסד</th>
                    <th scope="col">פטור</th>
                    <th scope="col">מתקדמים ב׳</th>
                    <th scope="col">מתקדמים א׳</th>
                    <th scope="col">האם הציון יכול לחסום קבלה?</th>
                    <th scope="col">אחרי הפטור</th>
                  </tr>
                </thead>
                <tbody>
                  {AMIRNET_INSTITUTIONS.map((institution) => (
                    <tr key={institution.id}>
                      <th scope="row">{institution.name}</th>
                      <td data-label="פטור">
                        <bdi dir="ltr">{institution.exemption}</bdi>
                      </td>
                      <td data-label="מתקדמים ב׳">
                        <bdi dir="ltr">{institution.advancedB}</bdi>
                      </td>
                      <td data-label="מתקדמים א׳">
                        <bdi dir="ltr">{institution.advancedA}</bdi>
                      </td>
                      <td data-label="קבלה">
                        {institution.admission && isolatedNumbers(institution.admission)}
                        {institution.id !== 'colman' && (
                          <p className={styles.rowDetail}>{isolatedNumbers(institution.details)}</p>
                        )}
                      </td>
                      <td data-label="אחרי הפטור">
                        {isolatedNumbers(institution.after)}
                        {institution.id === 'colman' && (
                          <> {isolatedNumbers(institution.details)}</>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className={styles.note}>
              המספרים לקוחים מפרסומי המוסדות. הם אינם כלל ארצי של מאל״ו, והם עשויים להשתנות לפי
              תוכנית ושנת הרשמה. בדקו תמיד באתר המוסד.
            </p>
          </section>

          <section className={styles.section} aria-labelledby="scores">
            <h2 id="scores">
              תשובה לשאלה שנשאלת עכשיו: <bdi dir="ltr">119</bdi>, <bdi dir="ltr">120</bdi> ו־
              <bdi dir="ltr">134</bdi>
            </h2>
            <p>
              ב־<bdi dir="ltr">119</bdi> מסתיימת רמת מתקדמים א׳ וב־<bdi dir="ltr">120</bdi> מתחילה
              מתקדמים ב׳ בכל שמונת המוסדות שאינם הטכניון. גם בטכניון מתקדמים ב׳ מתחילה ב־
              <bdi dir="ltr">120</bdi>, אבל מתקדמים א׳ מתחילה שם ב־<bdi dir="ltr">104</bdi>. ציון{' '}
              <bdi dir="ltr">134</bdi> מתחיל את סיווג הפטור בתשעת המוסדות האלה; זה אינו סף פטור ארצי
              שקבע מאל״ו.
            </p>
          </section>

          <section className={styles.section} aria-labelledby="questions">
            <h2 id="questions">שאלות נפוצות</h2>
            {questions.map(({ question, answer }) => (
              <div className={styles.faq} key={question}>
                <h3>{isolatedNumbers(question)}</h3>
                <p>{isolatedNumbers(answer)}</p>
              </div>
            ))}
          </section>

          <nav className={styles.related} aria-label="מדריכים קשורים">
            <h2>להמשך בדיקה</h2>
            <Link href="/psychometric-two-domain">הפסיכומטרי הדו־תחומי</Link>
            <Link href="/psychometric-dates">מועדי הפסיכומטרי</Link>
            <Link href="/without-psychometric">לימודים ללא פסיכומטרי</Link>
            <Link href="/sekhem-calculator">מחשבון סכם וסיכויי קבלה</Link>
            <Link href="/institutions/afeka">אפקה במדריך המוסדות</Link>
            <Link href="/programs/engineering">מסלולי הנדסה</Link>
          </nav>
        </article>
        <JsonLd
          data={[
            {
              '@type': 'FAQPage',
              mainEntity: questions.map(({ question, answer }) => ({
                '@type': 'Question',
                name: question,
                acceptedAnswer: { '@type': 'Answer', text: answer },
              })),
            },
            webApplicationLd,
          ]}
        />
      </main>
    </WayPageShell>
  );
}
