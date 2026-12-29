// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
vi.mock('@/context/AuthContext', () => ({ useAuth: () => ({ loading: false, user: null }) }));
vi.mock('next/navigation', () => ({ usePathname: () => '/psychometric-accommodations' }));
import { psychometricAccommodationUrls } from '@/data/psychometricAccommodationUrls';
import Page, { generateMetadata } from './page';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2027-02-10T21:59:59Z'));
});

afterEach(() => {
  vi.useRealTimers();
});

it('renders the approved answer and official-source policy in the page HTML', () => {
  render(<Page />);
  const main = screen.getByRole('main');
  expect(main.getAttribute('dir')).toBe('rtl');
  expect(within(main).getByRole('heading', { level: 1 }).textContent).toBe(
    'התאמות לפסיכומטרי: איזה אבחון, לכמה זמן, והאם הוא תופס גם במוסד?',
  );
  expect(
    within(main)
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent),
  ).toEqual([
    'אילו התאמות אפשר לקבל',
    'עד מתי מגישים',
    'מי יכול לבקש, ומה שולחים',
    'האם מסמך אחד תופס גם בבחינה וגם במוסד',
    'שאלות נפוצות',
  ]);
  expect(main.textContent).toContain(
    'אישור לבחינה הפסיכומטרית אינו עובר אוטומטית לאמירנט ולא למוסד הלימודים.',
  );
  expect(within(main).getByRole('heading', { level: 1 }).closest('header')?.textContent).toContain(
    'שאלון למאבחן, למעט באבחון מת״ל עדכני',
  );
  expect(main.textContent).toContain('אבחון שנערך אחרי גיל 16 ולא עברו 5 שנים מיום עריכתו.');
  expect(main.textContent).toContain('לצד האבחון מצרפים שאלון למאבחן ומסמכי רקע מגיל צעיר.');
  expect(main.textContent).toContain('לאבחון מת״ל עדכני אין צורך להוסיף שאלון למאבחן');
  expect(main.textContent).toContain(
    'רשימת המסמכים לכל אחת מהסיבות האלה מופיעה בטופס הבקשה להתאמות באתר מאל״ו.',
  );
  expect(main.textContent).toContain('מאל״ו דורש בקשה נפרדת לכל בחינה');
  expect(main.textContent).not.toMatch(/מגיע לכם|מאושרות תמיד|תוקף.*קשב/);
  expect(main.querySelector('a[href="/amirnet"]')).toBeNull();
  expect(main.querySelectorAll('a[href^="https://"]')).toHaveLength(0);
  expect(psychometricAccommodationUrls.accommodations).toMatch(/nite\.org\.il/);
  expect(psychometricAccommodationUrls.institutional).toMatch(/gov\.il/);
  expect(main.textContent).not.toMatch(/נכון ל|קישור רשמי|מקור|נבדק ב|עודכן ב|פורסם/);
  for (const number of main.querySelectorAll('bdi')) expect(number.getAttribute('dir')).toBe('ltr');
});

