import type { Metadata } from 'next';
import Link from 'next/link';
import WayPageShell from '@/components/WayPageShell';
import JsonLd from '@/components/seo/JsonLd';
import { psychometricDates } from '@/data/psychometricDates';
import { formatPsychometricDate, getSittingStatuses } from '@/lib/psychometricDates';
import { absoluteUrl, SITE_NAME } from '@/lib/site';
import styles from './page.module.css';

const title = 'התאמות בפסיכומטרי (הקלות, הארכת זמן): מה מקבלים ועד מתי מגישים | MyWay';
const canonical = absoluteUrl('/psychometric-accommodations');

// Only these sittings have a published accommodation deadline matching registration close.
const accommodationSittings = psychometricDates.filter(({ id }) =>
  ['april-2027', 'july-2027', 'september-2027'].includes(id),
);

function getDeadlines() {
  const rows = getSittingStatuses(accommodationSittings, new Date())
    .filter(({ registrationOpen }) => registrationOpen)
    .map(({ sitting }) => ({
      label: sitting.displayLabel,
      testDay: sitting.testDays[0],
      deadline: formatPsychometricDate(sitting.registrationDeadline),
    }));
  const next = rows[0];
  const month = next
    ? new Date(next.testDay).toLocaleDateString('he-IL', {
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Jerusalem',
      })
    : null;
  return { rows, month, deadline: next?.deadline };
}

const existingQuestions = [
  {
    question: 'איזה אבחון מתאים לבקשת התאמות לפסיכומטרי?',
    answer:
      'מאל״ו מקבל בקשה בשל לקות למידה, הפרעת קשב, אוטיזם, מגבלה גופנית או נפשית. ללקות למידה דרוש אבחון תפקודי למידה דידקטי או פסיכודידקטי מאיש מקצוע המוסמך לאבחן מבוגרים, בצירוף שאלון למאבחן. לאבחון מת״ל עדכני אין צורך בשאלון למאבחן.',
  },
  {
    question: 'מתי האבחון נחשב עדכני?',
    answer:
      'ללקות למידה, לפי מאל״ו: אבחון שנערך אחרי גיל 18, או אבחון שנערך אחרי גיל 16 ולא עברו 5 שנים מיום עריכתו. לכל סיבה אחרת רשימת המסמכים מופיעה בטופס הבקשה להתאמות באתר מאל״ו.',
  },
  {
    question: 'האם אותו מסמך תופס גם באמירנט וגם במוסד הלימודים?',
    answer:
      'לא אוטומטית. למאל״ו יש להגיש בקשה נפרדת לכל בחינה, כולל אמירנט. את ההתאמות במוסד הלימודים קובע המוסד עצמו, ויש להגיש בקשה לפי הכללים שלו.',
  },
  {
    question: 'האם מקבלים את ההתאמות שהמאבחן המליץ עליהן?',
    answer:
      'לא בהכרח. מאל״ו כותב שהדו״ח חיוני להחלטה, אבל האישור עצמו ניתן לפי מאפייני הבחינה ולפי שיקוליו של המרכז.',
  },
];

export const revalidate = 3600;

