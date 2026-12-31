// @vitest-environment jsdom

import { render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
vi.mock('server-only', () => ({}));
vi.mock('@/components/WayPageShell', () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
import Page, { metadata } from './page';

afterEach(() => {
  vi.useRealTimers();
});

it('expires the December forecast in the visible FAQ and schema after January 20', () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime('2027-01-20T22:00:00Z');
  const { container } = render(<Page />);
  expect(container.textContent).not.toContain('20.1.2027');
});

it('renders the indexable calculator explanation and sends guests to the existing journey', () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime('2027-01-20T21:59:59Z');
  const { container } = render(<Page />);
  const main = screen.getByRole('main');
  expect(within(main).getByRole('heading', { level: 1 }).textContent).toBe(
    'לאן אני מתקבל/ת עם הציונים שלי?',
  );
  expect(within(main).getAllByRole('link', { name: /בדקו.*לאן אתם מתקבלים/ })).toHaveLength(2);
  expect(
    within(main)
      .getAllByRole('link', { name: /בדקו.*לאן אתם מתקבלים/ })
      .every((link) => link.getAttribute('href') === '/app/calculator'),
  ).toBe(true);
  expect(within(main).getAllByRole('listitem')).toHaveLength(4);
  const scores = within(main).getByText('הציונים שלי').closest('li')!;
  expect(scores.textContent).toContain('נבחנתם בדצמבר 2026 ואילך?');
  expect(scores.querySelector('a')?.getAttribute('href')).toBe(
    '/psychometric-two-domain#admissions',
  );
  expect(within(main).getByRole('table').textContent).toContain('680–699');
  expect(within(main).getByText('680–699').getAttribute('dir')).toBe('ltr');
  expect(within(main).getByRole('table').textContent).toContain('105 ומעלה');
  expect(within(main).queryByRole('link', { name: 'לימודים ללא פסיכומטרי' })).toBeNull();
  expect(main.textContent).not.toMatch(/כל התארים|%|שנבדק|לא אומת|אומתו|בדקו באתר המוסד/);
  const coreAnswers = main.querySelector<HTMLElement>('#core-answers')!;
  expect(coreAnswers).toBeTruthy();
  const nonCoreText = main.cloneNode(true) as HTMLElement;
  nonCoreText.querySelector('#core-answers')?.remove();
  expect(nonCoreText.textContent).not.toMatch(/מתואם/);
  expect(coreAnswers.previousElementSibling?.tagName).toBe('HEADER');
  expect(coreAnswers.nextElementSibling?.getAttribute('aria-labelledby')).toBe('how-it-works');
  expect(coreAnswers.textContent).not.toMatch(/מקור|נבדק|עודכן|לא פורסם|טרם פורסם/);
  expect(within(coreAnswers).getByRole('heading', { level: 2 }).id).toBe('psychometric-650');
  expect(within(coreAnswers).getByRole('heading', { level: 2 }).textContent).toBe(
    'לאן אני יכול להתקבל עם פסיכומטרי 650?',
  );
  const answerParagraph = within(coreAnswers).getByRole('heading', {
    level: 2,
  }).nextElementSibling!;
  expect(answerParagraph.textContent).toBe(
    'עם פסיכומטרי 650, התשובה לשאלה לאן אתם יכולים להתקבל נקבעת יחד עם ממוצע הבגרות שלכם. הפסיכומטרי מצטרף לציוני הבגרות ונכנס לסכם לפי הכללים של כל תוכנית, ולכן אותו 650 נותן תוצאה שונה בכל תוכנית. הזינו את הבגרות ואת הפסיכומטרי במחשבון סיכויי הקבלה, וראו בכל תוכנית שבחרתם אם אתם עומדים בתנאי הציון.',
  );
  expect(
    Array.from(coreAnswers.querySelectorAll('h3[id]')).map((el) => [el.id, el.textContent]),
  ).toEqual([
    ['sekhem-calculator-answer', 'איך מחשבים סכם?'],
    ['compare-universities', 'איך משווים בין אוניברסיטאות?'],
    ['psychology-admission', 'מה תנאי הקבלה לפסיכולוגיה?'],
    ['cs-admission', 'מה תנאי הקבלה למדעי המחשב?'],
    ['two-domain-psychometric', 'מה זה פסיכומטרי דו־תחומי?'],
    ['psychometric-dates-answer', 'מתי הפסיכומטרי הבא?'],
  ]);
  expect(
    coreAnswers.querySelector('#sekhem-calculator-answer')?.nextElementSibling?.textContent,
  ).toBe(
    'מחשבון הסכם של MyWay מחשב את הסכם שלכם לתוכנית אחת ומראה אותו מול הסף שפורסם לה. מזינים את ציוני הבגרות ואת הפסיכומטרי, והשקלול נעשה לפי הכללים של המוסד בתוכנית שבחרתם. רוצים לראות בכמה תוכניות אתם עומדים בתנאי הציון? בדקו את כולן יחד במחשבון סיכויי הקבלה.',
  );
  expect(coreAnswers.querySelector('#compare-universities')?.nextElementSibling?.textContent).toBe(
    'כדי להשוות בין אוניברסיטאות, משווים את תנאי הקבלה של אותו תחום לימוד. בעמודי התחומים תמצאו טבלת השוואה של מסלולי הקבלה והסף של כל תוכנית, בסולם של המוסד שלה. אחר כך מזינים את הציונים שלכם במחשבון סיכויי הקבלה ורואים איפה אתם עומדים בכל תוכנית.',
  );
  expect(coreAnswers.querySelector('#psychology-admission')?.nextElementSibling?.textContent).toBe(
    'תנאי הקבלה לפסיכולוגיה נקבעים בכל מוסד ובכל מסלול קבלה בנפרד, בסולם של אותו מוסד: סכם, ציון התאמה, ציון פסיכומטרי או ממוצע בגרות. בעמוד הפסיכולוגיה של MyWay תמצאו טבלת השוואה של המסלולים והספים, ואז תוכלו להזין את הציונים שלכם ולראות איפה אתם עומדים.',
  );
  expect(coreAnswers.querySelector('#cs-admission')?.nextElementSibling?.textContent).toBe(
    'תנאי הקבלה למדעי המחשב משתנים בין המוסדות, וכל מוסד מפרסם אותם בסולם שלו: סכם, ציון התאמה, ציון מתואם או ממוצע בגרות. בעמוד מדעי המחשב של MyWay תמצאו טבלת ספים לפי מוסד ומסלול, ואז תוכלו לבדוק במחשבון סיכויי הקבלה אם הציונים שלכם עומדים בתנאי הציון.',
  );
  expect(
    coreAnswers.querySelector('#two-domain-psychometric')?.nextElementSibling?.textContent,
  ).toBe(
    'ממועד דצמבר 2026 הבחינה הפסיכומטרית היא דו־תחומית: חשיבה מילולית וחשיבה כמותית, במשקל שווה בציון הדו־תחומי, שניתן בסולם 200–800. האנגלית נבחנת בנפרד בבחינת אמירנט. בעמוד הפסיכומטרי הדו־תחומי תראו מה השתנה בבחינה ואיזה ציון נחשב בקבלה בכל מוסד, ואז תזינו את הציון שלכם במחשבון סיכויי הקבלה.',
  );
  expect(
    coreAnswers.querySelector('#psychometric-dates-answer')?.nextElementSibling?.textContent,
  ).toBe(
    'המועד הבא של הבחינה הפסיכומטרית הוא 18–19.4.2027, וההרשמה אליו נסגרת ב־10.2.2027. אחריו מתקיימים מועדים ב־1.7.2027, ב־6–7.9.2027 וב־24,26.12.2027. בעמוד מועדי הפסיכומטרי תמצאו את כל התאריכים, את מועד סיום ההרשמה לכל מועד ואת המועד הפסיכומטרי שנחשב לכל סמסטר, כדי שתבחרו את המועד שמתאים לתוכנית שלכם.',
  );
  const coreLinksHeading = within(coreAnswers).getByRole('heading', {
    level: 3,
    name: 'כל מה שצריך כדי לבדוק לאן אתם מתקבלים',
  });
  expect(
    Array.from(coreLinksHeading.nextElementSibling!.querySelectorAll('a')).map((a) => [
      a.textContent,
      a.getAttribute('href'),
    ]),
  ).toEqual([
    ['מחשבון סכם', '/sekhem-calculator'],
    ['השוואת מוסדות לימוד לפי תחום', '/institutions'],
    ['תנאי קבלה לפסיכולוגיה', '/programs/psychology'],
    ['תנאי קבלה למדעי המחשב', '/programs/cs'],
    ['פסיכומטרי דו־תחומי', '/psychometric-two-domain'],
    ['מועדי פסיכומטרי 2027', '/psychometric-dates'],
  ]);
  expect(
    within(coreAnswers)
      .getAllByRole('link')
      .slice(0, 10)
      .map((a) => [a.textContent, a.getAttribute('href')]),
  ).toEqual([
    ['במחשבון סיכויי הקבלה', '/app/calculator'],
    ['מחשבון הסכם של MyWay', '/sekhem-calculator'],
    ['במחשבון סיכויי הקבלה', '/app/calculator'],
    ['בעמודי התחומים', '/programs'],
    ['במחשבון סיכויי הקבלה', '/app/calculator'],
    ['בעמוד הפסיכולוגיה של MyWay', '/programs/psychology'],
    ['בעמוד מדעי המחשב של MyWay', '/programs/cs'],
    ['במחשבון סיכויי הקבלה', '/app/calculator'],
    ['בעמוד הפסיכומטרי הדו־תחומי', '/psychometric-two-domain'],
    ['בעמוד מועדי הפסיכומטרי', '/psychometric-dates'],
  ]);
  expect(metadata.alternates?.canonical).toBe('https://findmyway.co.il/calculator');
  expect(metadata.robots).toBeUndefined();

  const graph = JSON.parse(
    container.querySelector('script[type="application/ld+json"]')!.textContent!,
  )['@graph'];
  expect(
    graph.find((node: { '@type': string }) => node['@type'] === 'WebApplication').featureList,
  ).toEqual(['מה ללמוד', 'איפה ללמוד', 'הציונים שלי', 'האפשרויות שלי']);
  const faq = graph.filter((node: { '@type': string }) => node['@type'] === 'FAQPage');
  expect(faq).toHaveLength(1);
  const questions = faq[0].mainEntity;
  expect(questions).toHaveLength(7);
  expect(questions.at(-1).acceptedAnswer.text).toContain(
    'ציוני מועד דצמבר 2026 צפויים להתפרסם ב־20.1.2027, לפי מאל״ו.',
  );
  for (const item of questions) {
    const details = within(main).getByText(item.name).closest('details')!;
    expect(details.querySelector('p')!.textContent).toBe(item.acceptedAnswer.text);
  }
});
