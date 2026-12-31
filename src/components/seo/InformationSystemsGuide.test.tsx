import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import nextConfig from '../../../next.config';
import { getStaticCatalogueInstitutions, getStaticCataloguePrograms } from '@/lib/catalogueStatic';
import { listCatalogueInstitutions, listCataloguePrograms } from '@/server/catalogue/queries';
import { buildProgramMetadata, buildInstitutionMetadata } from '@/lib/seo/metadata';
import { industrialGuide } from './IndustrialGuide';
import { getPublicSubjectHub } from '@/lib/publicCatalogueLinks';
import ProgramPage from '@/app/programs/[programId]/page';
import sitemap from '@/app/sitemap';
import {
  informationSystemsAnswer,
  informationSystemsFaqs,
  informationSystemsMeta,
} from '@/data/informationSystemsGuide';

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

describe('issue #582: /programs/information_systems hub, redirect, Colman name and Haifa CTA', () => {
  it('redirects /programs/infosystems to /programs/information_systems with 301 and removes it from sitemap', async () => {
    const redirects = await nextConfig.redirects!();
    expect(redirects).toContainEqual({
      source: '/programs/infosystems',
      destination: '/programs/information_systems',
      statusCode: 301,
    });
    const urls = (await sitemap()).map((entry) => new URL(entry.url).pathname);
    expect(urls).toContain('/programs/information_systems');
    expect(urls).not.toContain('/programs/infosystems');
  });

  it('renders the upgraded hub with 3 cards, 52-word answer, table, FAQs, JSON-LD and no banned copy', async () => {
    const html = renderToStaticMarkup(
      await ProgramPage({ params: Promise.resolve({ programId: 'information_systems' }) }),
    );
    expect(html).toContain(`>${informationSystemsMeta.information_systems.h1}</h1>`);
    expect(html).toContain(informationSystemsAnswer.heading);
    expect(html).toContain('למערכות מידע אפשר להתקבל לפי סכם');
    expect(html).toContain('<table');
    for (const slug of [
      '/programs/haifa_infosystems',
      '/programs/colmgmt_infosystems',
      '/programs/achva_information_systems',
      '/sekhem-calculator',
      '/without-psychometric',
    ]) {
      expect(html, slug).toContain(`href="${slug}"`);
    }
    for (const fact of [
      '680',
      '650–679',
      '95',
      '85–94.4',
      '550',
      '90',
      'אופק',
      'המסלול האקדמי המכללה למינהל',
    ]) {
      expect(html, fact).toContain(fact);
    }

    const nodes = extractJsonLd(html);
    const types = new Set(nodes.map((node) => node['@type']));
    expect(types).toContain('BreadcrumbList');
    expect(types).toContain('ItemList');
    expect(types).toContain('FAQPage');

    const faqNode = nodes.find((node) => node['@type'] === 'FAQPage') as {
      mainEntity: { name: string; acceptedAnswer: { text: string } }[];
    };
    expect(faqNode.mainEntity).toHaveLength(3);
    const faqHtml = html.slice(html.indexOf('id="faq"'));
    const faqVisibleText = faqHtml.replace(/<[^>]+>/g, '');
    expect(faqHtml).toContain('<bdi dir="ltr" class="whitespace-nowrap">650–679</bdi>');
    for (const faq of informationSystemsFaqs) {
      expect(faqVisibleText).toContain(faq.q);
      expect(faqVisibleText).toContain(faq.a);
      expect(faqNode.mainEntity).toContainEqual({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: { '@type': 'Answer', text: faq.a },
      });
    }

    for (const banned of [
      'התנאים המחייבים באתר המוסד',
      'מכללת ניהול – לימודים אקדמיים',
      'מכללת ניהול - לימודים אקדמיים',
      'הציונים שלך',
      'הסיכויים שלך',
      'הסכם שלך',
      'מקור',
    ]) {
      expect(html, banned).not.toContain(banned);
    }
  });

  it('uses approved metadata without disclaimer on the hub and all 3 children, and hides Haifa notify CTA', async () => {
    for (const id of [
      'information_systems',
      'haifa_infosystems',
      'colmgmt_infosystems',
      'achva_information_systems',
    ] as const) {
      const metadata = await buildProgramMetadata(id);
      expect(metadata.title).toBe(informationSystemsMeta[id].title);
      expect(metadata.description).toBe(informationSystemsMeta[id].description);
      expect(metadata.description).not.toContain('התנאים המחייבים באתר המוסד');
    }

    const haifaHtml = renderToStaticMarkup(
      await ProgramPage({ params: Promise.resolve({ programId: 'haifa_infosystems' }) }),
    );
    expect(haifaHtml).not.toContain('עדכנו אותי');
    expect(haifaHtml).not.toContain('/programs/infosystems');
    expect(haifaHtml).toContain('680');

    const colmanHtml = renderToStaticMarkup(
      await ProgramPage({ params: Promise.resolve({ programId: 'colmgmt_infosystems' }) }),
    );
    expect(colmanHtml).toContain('המסלול האקדמי המכללה למינהל');
    expect(colmanHtml).not.toContain('מכללת ניהול – לימודים אקדמיים');
    expect(colmanHtml).not.toContain('/programs/infosystems');

    const colmanInstMeta = await buildInstitutionMetadata('colman');
    expect(colmanInstMeta.title).toContain('המסלול האקדמי המכללה למינהל');
    expect(colmanInstMeta.title).not.toContain('מכללת ניהול');

    const industrial = await getPublicSubjectHub('industrial');
    const industrialHtml = renderToStaticMarkup(await industrialGuide(industrial!.hub));
    expect(industrialHtml).toContain('href="/programs/information_systems"');
    expect(industrialHtml).not.toContain('/programs/infosystems');
  });
});
