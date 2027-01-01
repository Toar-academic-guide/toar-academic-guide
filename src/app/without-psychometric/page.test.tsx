// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('@/components/WayPageShell', () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock('@/server/catalogue/queries', async () => {
  const { getStaticCataloguePrograms, getStaticCatalogueInstitutions } =
    await import('@/lib/catalogueStatic');
  return {
    listCataloguePrograms: async () => ({ data: getStaticCataloguePrograms() }),
    listCatalogueInstitutions: async () => ({ data: getStaticCatalogueInstitutions() }),
  };
});
vi.mock('@/lib/sekhemCalculatorSupport', () => ({
  loadSekhemCalculatorOfferings: async () => [{ programId: 'tau_business', institutionId: 'tau' }],
  canLinkToSekhemCalculator: () => true,
}));

import Page, { metadata } from './page';
import sitemap from '@/app/sitemap';
import alternatives from '@/data/admissionAlternatives.json';

it('renders official sourced routes in numeric order, preserving cycle and conditional requirements', async () => {
  render(await Page());
  const rows = within(screen.getByRole('region', { name: 'מסלולים לפי ממוצע בגרות' }))
    .getAllByRole('row')
    .slice(1);
  const averages = rows.map((row) => row.querySelector('td')?.textContent ?? '');
  const numbers = averages.map((average) =>
    Number(average.match(/\d+(?:\.\d+)?/)?.[0] ?? Infinity),
  );
  expect(numbers).toEqual([...numbers].sort((a, b) => a - b));
  expect(rows.length).toBeGreaterThan(15);
  for (const row of rows) {
    expect(within(row).queryByRole('link', { name: 'תנאי הקבלה באתר המוסד' })).toBeNull();
    expect(row.textContent).not.toContain('מקור');
    expect(within(row).queryByText('10.11.2026')).toBeNull();
    expect(row.textContent).not.toMatch(/נבדק/);
  }
  const psychology = rows.find((row) => row.textContent?.includes('פסיכולוגיה — דו־מחלקתי'))!;
  expect(psychology.textContent).toContain('ההרשמה סגורה');
  expect(psychology.textContent).toContain('113');
  expect(within(psychology).queryByRole('link', { name: 'בדקו במחשבון' })).toBeNull();
  const haifa = rows.find((row) => row.textContent?.includes('מדעי המחשב — מסלול אופק'))!;
  expect(haifa.textContent).toContain('מסלול מותנה החל מתשפ״ז');
  expect(haifa.textContent).toContain('מספר המקומות מוגבל והקבלה נתונה לשיקול ועדה');
  expect(within(haifa).queryByRole('link', { name: 'בדקו במחשבון' })).toBeNull();
  const jmc = rows.filter((row) => row.textContent?.includes('המרכז האקדמי הרב־תחומי ירושלים'));
  expect(jmc).toHaveLength(2);
  expect(jmc.map((row) => row.querySelector('td')?.textContent)).toEqual([
    'ממוצע בגרות משוקלל 95',
    'ממוצע בגרות משוקלל 100',
  ]);
  expect(jmc[0].textContent).toContain('מבחן תי״ל');
});

it('links the two economics routes and keeps the HUJI programme scale', async () => {
  render(await Page());
  const links = screen.getAllByRole('link', { name: 'השוואת מוסדות לכלכלה' });
  expect(links).toHaveLength(2);
  for (const link of links) expect(link.getAttribute('href')).toBe('/programs/economics');
  const rows = links.map((link) => link.closest('tr')!.textContent);
  expect(rows).toContainEqual(
    expect.stringContaining('11.00 בסולם האוניברסיטה; ראויים לקידום 10.65'),
  );
  expect(rows).toContainEqual(expect.stringContaining('מנהל עסקים — כלכלה חד־מחלקתי'));
});

it('keeps source-only identities off internal programme and calculator links', async () => {
  render(await Page());
  for (const name of ['סטטיסטיקה ומדע הנתונים', 'מדעי התזונה', 'רוקחות', 'הנדסת הסביבה']) {
    const row = screen.getByRole('heading', { name }).closest('tr')!;
    expect(within(row).queryAllByRole('link')).toHaveLength(0);
    expect(row.textContent).not.toContain('10.11.2026');
  }
  const business = screen
    .getAllByRole('heading', { name: 'מנהל עסקים' })
    .map((heading) => heading.closest('tr')!)
    .find((row) => row.textContent?.includes('אוניברסיטת תל אביב'))!;
  expect(within(business).getByRole('link', { name: 'בדקו במחשבון' }).getAttribute('href')).toBe(
    '/sekhem-calculator?program=tau_business',
  );
});

