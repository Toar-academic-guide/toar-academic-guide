// @vitest-environment jsdom
import { render, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import ProgramPage, { generateMetadata } from '@/app/programs/[programId]/page';
import { getStaticCatalogueInstitutions, getStaticCataloguePrograms } from '@/lib/catalogueStatic';
import { listCataloguePrograms } from '@/server/catalogue/queries';

vi.mock('server-only', () => ({}));
vi.mock('@/components/WayPageShell', () => ({
  default: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock('@/server/catalogue/queries', () => ({
  listCataloguePrograms: vi.fn(),
  listCatalogueInstitutions: async () => ({ data: getStaticCatalogueInstitutions(), meta: {} }),
}));
const programs = getStaticCataloguePrograms();
const params = Promise.resolve({ programId: 'accounting' });

it('uses the same listed accounting programmes for the comparison, cards and metadata, regardless of name', async () => {
  const ariel = {
    ...programs.find((p) => p.id === 'tau_accounting')!,
    id: 'ariel_accounting',
    institution: 'אוניברסיטת אריאל',
    name: 'חשבונאות וכלכלה',
    institutionId: 'ariel' as const,
    linkedInstitutionIds: ['ariel'],
    institutionDetails: [],
    admissionRequirements: [
      'קבלה ישירה: ממוצע בגרות 100 לפחות.',
      'קבלה בכפוף לראיון: ממוצע בגרות 94 לפחות.',
    ],
  };
  vi.mocked(listCataloguePrograms).mockResolvedValue({
    data: [
      ...programs,
      ariel,
      {
        ...ariel,
        id: 'ono_accounting',
        institutionId: 'ono',
        linkedInstitutionIds: ['ono'],
        isListed: false,
      },
      {
        ...ariel,
        id: 'sapir_accounting',
        institutionId: 'sapir',
        linkedInstitutionIds: ['sapir'],
        category: 'הנדסה',
      },
    ],
    meta: {},
  });
  const { container } = render(await ProgramPage({ params }));
  const main = container.querySelector('main')!;
  expect(main.querySelector('h1')?.textContent).toBe('לימודי חשבונאות (B.A.)');
  expect(main.querySelector('h1 bdi[dir="ltr"]')?.textContent).toBe('(B.A.)');
  expect(main.querySelector('h1 + p')?.textContent).toContain('פותחים לכם דרך');
  const table = within(main).getByRole('table');
  expect(table.querySelectorAll('thead th')).toHaveLength(5);
  expect(table.querySelectorAll('tbody tr')).toHaveLength(6);
  const row = (id: string) =>
    table.querySelector(`a[href="/programs/${id}_accounting"]`)!.closest('tr')!;
  expect(row('ariel').cells[3].textContent).toBe('ממוצע בגרות 100 (בראיון: 94)');
  expect(
    main.querySelectorAll('a[href="/programs/ariel_accounting"]').length,
  ).toBeGreaterThanOrEqual(2);
  expect(row('huji').cells[3].textContent).toContain(
    '11.00 בסולם האוניברסיטה (10.65 לראויים לקידום)',
  );
  expect(row('bgu').cells[1].textContent).toBe('כלכלה וחשבונאות');
  expect(row('bgu').cells[3].textContent).toBe('');
  expect(row('colmgmt').cells[4].textContent).toBe('');
  expect(row('haifa').querySelector('bdi[dir="ltr"]')?.textContent).toBe('660–679');
  expect(main.textContent).not.toMatch(/לא פורסם|מקור|לאתר המוסד|106\.5/);
  for (const href of [
    '/programs/business',
    '/programs/economics',
    '/without-psychometric',
    '/sekhem-calculator',
  ])
    expect(main.querySelector(`a[href="${href}"]`)).toBeTruthy();
  const metadata = await generateMetadata({ params });
  expect(metadata.title).toBe('לימודי חשבונאות: תנאי קבלה והשוואה בין מוסדות');
  expect(metadata.description).toContain('ב-6 מוסדות');
  expect(metadata.openGraph?.description).toBe(metadata.description);
  const graph = JSON.parse(
    container.querySelector('script[type="application/ld+json"]')!.textContent!,
  )['@graph'];
  const faq = graph.filter((node: Record<string, string>) => node['@type'] === 'FAQPage');
  expect(faq).toHaveLength(1);
  expect(faq[0].mainEntity).toHaveLength(2);
  for (const question of faq[0].mainEntity) {
    const heading = within(main).getByRole('heading', { name: question.name });
    expect(heading.nextElementSibling?.textContent).toBe(question.acceptedAnswer.text);
  }
});

it('shows the Hebrew University scale on the individual programme', async () => {
  vi.mocked(listCataloguePrograms).mockResolvedValue({ data: programs, meta: {} });
  const { container } = render(
    await ProgramPage({ params: Promise.resolve({ programId: 'huji_accounting' }) }),
  );
  const main = container.querySelector('main')!;
  expect(main.textContent).toContain(
    'ממוצע בגרות 11.00 לפחות בסולם האוניברסיטה, או 10.65 לראויים לקידום',
  );
  expect(main.textContent).not.toContain('106.5');
});
