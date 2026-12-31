// @vitest-environment jsdom
import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  criminologyAnswerHeading,
  criminologyAnswerLinkLabel,
  criminologyAnswerPrefix,
  criminologyAnswerSuffix,
  criminologyChildDescriptions,
  criminologyColumns,
  criminologyCtaLinks,
  criminologyDescription,
  criminologyFaq,
  criminologyFaqHeading,
  criminologyHeading,
  criminologyRows,
  criminologyTableHeading,
  criminologyTitle,
} from '@/data/criminologyComparison';
import { PAGE_CONTENT_DATES } from '@/lib/seo/pageContentDates';
import ProgramPage, { generateMetadata, revalidate } from './page';

vi.mock('server-only', () => ({}));
vi.mock('@/env', () => ({ getCatalogueSourceMode: () => 'static' }));
vi.mock('@/context/AuthContext', () => ({ useAuth: () => ({ user: null, loading: false }) }));
vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/navigation')>()),
  usePathname: () => '/programs/criminology',
}));

describe('/programs/criminology hub and child pages (#581)', () => {
  it('preserves 1-hour ISR and bumps the sitemap content date', () => {
    expect(revalidate).toBe(3600);
    expect(PAGE_CONTENT_DATES['/programs/criminology']).toBe('2026-12-29');
  });

  it('renders the upgraded hub answer block, 4-row comparison table, CTAs, cards, FAQs, and JSON-LD', async () => {
    const params = Promise.resolve({ programId: 'criminology' });
    const meta = await generateMetadata({ params });
    expect(meta.title).toBe(criminologyTitle);
    expect(meta.description).toBe(criminologyDescription);
    expect(meta.openGraph).toMatchObject({
      title: criminologyTitle,
      description: criminologyDescription,
    });
    expect(meta.twitter).toMatchObject({
      title: criminologyTitle,
      description: criminologyDescription,
    });
    expect(JSON.stringify(meta)).not.toContain('התנאים המחייבים');

    const { container } = render(await ProgramPage({ params }));
    const main = container.querySelector('main')!;
    const h1 = main.querySelector('h1')!;
    expect(h1.textContent?.trim()).toBe(criminologyHeading);

    const answerBlock = h1.nextElementSibling!;
    expect(answerBlock.querySelector('h2')?.textContent).toBe(criminologyAnswerHeading);
    const answerParagraph = answerBlock.querySelector('p')!;
    const expectedAnswer = `${criminologyAnswerPrefix}${criminologyAnswerLinkLabel}${criminologyAnswerSuffix}`;
    expect(answerParagraph.textContent).toBe(expectedAnswer);
    expect(expectedAnswer.trim().split(/\s+/).length).toBe(51);
    expect(answerParagraph.textContent).not.toMatch(/בר[־-]אילן|אריאל|בית ברל|אשקלון/);
    expect(answerParagraph.querySelector('a')?.getAttribute('href')).toBe('/calculator');
    expect(answerParagraph.querySelector('a')?.textContent).toBe(criminologyAnswerLinkLabel);

    const table = main.querySelector('table')!;
    expect(
      Boolean(answerBlock.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING),
    ).toBe(true);
    expect(main.querySelector('#criminology-comparison')?.textContent).toBe(
      criminologyTableHeading,
    );
    expect(Array.from(table.querySelectorAll('thead th'), (th) => th.textContent)).toEqual([
      ...criminologyColumns,
    ]);

    const rows = Array.from(table.querySelectorAll('tbody tr'));
    expect(rows).toHaveLength(4);
    expect(
      rows.map((row) => ({
        institution: row.querySelector('th')?.textContent,
        href: row.querySelector('th a')?.getAttribute('href') ?? undefined,
        cells: Array.from(row.querySelectorAll('td'), (td) => td.textContent),
      })),
    ).toEqual(
      criminologyRows.map((row) => ({
        institution: row.institution,
        href: row.href,
        cells: [row.withoutPsychometric, row.withPsychometric, row.otherRequirements],
      })),
    );

    // BIU's psychometric/combined cell must stay strictly empty.
    const biuCombinedCell = rows[0].querySelectorAll('td')[1];
    expect(biuCombinedCell.innerHTML).toBe('');
    expect(biuCombinedCell.textContent).toBe('');

    // Ashkelon must be plain text with no link.
    expect(rows[3].querySelector('a')).toBeNull();

    // CTA links directly below the table.
    const comparisonSection = table.closest('section')!;
    for (const { label, href } of criminologyCtaLinks) {
      const link = Array.from(comparisonSection.querySelectorAll('a')).find(
        (anchor) => anchor.getAttribute('href') === href && anchor.textContent === label,
      );
      expect(link, `${label} -> ${href}`).toBeTruthy();
    }

    // Existing 3 encoded requirement cards still render below the table.
    const requirementsSection = Array.from(main.querySelectorAll('section')).find(
      (section) => section.querySelector('h2')?.textContent?.trim() === 'תנאי קבלה',
    )!;
    expect(
      Boolean(
        table.compareDocumentPosition(requirementsSection) & Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    ).toBe(true);
    const cardHeadings = Array.from(requirementsSection.querySelectorAll('h3'), (h) =>
      h.textContent?.trim(),
    );
    expect(cardHeadings).toEqual(['אוניברסיטת בר-אילן', 'אוניברסיטת אריאל', 'מכללת בית ברל']);

    // Visible FAQs match FAQPage JSON-LD 1:1.
    const faqSection = Array.from(main.querySelectorAll('section')).find(
      (section) => section.querySelector('h2')?.textContent?.trim() === criminologyFaqHeading,
    )!;
    const visibleFaqs = Array.from(faqSection.querySelectorAll(':scope > div > div')).map(
      (item) => ({
        question: item.querySelector('h3')?.textContent,
        answer: item.querySelector('p')?.textContent,
      }),
    );
    expect(visibleFaqs).toEqual(criminologyFaq);

    const graph = Array.from(
      container.querySelectorAll('script[type="application/ld+json"]'),
    ).flatMap((script) => JSON.parse(script.textContent!)['@graph']);

    const breadcrumb = graph.find((node) => node['@type'] === 'BreadcrumbList');
    expect(breadcrumb.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'בית', item: 'https://findmyway.co.il/' },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'מוסדות לימוד',
        item: 'https://findmyway.co.il/institutions',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: 'קרימינולוגיה',
        item: 'https://findmyway.co.il/programs/criminology',
      },
    ]);

    const itemList = graph.find((node) => node['@type'] === 'ItemList');
    expect(itemList.itemListElement).toEqual([
      {
        '@type': 'ListItem',
        position: 1,
        name: 'אוניברסיטת בר-אילן',
        url: 'https://findmyway.co.il/programs/biu_criminology',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'אוניברסיטת אריאל',
        url: 'https://findmyway.co.il/programs/ariel_criminology',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: 'מכללת בית ברל',
        url: 'https://findmyway.co.il/programs/beit_berl_criminology',
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: 'המכללה האקדמית אשקלון',
      },
    ]);
    expect('url' in itemList.itemListElement[3]).toBe(false);

    const faqLd = graph.find((node) => node['@type'] === 'FAQPage');
    expect(faqLd.mainEntity).toEqual(
      visibleFaqs.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    );

    // Zero source labels, disclaimers, singular "שלך", or external source links.
    const visibleText = main.textContent ?? '';
    expect(visibleText).not.toMatch(
      /מקור|נבדק|שבדקנו|התנאים המחייבים|הערכה בלבד|אינו מבטיח קבלה|בדקו באתר המוסד|לא פורסם|שלך/,
    );
    expect(main.querySelector('a[href^="http"]')).toBeNull();
  });

  it.each([
    ['biu_criminology', /ממוצע בגרות.*98|98.*ממוצע בגרות/],
    ['ariel_criminology', /560/],
    ['beit_berl_criminology', /85/],
  ] as const)(
    'cleans child metadata and hides false threshold-alert CTA on /programs/%s while keeping published requirements',
    async (programId, expectedRequirementPattern) => {
      const params = Promise.resolve({ programId });
      const meta = await generateMetadata({ params });
      const expectedDescription = criminologyChildDescriptions[programId];
      expect(meta.description).toBe(expectedDescription);
      expect(meta.openGraph).toMatchObject({ description: expectedDescription });
      expect(meta.twitter).toMatchObject({ description: expectedDescription });
      expect(JSON.stringify(meta)).not.toContain('התנאים המחייבים באתר המוסד');

      const { container } = render(await ProgramPage({ params }));
      const main = container.querySelector('main')!;
      const text = main.textContent ?? '';
      expect(text).not.toContain('עדכנו אותי');
      expect(text).toMatch(expectedRequirementPattern);

      const graph = Array.from(
        container.querySelectorAll('script[type="application/ld+json"]'),
      ).flatMap((script) => JSON.parse(script.textContent!)['@graph']);
      expect(graph.some((node) => node['@type'] === 'FAQPage')).toBe(false);
    },
  );
});
