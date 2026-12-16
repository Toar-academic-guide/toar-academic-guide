// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import ProgramPage, { generateMetadata } from '@/app/programs/[programId]/page';
import { getStaticCatalogueInstitutions, getStaticCataloguePrograms } from '@/lib/catalogueStatic';

vi.mock('server-only', () => ({}));
vi.mock('@/components/WayPageShell', () => ({
  default: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock('@/server/catalogue/queries', () => ({
  listCataloguePrograms: async () => ({
    data: getStaticCataloguePrograms(),
    meta: { catalogueSource: 'static' },
  }),
  listCatalogueInstitutions: async () => ({ data: getStaticCatalogueInstitutions(), meta: {} }),
}));

it('shows the same business requirements on the hub and the three programme pages, without a FAQ', async () => {
  const render = async (programId: string) =>
    new DOMParser().parseFromString(
      renderToStaticMarkup(await ProgramPage({ params: Promise.resolve({ programId }) })),
      'text/html',
    );
  const hub = await render('business');
  const answer = hub.querySelector('h1 + p')!.textContent;
  expect(answer).toMatch(/^תנאי הקבלה למנהל עסקים משתנים בין המוסדות\./);
  expect(answer).toContain('ובלי בגרות אחרי מכינת 30+; בנתניה אחרי מכינת 30+ בממוצע 70.');
  expect(answer.split(/\s+/).length).toBeGreaterThanOrEqual(40);
  expect(answer.split(/\s+/).length).toBeLessThanOrEqual(60);
  expect(hub.body.textContent).not.toMatch(
    /לאתר המוסד|FAQPage|שאלות נפוצות|אפשר ללמוד מנהל עסקים בלי בגרות/,
  );
  const cards = hub.querySelectorAll('main h3');
  expect(cards).toHaveLength(9);
  const links = [...hub.querySelectorAll('main a')].map((a) => a.getAttribute('href'));
  for (const id of ['tau', 'huji', 'bgu', 'reichman', 'colmgmt', 'ono']) {
    expect(links).toContain('/programs/' + id + '_business');
  }
  const metadata = await generateMetadata({ params: Promise.resolve({ programId: 'business' }) });
  expect(metadata.description).toBe(
    `מנהל עסקים ב-${cards.length} מוסדות לימוד: תנאי קבלה לפי בגרות ופסיכומטרי, מסלולים לבני 30+ ובדיקת סיכויי קבלה בחינם ב-MyWay.`,
  );
  expect(metadata.openGraph?.description).toBe(metadata.description);
  for (const [id, count, condition] of [
    ['peres_business', 5, 'המעבר לשנה ב׳ מותנה בממוצע 70 לפחות'],
    ['netanya_business', 6, 'בעלי 4 יחידות בציון 60–75 לומדים קורס הכנה'],
    ['mon_12341126565_business', 4, 'ממוצע בגרות 85 וציון 85 ב־3 יחידות מתמטיקה'],
  ] as const) {
    const card = hub.querySelector(`h3 a[href="/programs/${id}"]`)!.closest('h3')!.parentElement!;
    const detail = await render(id);
    const lines = [...card.querySelectorAll('li')].map((li) => li.textContent);
    expect(lines).toHaveLength(count);
    expect(lines.join(' ')).toContain(condition);
    expect(
      [...detail.querySelectorAll('main section:has(> h2) > div li')].map((li) => li.textContent),
    ).toEqual(lines);
    expect(detail.body.textContent).not.toMatch(/יש לבדוק באתר המוסד|לאתר המוסד/);
    if (id.startsWith('mon_')) expect(detail.body.textContent).not.toMatch(/30\+|מעל גיל 30/);
  }
});
