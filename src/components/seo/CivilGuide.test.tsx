import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import nextConfig from '../../../next.config';
import { getStaticCatalogueInstitutions, getStaticCataloguePrograms } from '@/lib/catalogueStatic';
import { listCatalogueInstitutions, listCataloguePrograms } from '@/server/catalogue/queries';
import { buildProgramMetadata } from '@/lib/seo/metadata';
import ProgramPage from '@/app/programs/[programId]/page';
import {
  civilAnswer,
  civilCtaLinks,
  civilFaqs,
  civilMeta,
  civilTableRows,
} from '@/data/civilGuide';

vi.mock('server-only', () => ({}));
vi.mock('@/components/WayPageShell', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
vi.mock('@/server/catalogue/queries', () => ({
  listCataloguePrograms: vi.fn(),
  listCatalogueInstitutions: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(listCataloguePrograms).mockResolvedValue({
    data: getStaticCataloguePrograms(),
    meta: { catalogueSource: 'static' },
  });
  vi.mocked(listCatalogueInstitutions).mockResolvedValue({
    data: getStaticCatalogueInstitutions(),
    meta: {},
  });
});

function extractJsonLd(html: string) {
  const nodes: Record<string, unknown>[] = [];
  for (const match of html.matchAll(
    /<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
  )) {
    const parsed = JSON.parse(match[1].replaceAll('\\u003c', '<'));
    if (Array.isArray(parsed?.['@graph'])) {
      nodes.push(...parsed['@graph']);
    } else if (Array.isArray(parsed)) {
      nodes.push(...parsed);
    } else if (parsed) {
      nodes.push(parsed);
    }
  }
  return nodes;
}

describe('issue #586: /programs/civil hub upgrade and child fixes', () => {
  it('preserves 301 redirect from /programs/civil_eng to /programs/civil', async () => {
    const redirects = await nextConfig.redirects!();
    expect(redirects).toContainEqual({
      source: '/programs/civil_eng',
      destination: '/programs/civil',
      statusCode: 301,
    });
  });

  it('renders /programs/civil with answer, 4-row table (empty cells, plain-text BGU/SCE), FAQs, JSON-LD and no 87–88 or banned copy', async () => {
    const html = renderToStaticMarkup(
      await ProgramPage({ params: Promise.resolve({ programId: 'civil' }) }),
    );
    expect(html).toContain(`>${civilMeta.civil.h1}</h1>`);
    expect(html).toContain(civilAnswer.heading);
    expect(html).toContain(
      'ללימודי הנדסה אזרחית והנדסת בניין אפשר להתקבל לפי סכם המשלב בגרות ופסיכומטרי',
    );
    expect(html).toContain('<table');
    expect(html).toContain('88');
    expect(html).not.toContain('87–88');
    expect(html).not.toContain('87-88');

    for (const row of civilTableRows) {
      expect(html, row.id).toContain(row.institution);
      if (row.href) {
        expect(html, row.href).toContain(`href="${row.href}"`);
      }
    }
    for (const cta of civilCtaLinks) {
      expect(html, cta.href).toContain(`href="${cta.href}"`);
    }

    const nodes = extractJsonLd(html);
    const types = new Set(nodes.map((node) => node['@type']));
    expect(types).toContain('BreadcrumbList');
    expect(types).toContain('ItemList');
    expect(types).toContain('FAQPage');

    const itemList = nodes.find((node) => node['@type'] === 'ItemList') as {
      itemListElement: { name: string; url?: string }[];
    };
    expect(itemList.itemListElement).toHaveLength(4);
    expect(itemList.itemListElement[0].url).toBe('https://findmyway.co.il/programs/technion_civil');
    expect(itemList.itemListElement[1].url).toBe(
      'https://findmyway.co.il/programs/ariel_civil_eng',
    );
    expect(itemList.itemListElement[2].url).toBeUndefined();
    expect(itemList.itemListElement[3].url).toBeUndefined();

    const faqNode = nodes.find((node) => node['@type'] === 'FAQPage') as {
      mainEntity: { name: string; acceptedAnswer: { text: string } }[];
    };
    expect(faqNode.mainEntity).toHaveLength(3);
    for (const faq of civilFaqs) {
      expect(html).toContain(faq.question);
      expect(html).toContain(faq.answer);
      expect(faqNode.mainEntity).toContainEqual({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      });
    }

    for (const banned of [
      'התנאים המחייבים באתר המוסד',
      'הערכה בלבד',
      'אינו מבטיח קבלה',
      'בדקו באתר המוסד',
      'לפי מחשבון המוסד',
      'לא פורסם',
      'טרם פורסמו',
      'מקור',
    ]) {
      expect(html, banned).not.toContain(banned);
    }
  });

  it('uses approved disclaimer-free metadata on hub and both children, surfaces sekhem 88 on technion_civil, and hides notify CTAs', async () => {
    for (const id of ['civil', 'technion_civil', 'ariel_civil_eng'] as const) {
      const metadata = await buildProgramMetadata(id);
      expect(metadata.title).toBe(civilMeta[id].title);
      expect(metadata.description).toBe(civilMeta[id].description);
      expect(metadata.openGraph?.description).toBe(civilMeta[id].description);
      expect(metadata.twitter?.description).toBe(civilMeta[id].description);
      expect(metadata.description).not.toContain('התנאים המחייבים באתר המוסד');
      expect(metadata.description).not.toContain('87–88');
    }

    const technionHtml = renderToStaticMarkup(
      await ProgramPage({ params: Promise.resolve({ programId: 'technion_civil' }) }),
    );
    const technionText = technionHtml.replace(/<[^>]+>/g, '');
    expect(technionText).toContain('מסלול רגיל (הנדסה אזרחית): סכם 88.');
    expect(technionText).not.toContain('תנאי המסלול הרגיל מפורטים באתר הטכניון');
    expect(technionText).not.toContain('87–88');
    expect(technionText).toContain('ממוצע בגרות רגיל 90 לפחות');
    expect(technionHtml).not.toContain('עדכנו אותי');

    const arielHtml = renderToStaticMarkup(
      await ProgramPage({ params: Promise.resolve({ programId: 'ariel_civil_eng' }) }),
    );
    expect(arielHtml).toContain('מתמטיקה ופיזיקה');
    expect(arielHtml).not.toContain('עדכנו אותי');
  });
});
