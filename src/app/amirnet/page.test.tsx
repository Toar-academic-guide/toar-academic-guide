// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

vi.mock('@/components/WayPageShell', () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

import { amirnetSourceUrls } from '@/data/amirnetSourceUrls';
import {
  AMIRNET_INSTITUTIONS,
  amirnetSummary,
  evaluateAmirnetScore,
  parseAmirnetScore,
} from '@/data/amirnetInstitutions';
import Page, { metadata } from './page';

it('renders nine institution rows from the single data source including Colman with an empty admission cell', () => {
  render(<Page />);
  const table = screen.getByRole('table', { name: /רמות אמירנט בתשעה מוסדות/ });
  const rows = within(table).getAllByRole('row').slice(1);
  expect(rows).toHaveLength(9);
  for (const row of rows) {
    expect(within(row).queryByRole('link', { name: 'עמוד המוסד הרשמי' })).toBeNull();
    expect(row.textContent).not.toContain('מקור');
    expect(row.querySelector('time')).toBeNull();
    expect(row.textContent).not.toContain('14.11.2026');
    expect(row.querySelectorAll('td:nth-child(-n+4) bdi[dir="ltr"]')).toHaveLength(3);
  }
  const rowFor = (name: string) =>
    rows.find((row) => within(row).getByRole('rowheader').textContent === name)!;
  expect(rowFor('הטכניון').textContent).toContain('103 ומטה');
  expect(rowFor('הטכניון').querySelectorAll('td bdi')[2].textContent).toBe('104–119');
  expect(rowFor('אוניברסיטת תל אביב').textContent).toContain('חריג לעולים');
  expect(rowFor('אוניברסיטת חיפה').textContent).toContain('50–84');
  expect(rowFor('אוניברסיטת חיפה').textContent).toContain('שני קורסי תוכן');
  expect(rowFor('האוניברסיטה הפתוחה').textContent).toContain('18 נקודות זכות');
  expect(rowFor('אוניברסיטת בן־גוריון').textContent).toContain('85–99');
  expect(rowFor('אוניברסיטת בר־אילן').textContent).toContain('לא פורסם סף דחייה');

  const colmanRow = rowFor('מכללת ניהול – לימודים אקדמיים');
  expect(colmanRow).toBeDefined();
  expect(colmanRow.querySelector('td[data-label="קבלה"]')?.textContent).toBe('');
  expect(colmanRow.querySelector('td[data-label="אחרי הפטור"]')?.textContent).toContain(
    'למתחילים מתשפ״ב ואילך נדרשים שני קורסי תוכן באנגלית גם לאחר הפטור.',
  );
  expect(table.textContent).not.toContain('רייכמן');
  expect(table.textContent).not.toContain('אריאל');
});

it('publishes matching visible FAQ answers, WebApplication JSON-LD, exact metadata and live internal links', () => {
  const { container } = render(<Page />);
  expect(metadata.title).toEqual({ absolute: 'רמות אמירנט ופטור באנגלית לפי מוסד | MyWay' });
  expect(metadata.alternates?.canonical).toBe('https://findmyway.co.il/amirnet');
  expect(metadata.robots).toBeUndefined();
  const main = screen.getByRole('main');
  expect(within(main).getByRole('heading', { level: 1 }).textContent).toBe(
    'מה אומר הציון באמירנט, והאם הוא יכול לחסום קבלה?',
  );
  expect(main.textContent).toContain('הכרה ברמה ממוסד אחר אינה אוטומטית');
  const script = container.querySelector('script[type="application/ld+json"]');
  const graph = JSON.parse(script!.textContent!)['@graph'];
  const faq = graph.find((node: { '@type': string }) => node['@type'] === 'FAQPage');
  expect(faq.mainEntity).toHaveLength(4);
  for (const item of faq.mainEntity) {
    const heading = within(main).getByRole('heading', { level: 3, name: item.name });
    expect(heading.nextElementSibling?.textContent).toBe(item.acceptedAnswer.text);
  }
  const webApp = graph.find((node: { '@type': string }) => node['@type'] === 'WebApplication');
  expect(webApp).toEqual({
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
  });
  const related = screen.getByRole('navigation', { name: 'מדריכים קשורים' });
  expect(within(related).getAllByRole('link')).toHaveLength(6);
  expect(related.querySelector('a[href="/psychometric-accommodations"]')).toBeNull();
  expect(main.querySelector('a[href^="https://"]')).toBeNull();
  expect(
    Object.values(amirnetSourceUrls).every((href) => href.startsWith('https://www.nite.org.il/')),
  ).toBe(true);
});

it('maps every one of the 909 score×institution combinations cleanly and keeps Colman, BIU and OpenU admission notes empty', () => {
  expect(AMIRNET_INSTITUTIONS).toHaveLength(9);
  let checkedCells = 0;
  for (let score = 50; score <= 150; score += 1) {
    for (const institution of AMIRNET_INSTITUTIONS) {
      const matches = institution.bands.filter((band) => score >= band.min && score <= band.max);
      expect(matches, `${institution.id}@${score}`).toHaveLength(1);
      checkedCells += 1;
    }
    const placements = evaluateAmirnetScore(score);
    expect(placements).toHaveLength(9);
    for (const id of ['colman', 'biu', 'openu']) {
      expect(
        placements.find((item) => item.institutionId === id)?.admissionNote,
        `${id}@${score}`,
      ).toBe('');
    }
  }
  expect(checkedCells).toBe(909);
});

it('matches all 18 boundary vectors and rejects invalid inputs in the interactive checker', () => {
  const boundaryScores = [
    50, 55, 56, 59, 60, 69, 70, 84, 85, 99, 100, 103, 104, 119, 120, 133, 134, 150,
  ];
  for (const score of boundaryScores) {
    const placements = evaluateAmirnetScore(score);
    const byId = Object.fromEntries(placements.map((item) => [item.institutionId, item]));
    expect(placements).toHaveLength(9);

    if (score >= 134) {
      expect(placements.every((item) => item.isExempt && item.level === 'פטור')).toBe(true);
      expect(byId.haifa.postExemptionNote).toBe('גם בסיווג פטור נדרשים שני קורסי תוכן באנגלית.');
      expect(byId.openu.postExemptionNote).toBe('בסיווג פטור נדרשים שני קורסי תוכן באנגלית.');
      expect(byId.colman.postExemptionNote).toBe(
        'למתחילים מתשפ״ב ואילך נדרשים שני קורסי תוכן באנגלית גם לאחר הפטור.',
      );
      expect(amirnetSummary(score, placements)).toBe(
        `בציון ${score}: סיווג פטור בכל 9 המוסדות (ב־3 מוסדות עדיין נדרשים שני קורסי תוכן באנגלית).`,
      );
    } else if (score >= 120) {
      expect(placements.every((item) => !item.isExempt && item.level === 'מתקדמים ב׳')).toBe(true);
      expect(byId.openu.postExemptionNote).toBe('במתקדמים ב׳ נדרש קורס תוכן אחד באנגלית.');
      expect(byId.haifa.postExemptionNote).toBe('');
      expect(byId.colman.postExemptionNote).toBe('');
      expect(amirnetSummary(score, placements)).toBe(
        `בציון ${score}: מתקדמים ב׳ בכל 9 המוסדות, ללא חסימת קבלה.`,
      );
    } else {
      expect(byId.technion.level).toBe(score >= 104 ? 'מתקדמים א׳' : null);
      expect(byId.technion.admissionNote).toBe(
        score >= 104
          ? 'לרפואה נדרש 120 לפחות.'
          : 'ציון 103 ומטה מונע קבלה למסלולים שאינם רפואה. לרפואה נדרש 120 לפחות.',
      );
      expect(byId.openu.level).toBe(
        score >= 100
          ? 'מתקדמים א׳'
          : score >= 85
            ? 'בסיסי'
            : score >= 70
              ? 'טווח 70–84'
              : score >= 60
                ? 'טווח 60–69'
                : score >= 56
                  ? 'טווח 56–59'
                  : 'טווח 50–55',
      );
      expect(byId.colman.level).toBe(
        score >= 100 ? 'מתקדמים א׳' : score >= 85 ? 'בסיסי' : 'טרום בסיסי',
      );
      expect(byId.tau.admissionNote).toBe(
        score <= 84
          ? 'טרום בסיסי (עד 84) נדחה אוטומטית; קיים חריג לעולים ממדינות שבהן לא למדו אנגלית ברמת התיכון בישראל.'
          : '',
      );
      expect(byId.huji.admissionNote).toBe(
        score >= 100
          ? ''
          : score >= 85
            ? 'בסיסי (85–99) הוא סף הקבלה הכללי לתואר ראשון; בחלק מהחוגים נדרשת רמה גבוהה יותר.'
            : 'מתחת לסף הקבלה הכללי לתואר ראשון (בסיסי, 85–99).',
      );
      expect(byId.haifa.admissionNote).toBe(
        score <= 84
          ? 'סף הקבלה הוא 85. בטווח 50–84 אפשר להתקבל על תנאי ולהגיע לרמת בסיסי עד סוף שנה א׳.'
          : '',
      );
      expect(byId.afeka.admissionNote).toBe(
        score <= 84 ? 'לפני תחילת הלימודים נדרש ציון 85 לפחות כדי להיכנס לקורס בסיסי.' : '',
      );
      expect(byId.bgu.admissionNote).toBe(
        score <= 84
          ? 'נדרשת לפחות רמת בסיסי (85–99) לפני תחילת הלימודים; לתוכניות מסוימות יש דרישות נוספות.'
          : '',
      );
    }
  }

  for (const invalid of ['', '49', '151', '120.5', '-10', 'abc']) {
    expect(parseAmirnetScore(invalid), invalid).toBeNull();
  }

  render(<Page />);
  const checker = screen.getByRole('heading', {
    level: 3,
    name: 'גלו את רמת האנגלית שלכם ב־9 מוסדות',
  }).parentElement!;
  const input = within(checker).getByLabelText(/הציון שלכם באנגלית/);
  expect(checker.textContent).toContain('הזינו ציון בין 50 ל־150 כדי לראות את הסיווג שלכם');
  expect(within(checker).queryByRole('list')).toBeNull();

  for (const invalid of ['49', '151', '120.5', '-10']) {
    fireEvent.change(input, { target: { value: invalid } });
    expect(within(checker).getByRole('alert').textContent).toBe('הזינו מספר שלם בין 50 ל־150.');
    expect(within(checker).queryByRole('list')).toBeNull();
  }
  // Native number inputs reject alphabetic strings via validity.badInput
  fireEvent.change(input, { target: { value: '120' } });
  Object.defineProperty(input, 'validity', { configurable: true, value: { badInput: true } });
  fireEvent.change(input, { target: { value: '' } });
  expect(within(checker).getByRole('alert').textContent).toBe('הזינו מספר שלם בין 50 ל־150.');
  expect(within(checker).queryByRole('list')).toBeNull();
  Object.defineProperty(input, 'validity', { configurable: true, value: { badInput: false } });

  for (const [score, expectedRange] of [
    ['55', '50–55'],
    ['58', '56–59'],
    ['65', '60–69'],
    ['84', '70–84'],
  ] as const) {
    fireEvent.change(input, { target: { value: score } });
    const openuCard = within(checker)
      .getAllByRole('listitem')
      .find((item) => item.textContent?.includes('האוניברסיטה הפתוחה'))!;
    const bdi = openuCard.querySelector('bdi[dir="ltr"]');
    expect(bdi?.textContent, `openu range for ${score}`).toBe(expectedRange);
  }

  for (const score of [100, 103, 104, 119]) {
    expect(amirnetSummary(score, evaluateAmirnetScore(score))).toBe(
      `בציון ${score}: שימו לב לתנאי הקבלה במוסד אחד.`,
    );
  }
  expect(amirnetSummary(85, evaluateAmirnetScore(85))).not.toContain('ב־1 מוסדות');
  expect(amirnetSummary(100, evaluateAmirnetScore(100))).not.toContain('ב־1 מוסדות');

  for (const score of ['50', '85', '103', '104', '120', '134']) {
    fireEvent.change(input, { target: { value: score } });
    expect(within(checker).getAllByRole('listitem')).toHaveLength(9);
    expect(
      within(checker).getByRole('link', { name: 'מחשבון סכם וסיכויי קבלה' }).getAttribute('href'),
    ).toBe('/sekhem-calculator');
    for (const banned of ['מקור', 'לפי מאל״ו', 'לפי עמוד', 'בעמוד המקושר', 'בדקו']) {
      expect(checker.textContent, `${score}:${banned}`).not.toContain(banned);
    }
  }
  expect(checker.textContent).toContain('בציון 134: סיווג פטור בכל 9 המוסדות');
});
