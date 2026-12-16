import { cache } from 'react';
import { psychometricDates, psychometricFacts } from '@/data/psychometricDates';
import {
  formatPsychometricDate,
  getJerusalemDate,
  getSittingStatuses,
} from '@/lib/psychometricDates';

const monthYear = new Intl.DateTimeFormat('he-IL', {
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Jerusalem',
});

function joinDates(dates: string[], conjunction = ' ו־') {
  return dates.length > 1
    ? dates.slice(0, -1).join(', ') + conjunction + dates.at(-1)
    : dates.join('');
}

interface Question {
  question: string;
  answer: string;
  link?: { text: string; href: string };
}

// Share one Jerusalem calendar day between generateMetadata and the page.
export const getSchedule = cache(() => {
  const now = new Date();
  const statuses = getSittingStatuses(psychometricDates, now);
  const [next, ...later] = statuses.filter((row) => row.registrationOpen).map((row) => row.sitting);
  const year = (next ?? psychometricDates.at(-1)!).testDays[0].slice(0, 4);
  const deadline = next && formatPsychometricDate(next.registrationDeadline);
  const december = statuses.find(({ sitting }) =>
    sitting.testDays[0].startsWith(psychometricFacts.reform.from),
  )?.sitting;
  const forecast = december?.scoresForecast && formatPsychometricDate(december.scoresForecast);
  const reformMonth = monthYear.format(new Date(psychometricFacts.reform.from + '-01'));
  const price = psychometricFacts.ordinaryRegistration.price;
  const description =
    (next ? `המועד הבא: ${next.displayLabel}, הרשמה עד ${deadline}. ` : '') +
    'כל מועדי הפסיכומטרי בטבלה אחת: סיום הרשמה, אזורי בחינה ושפות' +
    (forecast ? `, ציוני ${reformMonth} ב־${forecast}` : '') +
    ' ואיזה מועד נחשב לאיזה סמסטר.';

  const answer = [
    next &&
      `המועד הבא של הבחינה הפסיכומטרית: ${next.displayLabel}, וההרשמה אליו נסגרת ב־${deadline}.`,
    later.length > 0 &&
      `אחריו: ${joinDates(later.map((s) => `${s.displayLabel} (הרשמה עד ${formatPsychometricDate(s.registrationDeadline)})`))}.`,
    forecast && `ציוני מועד ${reformMonth} צפויים ב־${forecast}.`,
    `מחיר ההרשמה: ${price} ₪.`,
    'בטבלה למטה תמצאו גם אזורי בחינה, שפות ואיזה מועד נחשב לאיזה סמסטר.',
  ]
    .filter(Boolean)
    .join(' ');

  const questions: Question[] = [];
  if (next) {
    const following = later.length
      ? `, ואחריו יש מועדים ${joinDates(
          later.map((s) => 'ב־' + s.displayLabel),
          ' ו',
        )}`
      : '';
    questions.push(
      {
        question: 'מתי הפסיכומטרי הבא?',
        answer: `ב־${next.displayLabel}. ההרשמה למועד הזה נסגרת ב־${deadline}${following}.`,
      },
      {
        question: `עד מתי נרשמים לפסיכומטרי של ${monthYear.format(new Date(next.testDays[0]))}?`,
        answer: `עד ${deadline}. זה גם התאריך האחרון לבקשת בחינה בתנאים מותאמים במועד הזה.`,
        link: { text: 'בחינה בתנאים מותאמים', href: '/psychometric-accommodations' },
      },
    );
  }
  if (forecast)
    questions.push({
      question: `מתי יוצאים ציוני הפסיכומטרי של ${reformMonth}?`,
      answer: `התחזית של מאל״ו לדיווח הציונים היא ${forecast}. זה המועד הראשון של הבחינה הדו־תחומית.`,
      link: { text: 'הבחינה הדו־תחומית', href: '/psychometric-two-domain' },
    });
  questions.push(
    {
      question: 'כמה עולה הבחינה הפסיכומטרית?',
      answer: `${price} ₪ בהרשמה רגילה למועדי אפריל, יולי וספטמבר 2027.`,
    },
    {
      question: 'יש פרק אנגלית בפסיכומטרי?',
      answer: `לא. מ${reformMonth} הבחינה דו־תחומית: ${psychometricFacts.reform.domains.join(' ו')}. את האנגלית בודקת בחינה נפרדת, בחינת אמירנט, ונרשמים אליה בנפרד.`,
      link: { text: 'בחינת אמירנט', href: '/amirnet' },
    },
  );
  return { today: getJerusalemDate(now), statuses, year, description, answer, questions };
});
