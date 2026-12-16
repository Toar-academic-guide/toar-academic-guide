// @vitest-environment jsdom

import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('@/env', () => ({ getCatalogueSourceMode: () => 'static' }));

const hoisted = vi.hoisted(() => ({
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  notFound: hoisted.notFound,
}));

vi.mock('@/context/AuthContext', () => ({
  useAuth: () => ({ loading: false, user: null }),
}));

import {
  openUniversityTransferReferenceUrls,
  openUniversityTransferTracks,
} from '@/data/openUniversityTransferTracks';
import { getStaticCatalogueInstitutions, getStaticCataloguePrograms } from '@/lib/catalogueStatic';
import * as publicCataloguePages from '@/lib/publicCataloguePages';

import InstitutionPage from './page';

describe('InstitutionPage', () => {
  it.each([
    ['mta', 3, 3],
    ['reichman', 5, 2],
    ['shenkar', 4, 1],
    ['kinneret', 0, 0],
    ['david_yellin', 5, 3],
  ] as const)(
    'renders %s routes and identical plain-text FAQ schema',
    async (institutionId, lines, count) => {
      const { container } = render(
        await InstitutionPage({ params: Promise.resolve({ institutionId }) }),
      );
      expect(container.querySelectorAll('[data-route-line]')).toHaveLength(lines);
      expect(!!screen.queryByTestId('institution-answer')).toBe(!!lines);
      expect(container.querySelectorAll('main a[href="/calculator"]')).toHaveLength(1);
      const faq = screen.queryByTestId('institution-faq');
      const graph = JSON.parse(
        container.querySelector('script[type="application/ld+json"]')!.textContent!,
      )['@graph'];
      const schema = graph.find((item: Record<string, string>) => item['@type'] === 'FAQPage');
      expect(!!schema).toBe(!!count);
      const questions = Array.from(faq?.querySelectorAll('h3') ?? []);
      expect(questions).toHaveLength(count);
      expect(schema?.mainEntity ?? []).toEqual(
        questions.map((q) => ({
          '@type': 'Question',
          name: q.textContent,
          acceptedAnswer: { '@type': 'Answer', text: q.nextElementSibling!.textContent },
        })),
      );
      expect(!!faq?.querySelector('a[href="/without-psychometric"]')).toBe(
        ['mta', 'reichman', 'david_yellin'].includes(institutionId),
      );
    },
  );

  it('uses the same engineering label as the Kinneret page and skips its placeholder', async () => {
    const { container } = render(
      await InstitutionPage({ params: Promise.resolve({ institutionId: 'kinneret' }) }),
    );
    const row = container.querySelector('[data-program="kinneret_engineering"]')!;
    expect(row.querySelector('a')?.textContent).toBe('הנדסת תוכנה');
    expect(
      (await publicCataloguePages.getPublicProgramPageData('kinneret_engineering'))?.program.name,
    ).toBe(row.textContent);
    expect(row.querySelector('[data-route-line]')).toBeNull();
  });

  it('trims MTA nursing without dropping a required score or adding an economics route', async () => {
    const { container } = render(
      await InstitutionPage({ params: Promise.resolve({ institutionId: 'mta' }) }),
    );
    expect(
      container.querySelector('[data-program="tlvyaffo_nursing"] [data-route-line]')?.textContent,
    ).toBe('קבלה אוטומטית: ממוצע בגרות 90 ופסיכומטרי 520');
    expect(
      container.querySelector('[data-program="tlvyaffo_economics"] [data-route-line]'),
    ).toBeNull();
    expect(screen.getByTestId('institution-answer').textContent).toContain('מבגרות 96');
  });

  it.each(['tau_cs', 'bgu_psychology', 'haifa_cs', 'huji_medicine'])(
    'links to the supported %s calculator',
    async (program) => {
      render(
        await InstitutionPage({
          params: Promise.resolve({ institutionId: program.split('_')[0] }),
        }),
      );
      expect(
        screen.getByTestId('institution-sekhem').querySelector('a')?.getAttribute('href'),
      ).toBe('/sekhem-calculator?program=' + program);
      expect(
        screen.getByTestId('institution-sekhem-answer').textContent!.split(/\s+/).length,
      ).toBeGreaterThanOrEqual(40);
    },
  );

  it('renders public institution content and links into app routes', async () => {
    const institution = getStaticCatalogueInstitutions().find((entry) => entry.id === 'haifa')!;

    render(await InstitutionPage({ params: Promise.resolve({ institutionId: institution.id }) }));

    expect(screen.getByRole('heading', { name: institution.name + ': תנאי קבלה' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'שאלון התאמה' }).getAttribute('href')).toBe(
      '/app/assessment',
    );
    expect(
      within(screen.getByRole('main'))
        .getByRole('link', { name: 'בדקו את הסיכויים שלכם במחשבון הקבלה' })
        .getAttribute('href'),
    ).toBe('/calculator');
    expect(screen.queryByText('academicScores')).toBeNull();
  });

  it('links only to the general calculator for an unsupported institution', async () => {
    render(await InstitutionPage({ params: Promise.resolve({ institutionId: 'danon' }) }));

    expect(screen.getByRole('heading', { name: /דנון/, level: 1 })).toBeTruthy();
    expect(screen.queryByTestId('institution-sekhem')).toBeNull();
    expect(
      screen
        .getByRole('link', { name: 'בדקו את הסיכויים שלכם במחשבון הקבלה' })
        .getAttribute('href'),
    ).toBe('/calculator');
    expect(screen.getByRole('link', { name: 'שאלון התאמה' })).toBeTruthy();
  });

  it('renders official OpenU transfer tracks only on the OpenU institution page', async () => {
    const { container } = render(
      await InstitutionPage({ params: Promise.resolve({ institutionId: 'open_university' }) }),
    );

    const section = screen
      .getByRole('heading', { name: 'אפיקי מעבר מהאוניברסיטה הפתוחה' })
      .closest('section')!;
    expect(section.textContent).not.toContain('בדיקת הקישורים');
    for (const track of openUniversityTransferTracks) {
      expect(section.textContent).toContain(track.label);
      expect(section.querySelector(`a[href="${track.href}"]`)).toBeNull();
    }
    expect(section.textContent).not.toContain('סיעוד');
    expect(section.querySelector('a[href^="https://"]')).toBeNull();
    expect(openUniversityTransferReferenceUrls.faq).toMatch(/^https:\/\/www\.openu\.ac\.il\//);
    expect(openUniversityTransferReferenceUrls.updates).toMatch(/^https:\/\/www\.openu\.ac\.il\//);
    expect(section.querySelector('a[href="/sekhem-calculator"]')?.textContent).toContain(
      'למחשבון הסכם',
    );
    expect(container.querySelector('main a[href="/app/assessment"]')?.textContent).toContain(
      'שאלון התאמה',
    );

    const otherInstitution = render(
      await InstitutionPage({ params: Promise.resolve({ institutionId: 'tau' }) }),
    );
    expect(
      within(otherInstitution.container).queryByRole('heading', {
        name: 'אפיקי מעבר מהאוניברסיטה הפתוחה',
      }),
    ).toBeNull();
  });

  it('calls notFound for unknown institution IDs', async () => {
    await expect(
      InstitutionPage({ params: Promise.resolve({ institutionId: 'missing-institution' }) }),
    ).rejects.toThrow('NEXT_NOT_FOUND');
    expect(hoisted.notFound).toHaveBeenCalled();
  });

  it.each([
    [17, 'הצגת עוד 5 מסלולים'],
    [13, 'הצגת מסלול נוסף'],
  ])(
    'renders all %i program links in order with the remaining-count label',
    async (count, label) => {
      const institution = getStaticCatalogueInstitutions()[0];
      const programs = getStaticCataloguePrograms().slice(0, count);
      vi.spyOn(publicCataloguePages, 'getPublicInstitutionPageData').mockResolvedValue({
        institution,
        programs,
      });

      const { container } = render(
        await InstitutionPage({ params: Promise.resolve({ institutionId: institution.id }) }),
      );

      expect(screen.getByText(label).tagName).toBe('SUMMARY');
      expect(container.querySelector('details')?.open).toBe(false);
      const links = Array.from(container.querySelectorAll('main a[href^="/programs/"]'));
      expect(links.map((link) => link.getAttribute('href'))).toEqual(
        programs.map((program) => `/programs/${encodeURIComponent(program.id)}`),
      );
      expect(container.querySelectorAll('details a[href^="/programs/"]')).toHaveLength(count - 12);
    },
  );

  it.each([0, 1, 12])('renders no summary for %i programs', async (count) => {
    const institution = getStaticCatalogueInstitutions()[0];
    vi.spyOn(publicCataloguePages, 'getPublicInstitutionPageData').mockResolvedValue({
      institution,
      programs: getStaticCataloguePrograms().slice(0, count),
    });

    const { container } = render(
      await InstitutionPage({ params: Promise.resolve({ institutionId: institution.id }) }),
    );

    expect(container.querySelector('summary')).toBeNull();
    expect(container.querySelectorAll('main a[href^="/programs/"]')).toHaveLength(count);
  });

  it.each(['haifa', 'huji', 'technion'])(
    'shortens %s category link labels without counting the group as a programme',
    async (institutionId) => {
      const program = getStaticCataloguePrograms().find(
        (entry) => entry.id === `${institutionId}_engineering`,
      )!;
      const { container } = render(
        await InstitutionPage({ params: Promise.resolve({ institutionId }) }),
      );

      const link = container.querySelector(`a[href="/programs/${program.id}"]`);
      expect(link?.querySelector('span')?.textContent).toBe('הנדסה וטכנולוגיה');
      expect(link?.getAttribute('href')).toBe(`/programs/${program.id}`);
      expect(link?.textContent).not.toContain(program.institution);
      expect(screen.queryByText(program.name)).toBeNull();
      const jsonLd = JSON.parse(
        container.querySelector('script[type="application/ld+json"]')!.textContent!,
      );
      const institutionLd = jsonLd['@graph'].find(
        (item: { '@type': string }) => item['@type'] === 'CollegeOrUniversity',
      );
      expect(institutionLd.hasOfferCatalog.itemListElement).not.toContainEqual(
        expect.objectContaining({ name: program.name }),
      );
    },
  );

  it('keeps a different institution mentioned in a program name', async () => {
    const institution = getStaticCatalogueInstitutions().find((entry) => entry.id === 'haifa')!;
    const program = {
      ...getStaticCataloguePrograms().find((entry) => entry.id === 'huji_engineering')!,
      institutionId: institution.id,
      institution: institution.name,
    };
    vi.spyOn(publicCataloguePages, 'getPublicInstitutionPageData').mockResolvedValue({
      institution,
      programs: [program],
    });

    render(await InstitutionPage({ params: Promise.resolve({ institutionId: institution.id }) }));

    expect(screen.getByText(program.name).closest('a')?.getAttribute('href')).toBe(
      '/programs/huji_engineering',
    );
  });
});