export function generateMetadata(): Metadata {
  const { month } = getDeadlines();
  const description = `תוספת זמן, מפע״ם, השמעת הבחינה, מחשבון ועוד: אילו התאמות מאל״ו מאשר, איזה אבחון צריך, ועד מתי מגישים לכל מועד${month ? `, כולל ${month}` : ''}.`;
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

export default function Page() {
  const { rows, month, deadline } = getDeadlines();
  const questions = [
    ...existingQuestions,
    {
      question: 'אילו התאמות אפשר לקבל בפסיכומטרי?',
      answer:
        'מאל״ו נותן התאמות לפי הקושי המתועד שלכם: בחינה ממוחשבת (מפע״ם), הפסקות במהלך הבחינה, כיתה עם פחות נבחנים, חוברת בחינה מוגדלת (A3), גיליון תשובות מוגדל, השמעת חלק מהבחינה או כולה, מחשבון לארבע פעולות חשבון, תוספת זמן בחלק מהבחינה או בכולה, הקלדת מטלת הכתיבה, תנאים פיזיים למגבלה גופנית ומלווה שממתין מחוץ לחדר. מילון, פטור מחלקים בבחינה, הסברים לשאלות וסימון תשובות בחוברת לא ניתנים.',
    },
    {
      question: month
        ? `עד מתי מגישים בקשה להתאמות למועד ${month}?`
        : 'עד מתי מגישים בקשה להתאמות בפסיכומטרי?',
      answer: `עד ${deadline ? `${deadline}, ` : ''}יום סיום ההרשמה למועד. מאל״ו ממליץ להגיש לפחות חודשיים לפני סיום ההרשמה, כי הבדיקה נמשכת עד 25 ימי עבודה.`,
    },
    {
      question: 'האם המוסד יידע שנבחנתי בתנאים מותאמים?',
      answer:
        'ייתכן. מאל״ו לא מדווח על זה ביוזמתו, אבל מוסדות יכולים לבקש לדעת אם הבחינה נעשתה בתנאים רגילים או מותאמים, ואז הם מקבלים את המידע בלי פירוט סוג הלקות.',
    },
    {
      question: 'קיבלתי התאמות בבגרות, הן עוברות לפסיכומטרי?',
      answer:
        'לא אוטומטית. הבחינה הפסיכומטרית שונה מבחינות הבגרות, ומאל״ו מחליט על ההתאמות בה בנפרד.',
    },
    {
      question: 'איך מקבלים הארכת זמן בפסיכומטרי?',
      answer: `מגישים למאל״ו בקשה להתאמות עם אבחון או מסמך עדכני. הארכת זמן (בלשון מאל״ו: תוספת זמן) ניתנת בחלק מהבחינה או בכולה, לפי הקושי המתועד שלכם.${month && deadline ? ` למועד ${month} מגישים עד ${deadline}.` : ''}`,
    },
  ];
  return (
    <WayPageShell className={styles.shell}>
      <main id="main-content" dir="rtl" className={styles.main}>
        <JsonLd
          data={{
            '@type': 'FAQPage',
            '@id': `${canonical}#faq`,
            mainEntity: questions.map(({ question, answer }) => ({
              '@type': 'Question',
              name: question,
              acceptedAnswer: { '@type': 'Answer', text: answer },
            })),
          }}
        />
        <article>
          <header>
            <h1>התאמות לפסיכומטרי: איזה אבחון, לכמה זמן, והאם הוא תופס גם במוסד?</h1>
            <p className={styles.answer}>
              מאל״ו מאשר בחינה בתנאים מותאמים בשל לקות למידה, הפרעת קשב, אוטיזם, מגבלה גופנית או
              נפשית. ללקות למידה דרוש דו״ח עדכני: אחרי גיל <bdi dir="ltr">18</bdi>, או אחרי גיל{' '}
              <bdi dir="ltr">16</bdi> אם לא עברו חמש שנים, וגם שאלון למאבחן, למעט באבחון מת״ל עדכני.
              אישור לבחינה הפסיכומטרית אינו עובר אוטומטית לאמירנט ולא למוסד הלימודים. לכל בחינה ולכל
              מוסד מגישים בקשה נפרדת.
            </p>
          </header>

          <section aria-labelledby="options" className={styles.section}>
            <h2 id="options">אילו התאמות אפשר לקבל</h2>
            <p>
              מאל״ו בונה את ההתאמות סביב הקושי המתועד שלכם: בחינה ממוחשבת (מפע״ם), תוספת זמן בחלק
              מהבחינה או בכולה, הפסקות, כיתה עם פחות נבחנים, השמעת הבחינה, מחשבון לארבע פעולות,
              חוברת וגיליון תשובות מוגדלים והקלדת מטלת הכתיבה. פטור מפרקים, מילון או הסברים לשאלות
              לא ניתנים.
            </p>
            <h3>אפשר לקבל</h3>
            <ul>
              <li>בחינה פסיכומטרית ממוחשבת (מפע״ם)</li>
              <li>הפסקות במהלך הבחינה</li>
              <li>הגבלת מספר הנבחנים בכיתה</li>
              <li>
                חוברת בחינה מוגדלת (גודל <bdi dir="ltr">A3</bdi>)
              </li>
              <li>גיליון תשובות מוגדל</li>
              <li>השמעת חלק מן הבחינה או כולה</li>
              <li>שימוש במחשבון לביצוע ארבע פעולות חשבון</li>
              <li>תוספת זמן (הארכת זמן) בחלק מהבחינה או בכולה</li>
              <li>הקלדת מטלת הכתיבה</li>
              <li>
                תנאים פיזיים המתאימים למגבלה גופנית: למשל, בחינה על גבי שולחן או שימוש בעזרים המקלים
                על ישיבה ממושכת
              </li>
              <li>אישור להגיע עם מלווה שיישב מחוץ לחדר הבחינה</li>
            </ul>
            <h3>לא ניתן לקבל</h3>
            <ul>
              <li>שימוש במילון</li>
              <li>פטור מחלקים כלשהם בבחינה</li>
              <li>הסברים לשאלות</li>
              <li>סימון התשובה בחוברת הבחינה</li>
            </ul>
          </section>

          <section aria-labelledby="deadlines" className={styles.section}>
            <h2 id="deadlines">עד מתי מגישים</h2>
            <p>
              נרשמים לבחינה, ומגישים את הבקשה והמסמכים באזור האישי באתר מאל״ו עד יום סיום ההרשמה
              למועד.{' '}
              {deadline && (
                <>
                  למועד {month}: עד <bdi dir="ltr">{deadline}</bdi>.{' '}
                </>
              )}
              מגישים לפחות חודשיים לפני סיום ההרשמה, כי הבדיקה נמשכת עד 25 ימי עבודה, וכך נשאר זמן
              להשלים מסמכים. בהרשמה מאוחרת אין בחינה בתנאים מותאמים.
            </p>
            {rows.length > 0 && (
              <table aria-labelledby="deadlines">
                <thead>
                  <tr>
                    <th scope="col">מועד הבחינה</th>
                    <th scope="col">מועד אחרון לבקשת התאמות</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ label, testDay, deadline }) => (
                    <tr key={testDay}>
                      <td>
                        <bdi dir="ltr">{label}</bdi>
                      </td>
                      <td>
                        <bdi dir="ltr">{deadline}</bdi>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <p>
              הבחינות המותאמות נערכות מכשבוע לפני המועד הרגיל ועד כשלושה שבועות אחריו, והזימון יכול
              להגיע עד כחמישה שבועות אחרי סיום ההרשמה.
            </p>
          </section>

          <section aria-labelledby="documents" className={styles.section}>
            <h2 id="documents">מי יכול לבקש, ומה שולחים</h2>
            <p>
              אפשר לבקש בחינה בתנאים מותאמים בשל לקות למידה, הפרעת קשב ופעלתנות יתר, הפרעה על הרצף
              האוטיסטי, מגבלה גופנית או מגבלה נפשית. אפשר לציין יותר מסיבה אחת.
            </p>
            <h3>בקשה בשל לקות למידה</h3>
            <p>
              מגישים דו״ח אבחון תפקודי למידה מאיש מקצוע המוסמך לאבחן לקויות למידה אצל מבוגרים.
              האבחון יכול להיות דידקטי או פסיכודידקטי, כל עוד הוא בודק את תפקודי הלמידה.
            </p>
            <p>
              אבחון עדכני הוא אבחון שנערך אחרי גיל <bdi dir="ltr">18</bdi>, או אבחון שנערך אחרי גיל{' '}
              <bdi dir="ltr">16</bdi> ולא עברו <bdi dir="ltr">5</bdi> שנים מיום עריכתו.
            </p>
            <p>
              לצד האבחון מצרפים שאלון למאבחן ומסמכי רקע מגיל צעיר. כדאי למסור את השאלון למאבחן לפני
              תחילת האבחון. האבחון צריך לבדוק את התפקוד בשפת האם; אם נבחנים בשפה אחרת, עליו לכלול גם
              נתונים על התפקוד בשפת הבחינה.
            </p>
            <p>
              לאבחון מת״ל עדכני אין צורך להוסיף שאלון למאבחן, אך עדיין צריך לצרף מסמכי רקע מגיל
              צעיר.
            </p>
            <p>
              ללקות כתיבה בלבד מאל״ו מפרסם כלל נפרד: הערכה אחרי גיל <bdi dir="ltr">12</bdi> שלא עברו{' '}
              <bdi dir="ltr">5</bdi> שנים מיום עריכתה, עם חריג להערכה שנעשתה אחרי גיל{' '}
              <bdi dir="ltr">18</bdi>. אין להחיל את כלל גיל <bdi dir="ltr">16/18</bdi> על קשב,
              אוטיזם או מגבלה גופנית או נפשית. רשימת המסמכים לכל אחת מהסיבות האלה מופיעה בטופס הבקשה
              להתאמות באתר מאל״ו.
            </p>
            <p>
              המלצות המאבחן אינן מאושרות אוטומטית. מאל״ו קובע את התנאים לפי מאפייני הבחינה והחומר
              שהוגש.
            </p>
          </section>

          <section aria-labelledby="separate-requests" className={styles.section}>
            <h2 id="separate-requests">האם מסמך אחד תופס גם בבחינה וגם במוסד</h2>
            <p>
              אישור לתנאים מותאמים בפסיכומטרי אינו מעניק אוטומטית תנאים באמירנט. מאל״ו דורש בקשה
              נפרדת לכל בחינה, גם אם כבר אושרו תנאים לבחינה אחרת.
            </p>
            <p>
              החל ממועד דצמבר <bdi dir="ltr">2026</bdi>, הבחינה הפסיכומטרית המותאמת אינה כוללת
              אנגלית. אם אתם צריכים התאמות באנגלית, נבחנים באמירנט ומגישים בקשה נפרדת לבחינה.
            </p>
            <p>
              המסמך שמוגש למאל״ו אינו מחליף בקשה למוסד הלימודים. את ההתאמות בלימודים ובבחינות
              האקדמיות קובע המוסד לפי הכללים שלו.
            </p>
          </section>

          <section aria-labelledby="faq" className={styles.section}>
            <h2 id="faq">שאלות נפוצות</h2>
            {questions.map(({ question, answer }) => (
              <div key={question} className={styles.question}>
                <h3>{question}</h3>
                <p>{answer}</p>
              </div>
            ))}
          </section>

          <nav aria-label="מדריכים נוספים" className={styles.related}>
            <Link href="/psychometric-dates">מועדי הפסיכומטרי</Link>
            <Link href="/psychometric-two-domain">הפסיכומטרי הדו־תחומי</Link>
            <Link href="/sekhem-calculator">מחשבון סכם</Link>
            <Link href="/calculator">מחשבון סיכויי קבלה</Link>
          </nav>
        </article>
      </main>
    </WayPageShell>
  );
}