it('separates available and excluded accommodations and shows only published open deadlines', () => {
  render(<Page />);
  const options = screen.getByRole('region', { name: 'אילו התאמות אפשר לקבל' });
  const [available, excluded] = within(options).getAllByRole('list');
  expect(within(available).getAllByRole('listitem')).toHaveLength(11);
  expect(available.textContent).toContain('תוספת זמן (הארכת זמן) בחלק מהבחינה או בכולה');
  expect(available.textContent).toContain('השמעת חלק מן הבחינה או כולה');
  expect(
    within(excluded)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual([
    'שימוש במילון',
    'פטור מחלקים כלשהם בבחינה',
    'הסברים לשאלות',
    'סימון התשובה בחוברת הבחינה',
  ]);
  const deadlines = screen.getByRole('region', { name: 'עד מתי מגישים' });
  expect(deadlines.textContent).toContain('למועד אפריל 2027: עד 10.2.2027.');
  expect(deadlines.textContent).toContain(
    'לפחות חודשיים לפני סיום ההרשמה, כי הבדיקה נמשכת עד 25 ימי עבודה',
  );
  expect(deadlines.textContent).toContain('בהרשמה מאוחרת אין בחינה בתנאים מותאמים.');
  expect(
    within(deadlines)
      .getAllByRole('row')
      .map((row) => Array.from(row.children, (cell) => cell.textContent)),
  ).toEqual([
    ['מועד הבחינה', 'מועד אחרון לבקשת התאמות'],
    ['18–19.4.2027', '10.2.2027'],
    ['1.7.2027', '13.5.2027'],
    ['6–7.9.2027', '12.7.2027'],
  ]);
});

it.each([
  ['2027-02-10T22:00:00Z', '10.2.2027', 'יולי 2027', '13.5.2027'],
  ['2027-05-13T21:00:00Z', '13.5.2027', 'ספטמבר 2027', '12.7.2027'],
])(
  'rolls the table, FAQ and description forward at Jerusalem midnight %s',
  (now, expired, month, next) => {
    vi.setSystemTime(new Date(now));
    render(<Page />);
    expect(screen.getByRole('main').textContent).not.toContain(expired);
    expect(screen.getByRole('table').textContent).toContain(next);
    expect(
      screen.getByText(`עד מתי מגישים בקשה להתאמות למועד ${month}?`).nextElementSibling
        ?.textContent,
    ).toContain(`עד ${next},`);
    expect(
      screen.getByText('איך מקבלים הארכת זמן בפסיכומטרי?').nextElementSibling?.textContent,
    ).toContain(`למועד ${month} מגישים עד ${next}.`);
    expect(generateMetadata().description).toContain(month);
  },
);

it('keeps general guidance without an empty table once the final deadline passes', () => {
  vi.setSystemTime(new Date('2027-07-12T21:00:00Z'));
  render(<Page />);
  expect(screen.queryByRole('table')).toBeNull();
  expect(screen.getByRole('main').textContent).not.toContain('12.7.2027');
  expect(screen.getByText('עד מתי מגישים בקשה להתאמות בפסיכומטרי?')).toBeTruthy();
  expect(screen.getByText('איך מקבלים הארכת זמן בפסיכומטרי?').nextElementSibling?.textContent).toBe(
    'מגישים למאל״ו בקשה להתאמות עם אבחון או מסמך עדכני. הארכת זמן (בלשון מאל״ו: תוספת זמן) ניתנת בחלק מהבחינה או בכולה, לפי הקושי המתועד שלכם.',
  );
  expect(generateMetadata().description).not.toContain('2027');
});

it('keeps a single FAQPage identical to the nine visible questions and answers', () => {
  const { container } = render(<Page />);
  const faqs = Array.from(container.querySelectorAll('script[type="application/ld+json"]'))
    .flatMap((script) => JSON.parse(script.textContent!)['@graph'])
    .filter((entity) => entity['@type'] === 'FAQPage');
  expect(faqs).toHaveLength(1);
  const [faq] = faqs;
  expect(faq.mainEntity).toHaveLength(9);
  expect(faq.mainEntity[0].acceptedAnswer.text).toContain('לאבחון מת״ל עדכני אין צורך בשאלון');
  expect(faq.mainEntity[5].name).toBe('עד מתי מגישים בקשה להתאמות למועד אפריל 2027?');
  expect(faq.mainEntity[5].acceptedAnswer.text).toContain('עד 10.2.2027, יום סיום ההרשמה למועד.');
  expect(faq.mainEntity[6].acceptedAnswer.text).toContain('בלי פירוט סוג הלקות');
  expect(faq.mainEntity[7].acceptedAnswer.text).toContain('לא אוטומטית');
  expect(faq.mainEntity[8]).toEqual({
    '@type': 'Question',
    name: 'איך מקבלים הארכת זמן בפסיכומטרי?',
    acceptedAnswer: {
      '@type': 'Answer',
      text: 'מגישים למאל״ו בקשה להתאמות עם אבחון או מסמך עדכני. הארכת זמן (בלשון מאל״ו: תוספת זמן) ניתנת בחלק מהבחינה או בכולה, לפי הקושי המתועד שלכם. למועד אפריל 2027 מגישים עד 10.2.2027.',
    },
  });
  const visible = Array.from(container.querySelectorAll('section[aria-labelledby="faq"] div'));
  expect(faq.mainEntity).toEqual(
    visible.map((item) => ({
      '@type': 'Question',
      name: item.querySelector('h3')!.textContent,
      acceptedAnswer: { '@type': 'Answer', text: item.querySelector('p')!.textContent },
    })),
  );
});

it('sets the exact search metadata and self-canonical URL', () => {
  const metadata = generateMetadata();
  expect(metadata.title).toEqual({
    absolute: 'התאמות בפסיכומטרי (הקלות, הארכת זמן): מה מקבלים ועד מתי מגישים | MyWay',
  });
  expect(metadata.description).toBe(
    'תוספת זמן, מפע״ם, השמעת הבחינה, מחשבון ועוד: אילו התאמות מאל״ו מאשר, איזה אבחון צריך, ועד מתי מגישים לכל מועד, כולל אפריל 2027.',
  );
  expect(metadata.alternates?.canonical).toBe(
    'https://findmyway.co.il/psychometric-accommodations',
  );
});
