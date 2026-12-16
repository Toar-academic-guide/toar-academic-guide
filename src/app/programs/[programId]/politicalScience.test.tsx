// @vitest-environment jsdom
import { render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import ProgramPage, { generateMetadata } from './page';

vi.mock('server-only', () => ({}));
vi.mock('@/env', () => ({ getCatalogueSourceMode: () => 'static' }));
vi.mock('@/context/AuthContext', () => ({ useAuth: () => ({ user: null, loading: false }) }));
vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/navigation')>()),
  usePathname: () => '/programs/political_science',
}));

it('matches the amended political science cards, table, metadata and structured links', async () => {
  const params = Promise.resolve({ programId: 'political_science' });
  const { container } = render(await ProgramPage({ params }));
  const main = container.querySelector('main')!;
  expect(main.querySelector('h1')?.nextElementSibling?.textContent).toBe(
    'ב־MyWay תמצאו תנאי קבלה ללימודי מדע המדינה, ממשל ופוליטיקה בשבעה מוסדות. מסלול בלי פסיכומטרי דורש ממוצע בגרות של לפחות 102 בתל אביב ובחיפה, 100 בבן־גוריון, 100 באוניברסיטה העברית לפי חישוב הממוצע של האוניברסיטה, 85 באריאל ו־80 באשקלון ובמרכז האקדמי הרב־תחומי ירושלים. יש גם תנאים נוספים, כמו רמת אנגלית וראיון קבלה, ולכן בדקו מה נדרש לכם בכל שורה.',
  );
  expect(Array.from(main.querySelectorAll('thead th'), (cell) => cell.textContent)).toEqual([
    'מוסד',
    'שם התוכנית',
    'בלי פסיכומטרי',
    'סכם/פסיכומטרי',
    'שנת לימודים',
  ]);
  const rows = Array.from(main.querySelectorAll('tbody tr'));
  const expected = [
    [
      'אוניברסיטת תל אביב',
      'מדע המדינה, ממשל ויחסים בינלאומיים',
      'ממוצע בגרות 102 לפחות',
      'ציון התאמה 535 לפחות; או פסיכומטרי 680 לפחות וזכאות לבגרות',
      'סמסטר א׳ תשפ״ז',
      '/institutions/tau',
    ],
    [
      'האוניברסיטה העברית בירושלים',
      'מדע המדינה (דו־חוגי)',
      'ממוצע בגרות 100 לפחות, לפי חישוב הממוצע של האוניברסיטה העברית; אנגלית ברמת בסיסי (ציון 85)',
      'פסיכומטרי 600 לפחות וזכאות לבגרות; או ציון משוקלל של פסיכומטרי ובגרות 17.500 לפחות',
      '',
      '/institutions/huji',
    ],
    [
      'אוניברסיטת בן-גוריון בנגב',
      'פוליטיקה וממשל (מסלול דו־מחלקתי, באר שבע)',
      'ממוצע בגרות 100 לפחות, בכפוף לדרישות השפה',
      'סכם 500 לפחות או פסיכומטרי 500 לפחות',
      '',
      '/institutions/bgu',
    ],
    [
      'אוניברסיטת חיפה',
      'מדעי המדינה',
      'בגרות מלאה בממוצע משוקלל 102 לפחות',
      'סכם 580 לפחות; 520–579 בטווח המתנה',
      '',
      '/programs/haifa_politicalscience',
    ],
    [
      'אוניברסיטת אריאל',
      'מזרח תיכון ומדעי המדינה (דו־חוגי)',
      'ממוצע בגרות 85; בממוצע 80–85 זימון לראיון אישי; סיווג רמה באנגלית 85 לפחות',
      'ציון קבלה משולב 530',
      'תשפ״ז',
      '/institutions/ariel',
    ],
    [
      'המכללה האקדמית אשקלון',
      'פוליטיקה וממשל',
      'זכאות לבגרות בממוצע 80 לפחות; בממוצע 77–79.99 קבלה בתנאי שנה א׳; אנגלית ברמת בסיסי (ציון 85 לפחות)',
      '',
      '',
      '/institutions/ashkelon',
    ],
    [
      'המרכז האקדמי הרב תחומי ירושלים',
      'ממשל, תקשורת ודיפלומטיה',
      'ממוצע בגרות 80 לפחות וראיון קבלה (ראש החוג רשאי לדרוש גם מבחן תי״ל); מבחן אמי״ר או אמירם באנגלית',
      'ציון מתאם 470 לפחות, בלי ראיון קבלה',
      '',
      '/institutions/hadassah',
    ],
  ];
  expect(
    rows.map((row) => [
      ...Array.from(row.children, (cell) => cell.textContent),
      row.querySelector('a')?.getAttribute('href'),
    ]),
  ).toEqual(expected);
  expect(Array.from(main.querySelectorAll('h3'), (h) => h.textContent)).toEqual(
    expected.map(([name]) => name),
  );
  expect(main.textContent).not.toMatch(/מקור|אתר המוסד|נבדק|שאלות נפוצות|רייכמן|יזרעאל|בר-אילן/);
  expect(main.querySelector('a[href^="http"]')).toBeNull();
  for (const path of [
    '/calculator',
    '/sekhem-calculator',
    '/without-psychometric',
    '/programs/law',
    '/programs/economics',
    '/programs/psychology',
    '/programs/sociology',
  ]) {
    expect(main.querySelector(`a[href^="${path}"]`)).not.toBeNull();
  }
  const graph = Array.from(
    container.querySelectorAll('script[type="application/ld+json"]'),
  ).flatMap((script) => JSON.parse(script.textContent!)['@graph']);
  expect(graph.map((node) => node['@type'])).toEqual([
    'EducationalOccupationalProgram',
    'ItemList',
  ]);
  expect(graph[1].itemListElement).toEqual(
    expected.map(([name, , , , , path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      url: 'https://findmyway.co.il' + path,
    })),
  );
  const meta = await generateMetadata({ params });
  expect(meta.title).toBe('לימודי מדע המדינה וממשל: תנאי קבלה וסיכויי קבלה');
  expect(meta.description).toBe(
    `מדע המדינה וממשל ב-${rows.length} מוסדות לימוד: תנאי קבלה, ממוצע בגרות בלי פסיכומטרי ובדיקת סיכויי קבלה בחינם ב-MyWay.`,
  );
  expect(meta.openGraph).toMatchObject({
    title: meta.title + ' | MyWay',
    description: meta.description,
  });
});
