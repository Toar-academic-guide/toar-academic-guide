// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
vi.mock('@/context/AuthContext', () => ({ useAuth: () => ({ loading: false, user: null }) }));
vi.mock('next/navigation', () => ({ usePathname: () => '/atuda' }));
import { atudaQuestions } from '@/data/atuda';
import Page, { metadata } from './page';

it('renders the 2027–2028 booklet values and complete selected-major tables', () => {
  render(<Page />);
  const main = screen.getByRole('main');
  expect(main.getAttribute('dir')).toBe('rtl');
  expect(within(main).getByRole('heading', { level: 1 }).textContent).toContain(
    'עתודה אקדמית 2027–2028',
  );
  for (const value of ['590', '28.02.2027', '10.2.2027', '18–19.4.2027', '10,500', '2,500']) {
    expect(main.textContent).toContain(value);
  }
  expect(main.textContent).not.toMatch(/28\.02\.26(?!\d)|28\.02\.2026|מובטח/);
  expect(main.textContent).not.toMatch(/נבדק\s*\d|17\.11\.2026/);
  const timelineNote = main.querySelector('section[aria-labelledby="timeline"] > p');
  expect(timelineNote?.textContent).toBe(
    'נבחנתם בדצמבר 2026? הציונים צפויים ב־20.1.2027, ומעבירים אותם למיטב עד 28.02.2027. עוד לא נבחנתם? נרשמים למועד אפריל (18–19.4.2027) עד 10.2.2027. זה המועד האחרון שנחשב לעתודה. לוח מועדי הפסיכומטרי המלא',
  );
  expect(
    Array.from(timelineNote?.querySelectorAll('strong') ?? []).map((el) => el.textContent),
  ).toEqual(['נבחנתם בדצמבר 2026?', 'עוד לא נבחנתם?']);
  expect(
    within(timelineNote as HTMLElement)
      .getByRole('link', { name: 'לוח מועדי הפסיכומטרי המלא' })
      .getAttribute('href'),
  ).toBe('/psychometric-dates');
  expect(main.textContent).not.toMatch(/צה״ל ממליץ להיבחן|4 ו־6\.12\.2026|14\.10\.2026|לפי מאל״ו/);
  const tables = within(main).getAllByRole('table');
  expect(tables).toHaveLength(3);
  expect(tables[0].querySelectorAll('tbody tr')).toHaveLength(8);
  expect(tables[1].querySelectorAll('tbody tr')).toHaveLength(9);
  expect(tables[2].querySelectorAll('tbody tr')).toHaveLength(9);
  for (const name of ['אלונים', 'אביבים']) {
    const row = Array.from(tables[1].querySelectorAll('tbody tr')).find((tr) =>
      tr.textContent?.includes(name),
    );
    expect(row?.lastElementChild?.textContent).toBe('לא צוין');
  }
  expect(main.textContent).toContain('פתיחת הכיתות במסלול פסגה מותנית באישור חיל הרפואה');
  expect(
    main.querySelector('a[href="/programs/technion_cs"]')?.closest('tr')?.textContent,
  ).toContain('מדעי המחשב');
  expect(main.querySelector('a[href="/programs/technion_softwareeng"]')).toBeNull();
  const accountingRow = within(tables[2]).getByRole('row', { name: /כלכלה וחשבונאות/ });
  const reichmanAccounting = within(accountingRow).getByText(
    'אוניברסיטת רייכמן (חשבונאות או מנהל עסקים בהתמחות בחשבונאות)',
  );
  expect(reichmanAccounting.closest('a')).toBeNull();
  expect(within(accountingRow).queryByRole('link', { name: /רייכמן/ })).toBeNull();
  expect(
    within(accountingRow).getByRole('link', { name: 'אוניברסיטת תל אביב' }).getAttribute('href'),
  ).toBe('/programs/tau_economics');
  expect(main.innerHTML).not.toContain('מקור');
  expect(main.innerHTML).not.toContain('עמ׳ ');
  expect(main.innerHTML).not.toContain('מידעון');
  expect(main.innerHTML).not.toContain('fliphtml5.com');
  expect(main.innerHTML).not.toContain('go.idf.il');
  expect(within(main).getByRole('link', { name: 'בדקו את הסיכוי שלכם במחשבון' })).toBeTruthy();
  for (const number of main.querySelectorAll('bdi')) expect(number.getAttribute('dir')).toBe('ltr');
});

it('keeps the five visible FAQ answers identical to schema and has breadcrumb only', () => {
  const { container } = render(<Page />);
  const graph = JSON.parse(
    container.querySelector('script[type="application/ld+json"]')!.textContent!,
  )['@graph'];
  expect(graph.map((item: { '@type': string }) => item['@type'])).toEqual([
    'FAQPage',
    'BreadcrumbList',
  ]);
  const visible = Array.from(container.querySelectorAll('section[aria-labelledby="faq"] > div'));
  expect(visible).toHaveLength(5);
  expect(visible[0].querySelectorAll('p bdi[dir="ltr"]')).toHaveLength(0);
  expect(atudaQuestions.map((item) => item.pages)).toEqual([
    'מידעון 2027–2028, עמ׳ 10, 35–36',
    'עמ׳ 10, 18',
    'עמ׳ 11, 18, 20',
    'עמ׳ 28',
    'עמ׳ 9',
  ]);
  expect(container.innerHTML).not.toContain('עמ׳ ');
  expect(container.innerHTML).not.toContain('מידעון');
  expect(visible[2].querySelector('h3 bdi[dir="ltr"]')?.textContent).toBe('2027–2028');
  expect(graph[0].mainEntity).toEqual(
    visible.map((item) => ({
      '@type': 'Question',
      name: item.querySelector('h3')!.textContent,
      acceptedAnswer: { '@type': 'Answer', text: item.querySelector('p')!.textContent },
    })),
  );
});

it('sets the exact metadata and self-canonical URL', () => {
  expect(metadata.title).toEqual({
    absolute: 'עתודה אקדמית 2027–2028: תנאי קבלה, 590 בפסיכומטרי ומועדים | MyWay',
  });
  expect(metadata.alternates?.canonical).toBe('https://findmyway.co.il/atuda');
  expect(metadata.description).not.toContain('מקור');
});

it('marks the 2027–2028 booklet for review after nine months', () => {
  vi.useFakeTimers();
  try {
    vi.setSystemTime(new Date('2027-08-18T00:00:00Z'));
    render(<Page />);
    expect(screen.getByText(/בדקו את המועדים באתר מתגייסים/)).toBeTruthy();
  } finally {
    vi.useRealTimers();
  }
});
