// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { ReactNode } from 'react';
import { getStaticCatalogueInstitutions, getStaticCataloguePrograms } from '@/lib/catalogueStatic';
import { listCatalogueInstitutions, listCataloguePrograms } from '@/server/catalogue/queries';
import ProgramPage, { generateMetadata } from '@/app/programs/[programId]/page';
import {
  socialWorkAnswer,
  socialWorkFaq,
  socialWorkFaqHeading,
  socialWorkMeta,
  socialWorkTableHeading,
  socialWorkTableRows,
} from '@/data/socialWorkGuide';

vi.mock('server-only', () => ({}));
vi.mock('@/components/WayPageShell', () => ({
  default: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
vi.mock('@/components/ThresholdAlertCta', () => ({
  default: () => null,
}));
vi.mock('@/components/ProgramTrackedLink', () => ({
  default: ({
    children,
    href,
    className,
  }: {
    children: ReactNode;
    href: string;
    className?: string;
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));
vi.mock('@/server/catalogue/queries', () => ({
  listCataloguePrograms: vi.fn(),
  listCatalogueInstitutions: vi.fn(),
}));
vi.mock('@/lib/sekhemCalculatorSupport', () => ({
  loadSekhemCalculatorOfferings: async () => [],
  canLinkToSekhemCalculator: () => false,
}));

beforeEach(() => {
  vi.mocked(listCataloguePrograms).mockResolvedValue({
    data: getStaticCataloguePrograms(),
    meta: { catalogueSource: 'static' },
  });
  vi.mocked(listCatalogueInstitutions).mockResolvedValue({
    data: getStaticCatalogueInstitutions(),
    meta: { catalogueSource: 'static' },
  });
});

describe('/programs/social_work hub SEO upgrade', () => {
  it('sets approved metadata without institution counts', async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ programId: 'social_work' }),
    });
    expect(metadata.title).toBe(socialWorkMeta.title);
    expect(metadata.description).toBe(socialWorkMeta.description);
    expect(metadata.description).not.toContain('7 מוסדות');
    expect(metadata.openGraph).toMatchObject({
      title: socialWorkMeta.ogTitle,
      description: socialWorkMeta.description,
    });
  });

  it('renders H1, answer block, 14-row table, internal links, matching FAQPage JSON-LD, and clean copy', async () => {
    const element = await ProgramPage({
      params: Promise.resolve({ programId: 'social_work' }),
    });
    const html = renderToStaticMarkup(element);
    expect(html).toContain(socialWorkAnswer.heading);
    expect(html).toContain('<table');

    const { container } = render(element);
    expect(screen.getByRole('heading', { level: 1 }).textContent?.trim()).toBe(socialWorkMeta.h1);

    const h2s = screen.getAllByRole('heading', { level: 2 }).map((el) => el.textContent?.trim());
    expect(h2s.indexOf(socialWorkAnswer.heading)).toBeLessThan(h2s.indexOf(socialWorkTableHeading));
    expect(h2s.indexOf(socialWorkTableHeading)).toBeLessThan(h2s.indexOf('מוסדות לימוד'));
    expect(h2s.indexOf('מוסדות לימוד')).toBeLessThan(h2s.indexOf(socialWorkFaqHeading));

    const table = screen.getByRole('table', { name: socialWorkTableHeading });
    const rows = within(table).getAllByRole('row').slice(1);
    expect(rows).toHaveLength(14);
    for (const expected of socialWorkTableRows) {
      expect(table.textContent).toContain(expected.institution);
      if (expected.href) {
        expect(
          within(table).getByRole('link', { name: expected.institution }).getAttribute('href'),
        ).toBe(expected.href);
      }
    }
    for (const token of [
      '20.250',
      '10.75',
      '675',
      '105',
      '96',
      '92',
      '565',
      '560',
      '605',
      '615',
      'לא פורסם',
    ]) {
      expect(table.textContent).toContain(token);
    }

    // Internal links required by #504
    for (const href of [
      '/calculator',
      '/amirnet',
      '/without-psychometric',
      '/sekhem-calculator',
      '/psychometric-dates',
    ]) {
      expect(container.querySelector(`a[href="${href}"]`)).not.toBeNull();
    }

    // Visible FAQ matches FAQPage JSON-LD word for word
    const scripts = [...container.querySelectorAll('script[type="application/ld+json"]')];
    const graph = scripts.flatMap((script) => JSON.parse(script.textContent!)['@graph']);
    const faqNodes = graph.filter((node) => node['@type'] === 'FAQPage');
    expect(faqNodes).toHaveLength(1);
    expect(faqNodes[0].mainEntity).toEqual(
      socialWorkFaq.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    );
    expect(graph.some((node) => node['@type'] === 'Dataset')).toBe(false);

    const faqSection = container.querySelector('#faq')!;
    const terms = [...faqSection.querySelectorAll('dt')].map((el) => el.textContent?.trim());
    const defs = [...faqSection.querySelectorAll('dd')].map((el) => el.textContent?.trim());
    expect(terms).toEqual(socialWorkFaq.map((item) => item.question));
    expect(defs).toEqual(socialWorkFaq.map((item) => item.answer));

    // No forbidden source/date/aggregator text
    const visibleText = container.textContent ?? '';
    expect(visibleText).not.toMatch(/מקור|עודכן|נבדק|shpieg|graduway|milgapo|psychometry\.co\.il/i);
  });

  it('shows updated HUJI, Ariel, BGU, and Tel-Hai requirements without bare mandatory-interview placeholders', async () => {
    const { container } = render(
      await ProgramPage({ params: Promise.resolve({ programId: 'social_work' }) }),
    );
    const requirementsText = container.textContent ?? '';
    expect(requirementsText).toContain('20.250');
    expect(requirementsText).toContain('גיל 20');
    expect(requirementsText).toContain('סכם 580 וגם פסיכומטרי 550');
    expect(requirementsText).toContain('ראיון אינו נדרש במסלול הרגיל');
    expect(requirementsText).toContain('טווח ועדה מ-595');

    for (const [programId, expected, forbidden] of [
      ['huji_socialwork', '20.250', 'ראיון קבלה מחייב'],
      ['ariel_socialwork', 'גיל 20', 'ראיון קבלה מחייב'],
      ['bgu_socialwork', 'ראיון אינו נדרש במסלול הרגיל', 'ראיון קבלה מחייב'],
      ['telhai_socialwork', 'טווח ועדה מ-595', 'ראיון קבלה מחייב'],
    ] as const) {
      const { container: cardContainer, unmount } = render(
        await ProgramPage({ params: Promise.resolve({ programId }) }),
      );
      expect(cardContainer.textContent, programId).toContain(expected);
      expect(cardContainer.textContent, programId).not.toContain(forbidden);
      unmount();
    }
  });
});
