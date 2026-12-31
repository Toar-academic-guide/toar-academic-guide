// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import ProgramPage, { generateMetadata } from '@/app/programs/[programId]/page';
import InstitutionPage from '@/app/institutions/[institutionId]/page';
import WithoutPsychometricPage from '@/app/without-psychometric/page';
import {
  architectureAnswer,
  architectureFaq,
  architectureMeta,
  architectureTableRows,
} from '@/data/architectureGuide';
import { catalogueAdmissionRequirements } from '@/lib/catalogueDisplayText';

vi.mock('server-only', () => ({}));
vi.mock('@/env', () => ({ getCatalogueSourceMode: () => 'static' }));
vi.mock('@/components/WayPageShell', () => ({
  default: ({ children }: { children: React.ReactNode }) => children,
}));

describe('ArchitectureGuide (#525)', () => {
  it('renders /programs/architecture metadata, answer block directly under H1, 4-col 6-row table, FAQ, and matching JSON-LD', async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ programId: 'architecture' }),
    });
    expect(meta.title).toBe(architectureMeta.title);
    expect(`${meta.title} | MyWay`).toBe('לימודי אדריכלות: תנאי קבלה, מבחני מיון ומועדים | MyWay');
    expect(meta.openGraph?.title).toBe(architectureMeta.ogTitle);
    expect(meta.description).toBe(architectureMeta.description);
    expect(meta.openGraph?.description).toBe(architectureMeta.description);
    expect(meta.twitter?.description).toBe(architectureMeta.description);
    expect(meta.description).not.toContain('באתר המוסד');

    const html = renderToStaticMarkup(
      await ProgramPage({ params: Promise.resolve({ programId: 'architecture' }) }),
    );
    const { container, unmount } = render(
      await ProgramPage({ params: Promise.resolve({ programId: 'architecture' }) }),
    );

    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1.textContent?.trim()).toBe('אדריכלות');

    // Answer block sits directly after H1
    const answerBlock = h1.nextElementSibling;
    expect(answerBlock?.querySelector('h2')?.textContent?.trim()).toBe(architectureAnswer.heading);
    expect(answerBlock?.querySelector('p')?.textContent?.trim()).toBe(architectureAnswer.body);
    expect(architectureAnswer.body.trim().split(/\s+/)).toHaveLength(51);
    expect(html).toContain(architectureAnswer.heading);
    expect(html).toContain('B.Arch');

    // Table: exactly 4 columns, 6 rows
    const table = screen.getByRole('table', { name: 'השוואת תנאי קבלה ומבחני מיון לאדריכלות' });
    const headers = within(table)
      .getAllByRole('columnheader')
      .map((th) => th.textContent?.trim());
    expect(headers).toEqual(['מוסד', 'מסלול קבלה', 'מבחן מיון/ראיון', 'מועדים']);
    const rows = within(table).getAllByRole('row').slice(1);
    expect(rows).toHaveLength(6);

    for (const [index, expected] of architectureTableRows.entries()) {
      const link = within(rows[index]).getByRole('link', { name: expected.institution });
      expect(link.getAttribute('href')).toBe(expected.href);
      const cells = within(rows[index]).getAllByRole('cell');
      expect(cells.map((cell) => cell.textContent)).toEqual([
        expected.admissionRoute,
        expected.screening,
        expected.dates,
      ]);
    }

    const tableText = table.textContent ?? '';
    for (const required of [
      '560 ומעלה',
      '521–559',
      '85 ומעלה',
      '23.02.2027',
      '2–3.03.2027',
      '3.2.2027',
      '20.1.2027',
      '551',
    ]) {
      expect(tableText).toContain(required);
    }

    // Ariel card also links to /institutions/ariel, and child requirements still resolve
    const arielInstLink = container.querySelector('a[href="/institutions/ariel"]');
    expect(arielInstLink?.textContent?.trim()).toBe('אוניברסיטת אריאל');
    const requirementsSection = screen.getByRole('heading', { name: 'תנאי קבלה' }).parentElement!;
    expect(requirementsSection.textContent).toContain('מבחן קבלה באדריכלות — חובה');
    expect(requirementsSection.textContent).toContain('תיק עבודות — חובה');

    // Banned strings must not appear anywhere in visible text or rendered HTML
    const main = screen.getByRole('main');
    const pageText = main.textContent ?? '';
    for (const banned of [
      '573',
      'go.tau.ac.il',
      'מקור',
      'לא אומת',
      '13.3.2026',
      '16.3.2026',
      'באתר המוסד',
    ]) {
      expect(pageText).not.toContain(banned);
      expect(html).not.toContain(banned);
    }

    // FAQ section and JSON-LD match character for character
    const faqSection = container.querySelector('#faq');
    expect(faqSection).toBeTruthy();
    const dts = [...faqSection!.querySelectorAll('dt')].map((el) => el.textContent);
    const dds = [...faqSection!.querySelectorAll('dd')].map((el) => el.textContent);
    expect(dts).toEqual(architectureFaq.map((item) => item.question));
    expect(dds).toEqual(architectureFaq.map((item) => item.answer));

    const scripts = [
      ...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),
    ];
    expect(scripts).toHaveLength(1);
    const payload = JSON.parse(scripts[0][1]) as { '@graph': Record<string, unknown>[] };
    const types = payload['@graph'].map((node) => node['@type']);
    expect(types).toContain('EducationalOccupationalProgram');
    expect(types).toContain('BreadcrumbList');
    expect(types).toContain('FAQPage');
    expect(types).not.toContain('Event');
    expect(types).not.toContain('AggregateRating');
    expect(types).not.toContain('Review');

    const faqLd = payload['@graph'].find((node) => node['@type'] === 'FAQPage') as {
      mainEntity: {
        '@type': string;
        name: string;
        acceptedAnswer: { '@type': string; text: string };
      }[];
    };
    expect(faqLd.mainEntity).toEqual(
      architectureFaq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    );
    unmount();
  });

  it('strips inline TAU URLs and institution-site fallback for architecture display text', () => {
    expect(
      catalogueAdmissionRequirements(
        [
          'נדרשת רמת מתקדמים א׳ באנגלית (100 ומעלה), לפי תנאי הקבלה הכלליים לתואר ראשון: https://go.tau.ac.il/he/ba/admissions',
        ],
        [],
        'architecture',
      ),
    ).toEqual(['נדרשת רמת מתקדמים א׳ באנגלית (100 ומעלה).']);
    expect(catalogueAdmissionRequirements([], [], 'architecture')).toEqual([]);
  });

  it.each([
    ['haifa', 'לימודי אדריכלות באוניברסיטת חיפה'],
    ['sce', 'אדריכלות בסמי שמעון'],
    ['bezalel', 'ארכיטקטורה בבצלאל'],
  ] as const)('links /institutions/%s to /programs/architecture', async (institutionId, label) => {
    const { unmount } = render(
      await InstitutionPage({ params: Promise.resolve({ institutionId }) }),
    );
    const link = screen.getByRole('link', { name: label });
    expect(link.getAttribute('href')).toBe('/programs/architecture');
    unmount();
  });

  it('renders Haifa architecture psychometric-free route on /without-psychometric', async () => {
    const { unmount } = render(await WithoutPsychometricPage());
    const link = screen.getByRole('link', { name: 'אדריכלות בלי פסיכומטרי באוניברסיטת חיפה' });
    expect(link.getAttribute('href')).toBe('/programs/architecture#faq');
    const row = link.closest('tr')!;
    expect(row.cells[0].textContent).toBe('—');
    expect(row.textContent).toContain('ממוצע 85 ומעלה במכינת אוניברסיטת חיפה');
    expect(row.textContent).toContain('23.02.2027');
    expect(row.textContent).toContain('2–3.03.2027');
    unmount();
  });
});
