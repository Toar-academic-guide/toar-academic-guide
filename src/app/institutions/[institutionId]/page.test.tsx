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
    ['shenkar', 7, 3],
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
      if (institutionId === 'shenkar') {
        expect(container.querySelectorAll('a[href="/programs/shenkar_softwareeng"]')).toHaveLength(
          1,
        );
        expect(container.querySelector('[data-program="shenkar_engineering"]')).toBeNull();
        expect(
          container.querySelector('a[href="/programs/shenkar_engineering"]')?.textContent,
        ).toBe('הנדסה וטכנולוגיה');
      }
      if (institutionId === 'david_yellin') {
        const line = container.querySelector(
          '[data-program="david_yellin_non_formal_education"] [data-route-line]',
        )?.textContent;
        expect(line).toContain('ריאיון אישי');
        expect(line).not.toMatch(/92|95|540/);
      }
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
        ['mta', 'reichman', 'david_yellin', 'shenkar'].includes(institutionId),
      );
    },
  );

  it.each([
    ['beit_zvi', 'beit_zvi_cs', 'ועדת קבלה וריאיון אישי', /רי?איון/g],
    [
      'galil_maaravi',
      'galil_maaravi_accounting',
      'קבלה ישירה: ממוצע 88 לפחות בבגרות',
      /קבלה ישירה/g,
    ],
    [
      'ashkelon',
      'ashkelon_accounting',
      'קבלה על סמך בגרות בלבד: זכאות לבגרות בממוצע 90 לפחות.',
      /בגרות בלבד/g,
    ],
  ] as const)(
    'describes the hosted admission route once in the %s overview',
    async (institutionId, id, first, topic) => {
      const institution = getStaticCatalogueInstitutions().find((i) => i.id === institutionId)!;
      const example = getStaticCataloguePrograms().find(
        (p) => p.id === (institutionId === 'beit_zvi' ? 'beit_zvi_acting' : 'accounting'),
      )!;
      const program = {
        ...example,
        id,
        institutionId,
        linkedInstitutionIds: [institutionId],
        institutionDetails: [],
        admissionRequirements: [first],
      };
      const programs =
        institutionId === 'beit_zvi'
          ? [program, getStaticCataloguePrograms().find((p) => p.id === 'beit_zvi_directing')!]
          : [program];
      vi.spyOn(publicCataloguePages, 'getPublicInstitutionPageData').mockResolvedValueOnce({
        institution,
        programs,
      });
      render(await InstitutionPage({ params: Promise.resolve({ institutionId }) }));
      const answer = screen.getByTestId('institution-answer').textContent!;
      expect(answer.match(topic)).toHaveLength(1);
      expect(answer).not.toContain('כדאי להכיר את דרישות הקבלה');
    },
  );

  it('keeps the Technion degree name without counting the subject as another degree', async () => {
    const { container } = render(
      await InstitutionPage({ params: Promise.resolve({ institutionId: 'technion' }) }),
    );
    const degree = container.querySelectorAll('[data-program="technion_datascience"] a');
    expect(degree).toHaveLength(1);
    expect(degree[0].textContent).toBe('הנדסת נתונים ומידע');
    expect(container.querySelector('[data-program="datascience"]')).toBeNull();
  });

  it('makes it clear that Danon courses welcome beginners', async () => {
    render(await InstitutionPage({ params: Promise.resolve({ institutionId: 'danon' }) }));
    const answer = screen.getByTestId('institution-answer').textContent!;
    expect(answer).toContain('בלי ניסיון קודם');
    expect(answer).toContain('קונדיטוריה מקצועית');
    expect(answer).not.toContain('בעמוד של כל מסלול תוכלו');
  });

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

  it.each(['tau', 'bgu', 'haifa', 'huji'])(
    'links to the supported %s calculator',
    async (institutionId) => {
      render(
        await InstitutionPage({
          params: Promise.resolve({ institutionId }),
        }),
      );
      expect(
        screen.getByTestId('institution-sekhem').querySelector('a')?.getAttribute('href'),
      ).toBe('/sekhem-calculator?institution=' + institutionId);
      expect(
        screen.getByTestId('institution-sekhem-answer').textContent!.split(/\s+/).length,
      ).toBeGreaterThanOrEqual(40);
    },
  );

  it('offers only clearly labelled postgraduate and certificate outbound choices for Schechter', async () => {
    const { container } = render(
      await InstitutionPage({ params: Promise.resolve({ institutionId: 'schechter' }) }),
    );
    const main = within(screen.getByRole('main'));
    expect(main.getByRole('link', { name: 'מסלולי תואר שני (M.A.)' }).getAttribute('href')).toBe(
      'https://schechter.ac.il/tracks/',
    );
    expect(main.getByRole('link', { name: 'לימודי תעודה' }).getAttribute('href')).toBe(
      'https://schechter.ac.il/diplomas/',
    );
    expect(main.queryByRole('link', { name: 'מחשבון קבלה' })).toBeNull();
    expect(container.querySelectorAll('main a[href^="/programs/"]')).toHaveLength(0);
  });

  it('links the Shenkar degree once and keeps the B.Sc. punctuation left-to-right', async () => {
    render(await InstitutionPage({ params: Promise.resolve({ institutionId: 'shenkar' }) }));
    const link = screen.getByRole('link', { name: /הנדסת תוכנה/ });
    expect(link.getAttribute('href')).toBe('/programs/shenkar_softwareeng');
    expect(link.querySelector('bdi[dir="ltr"]')?.textContent).toBe('(B.Sc.)');
  });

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

  it.each([
    [
      'ruppin',
      'מכינות להנדסה: דרישות כניסה ומשך לימודים',
      'מתכננים ללמוד הנדסה? בדקו מכינות להנדסה: דרישות כניסה ומשך לימודים.',
    ],
    [
      'biu',
      'השוואת מכינות להנדסה בין מוסדות',
      'בוחרים מסלול להנדסה? כאן תמצאו השוואת מכינות להנדסה בין מוסדות.',
    ],
    ['sce', 'השוו מסלולי מכינה להנדסה', 'בוחרים מסלול להנדסה? השוו מסלולי מכינה להנדסה.'],
  ] as const)(
    'links from /institutions/%s programmes section to /programs/prep#engineering',
    async (institutionId, anchor, sentence) => {
      render(await InstitutionPage({ params: Promise.resolve({ institutionId }) }));
      const heading = screen.getByRole('heading', { level: 2, name: 'מסלולי לימוד' });
      const section = heading.closest('section')!;
      const link = within(section).getByRole('link', { name: anchor });
      expect(link.getAttribute('href')).toBe('/programs/prep#engineering');
      const paragraph = link.closest('p')!;
      expect(paragraph.textContent).toBe(sentence);
      const calculatorLink = within(section).getByRole('link', {
        name: 'בדקו את הסיכויים שלכם במחשבון הקבלה',
      });
      expect(paragraph.nextElementSibling).toBe(calculatorLink);
      expect(section.querySelectorAll('a[href="/programs/prep#engineering"]')).toHaveLength(1);
    },
  );
});