it('publishes a self-canonical indexable route in the sitemap', async () => {
  expect(metadata.alternates?.canonical).toBe('https://findmyway.co.il/without-psychometric');
  expect(metadata.robots).toBeUndefined();
  const entries = (await sitemap()).filter((entry) => entry.url === metadata.alternates?.canonical);
  expect(entries).toHaveLength(1);
  expect(entries[0].lastModified).toBe('2027-01-01');
});

it('links the five exemption routes, accommodations and calculator before the prep comparison', async () => {
  render(await Page());
  expect(metadata.title).toEqual({
    absolute: 'לימודים בלי פסיכומטרי ופטור מפסיכומטרי: כל המסלולים | MyWay',
  });
  expect(metadata.description).toBe(
    'כל הדרכים לפטור מפסיכומטרי במקום אחד: קבלה לפי ממוצע בגרות, מכינה, SAT, הנדסאי, תואר קודם ומסלולים ייעודיים. בדקו לאן הבגרות שלכם כבר מספיקה.',
  );
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('לימודים בלי פסיכומטרי');
  const map = screen.getByRole('region', { name: 'פטור מפסיכומטרי: כל הדרכים להתקבל בלי המבחן' });
  expect(map.getAttribute('aria-labelledby')).toBe('exemption-heading');
  expect(map.nextElementSibling?.getAttribute('aria-labelledby')).toBe('prep-choice-heading');
  expect(
    (map.textContent ?? '').replace(
      'הממוצע לא מספיק? כאן תמצאו איך נרשמים לשיפור בגרות למועד קיץ 2027.',
      '',
    ),
  ).not.toMatch(/\d|האוניברסיטה הפתוחה|מקור|נבדק/);
  expect(
    within(map)
      .getAllByRole('link')
      .map((link) => link.getAttribute('href')),
  ).toEqual([
    '/bagrut-improvement',
    '#routes-heading',
    '/programs/prep',
    '#sat-heading',
    '/institutions/haifa',
    '/institutions/tau',
    '/psychometric-accommodations',
    '/calculator',
  ]);
  for (const hash of ['#routes-heading', '#sat-heading']) {
    expect(document.querySelector(hash)?.tagName).toBe('H2');
  }
});

it('renders all five SAT rows with the approved exclusions and one matching eight-item FAQ', async () => {
  const { container } = render(await Page());
  const sat = screen.getByRole('table', { name: alternatives.sat.title });
  const rows = within(sat).getAllByRole('row').slice(1);
  expect(rows).toHaveLength(5);
  for (const [index, expected] of alternatives.sat.rows.entries()) {
    expect([...rows[index].querySelectorAll('th,td')].map((cell) => cell.textContent)).toEqual(
      Object.values(expected),
    );
  }
  expect(rows[1].textContent).not.toContain('תשפ״ה');
  expect(rows[4].textContent).toContain('רק למועמדים עם תעודת בגרות או תעודת תיכון מחו״ל');
  expect(sat.querySelectorAll('a,input')).toHaveLength(0);
  const nodes = [...container.querySelectorAll('main script[type="application/ld+json"]')].flatMap(
    (script) => JSON.parse(script.textContent!)['@graph'],
  );
  const faq = nodes.filter((node) => node['@type'] === 'FAQPage');
  expect(faq).toHaveLength(1);
  const questions = [
    ...alternatives.prep.faq,
    ...alternatives.sat.faq,
    ...alternatives.exemption.faq,
  ];
  expect(questions).toHaveLength(8);
  const section = screen.getByRole('region', { name: 'שאלות נפוצות' });
  expect(
    within(section)
      .getAllByRole('heading', { level: 3 })
      .slice(-2)
      .map((h) => h.textContent),
  ).toEqual(['מי פטור מפסיכומטרי?', 'יש פטור מפסיכומטרי ללקויי למידה?']);
  expect(
    within(section).getByRole('link', { name: 'התאמות בפסיכומטרי' }).getAttribute('href'),
  ).toBe('/psychometric-accommodations');
  expect(faq[0].mainEntity).toEqual(
    questions.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  );
  for (const { question, answer } of questions)
    expect(screen.getByRole('heading', { name: question }).nextElementSibling?.textContent).toBe(
      answer,
    );
  const prep = screen.getByRole('region', { name: alternatives.prep.title });
  expect(prep.textContent).toContain('באוניברסיטת חיפה, לדוגמה');
  expect(within(prep).getByRole('link', { name: 'מכינה קדם־אקדמית' }).getAttribute('href')).toBe(
    '/programs/prep',
  );
});

