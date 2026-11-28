import Link from 'next/link';
import { SpringRegistrationTable, RegistrationText } from '@/components/RegistrationTable';
import { autumnRegistration } from '@/data/registrationDates';
import styles from './page.module.css';
export { semesterValiditySources } from '@/data/registrationDates';

export default function SemesterValidity() {
  return (
    <section className={styles.semesters} aria-labelledby="semester-validity">
      <h2 id="semester-validity">איזה מועד פסיכומטרי נחשב לאיזה סמסטר</h2>
      <p>
        בחרתם מועד פסיכומטרי ורוצים לדעת איזה סמסטר הוא פותח? בטבלאות כאן תמצאו, מוסד אחרי מוסד, מתי
        נפתחת ההרשמה ומה המועד האחרון התקף שפורסם. ציוני דצמבר <bdi dir="ltr">2026</bdi> צפויים ב-
        <bdi dir="ltr">20.1.2027</bdi>, ובטכניון ההרשמה הרגילה לסמסטר ב&apos; נסגרת ב-
        <bdi dir="ltr">28.1.2027</bdi>.
      </p>
      <SpringRegistrationTable className={styles.semesterTable} />
      <table className={styles.semesterTable}>
        <caption>
          סמסטר א&apos; תשפ&quot;ח (אוקטובר <bdi dir="ltr">2027</bdi>)
        </caption>
        <thead>
          <tr>
            <th scope="col">מוסד</th>
            <th scope="col">המידע שפורסם</th>
          </tr>
        </thead>
        <tbody>
          {autumnRegistration.map((row) => (
            <tr key={row.id}>
              <th scope="row">{row.institution}</th>
              <td data-label="המידע שפורסם">
                {row.psychometricRules ? (
                  <>
                    <p>כלל תוקף כפי שמפורסם באתר הטכניון</p>
                    <ul>
                      {row.psychometricRules.map((rule) => (
                        <li key={rule}>{rule}</li>
                      ))}
                    </ul>
                  </>
                ) : row.id === 'bgu' ? (
                  <>
                    פתיחת הרשמה: <RegistrationText text={row.opens!} />. שנת הלימודים מתחילה
                    באוקטובר <bdi dir="ltr">2027</bdi>.
                  </>
                ) : (
                  <>
                    פתיחת הרשמה לשנת תשפ&quot;ח: <RegistrationText text={row.opens!} />.
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Link href="/registration-dates" className={styles.registrationLink}>
        כל מועדי ההרשמה לתואר ראשון 2027 – וגם אילו חוגים אפשר להתחיל במרץ
      </Link>
    </section>
  );
}