it('links all three accounting routes to the comparison and uses the HUJI scale', async () => {
  const { container } = render(await Page());
  const links = container.querySelectorAll('a[href="/programs/accounting"]');
  expect(links).toHaveLength(3);
  for (const id of ['huji', 'haifa', 'tau']) {
    const row = container.querySelector(`a[href="/programs/${id}_accounting"]`)!.closest('tr')!;
    expect(
      within(row).getByRole('link', { name: 'השוואת מוסדות לחשבונאות' }).getAttribute('href'),
    ).toBe('/programs/accounting');
    if (id === 'huji')
      expect(row.cells[0].textContent).toBe(
        'ממוצע בגרות 11.00 בסולם האוניברסיטה; ראויים לקידום 10.65',
      );
  }
});

it('isolates the Haifa architecture interview date range in LTR bdi', async () => {
  render(await Page());
  const row = screen
    .getAllByRole('heading', { name: 'אדריכלות' })
    .map((heading) => heading.closest('tr')!)
    .find((tr) => tr.textContent?.includes('אוניברסיטת חיפה'))!;
  const bdiTexts = [...row.querySelectorAll('bdi[dir="ltr"]')].map((el) => el.textContent);
  expect(bdiTexts).toContain('2–3.03.2027');
});

it('links social work above more routes and includes TAU four alternatives, Ariel, and HUJI rows', async () => {
  render(await Page());
  const link = screen.getByRole('link', { name: 'עבודה סוציאלית בלי פסיכומטרי' });
  expect(link.getAttribute('href')).toBe('/programs/social_work');
  const moreNav = screen.getByRole('navigation', { name: 'דרכים נוספות ללימודים' });
  expect(link.closest('p')?.nextElementSibling).toBe(moreNav);

  const tauRow = screen
    .getByRole('heading', { name: 'עבודה סוציאלית — אפיק קורסים מקוונים' })
    .closest('tr')!;
  expect(tauRow.cells[0].textContent).toBe('ממוצע בגרות משוקלל 95');
  expect(tauRow.textContent).toContain('סמסטר א׳ תשפ״ז');
  expect(tauRow.textContent).toContain('מבוא למדעי הפסיכולוגיה');
  expect(tauRow.textContent).toContain('צמיחה כלכלית וצדק חלוקתי');
  expect(tauRow.textContent).toContain('102');
  expect(tauRow.textContent).toContain('85');
  expect(tauRow.textContent).toContain('תואר ראשון או שני');
  expect(tauRow.textContent).toContain('תואר שלישי');
  expect(tauRow.textContent).not.toMatch(/ההרשמה פתוחה|פתוח להרשמה|מקור|נבדק/);
  expect(within(tauRow).getByRole('link', { name: 'עמוד התוכנית' }).getAttribute('href')).toBe(
    '/programs/tau_socialwork',
  );

  const socialWorkRows = screen
    .getAllByRole('heading', { name: 'עבודה סוציאלית' })
    .map((heading) => heading.closest('tr')!);
  const arielRow = socialWorkRows.find((tr) => tr.textContent?.includes('אוניברסיטת אריאל'))!;
  expect(arielRow.cells[0].textContent).toBe('ממוצע בגרות 105');
  expect(arielRow.textContent).toContain('גיל 20');
  expect(arielRow.textContent).toContain('103–104');
  expect(within(arielRow).getByRole('link', { name: 'עמוד התוכנית' }).getAttribute('href')).toBe(
    '/programs/ariel_socialwork',
  );

  const hujiRow = socialWorkRows.find((tr) => tr.textContent?.includes('האוניברסיטה העברית'))!;
  expect(hujiRow.cells[0].textContent).toBe('ממוצע בגרות 10.75 בסולם האוניברסיטה');
  expect(within(hujiRow).getByRole('link', { name: 'עמוד התוכנית' }).getAttribute('href')).toBe(
    '/programs/huji_socialwork',
  );
});
