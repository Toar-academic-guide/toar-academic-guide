import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('server-only', () => ({}));
vi.mock('@/server/catalogue/queries', () => ({
  listCataloguePrograms: vi.fn(),
  listCatalogueInstitutions: vi.fn(),
}));
import { listCataloguePrograms, listCatalogueInstitutions } from '@/server/catalogue/queries';
import { getStaticCatalogueInstitutions, getStaticCataloguePrograms } from '@/lib/catalogueStatic';
import { loadPublicCatalogue } from '@/lib/publicCataloguePages';
import { buildSubjectHubs } from '@/lib/publicCatalogueLinks';
import sitemap from '@/app/sitemap';
import { PAGE_CONTENT_DATES } from './pageContentDates';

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
afterEach(() => {
  vi.useRealTimers();
});

describe('authored sitemap content dates', () => {
  it('registers every static page and published subject hub with a real ISO calendar date', async () => {
    const hubs = buildSubjectHubs(await loadPublicCatalogue()).publishedHubs;
    const entries = await sitemap();
    const staticPaths = entries
      .map((entry) => new URL(entry.url).pathname)
      .filter((path) => !path.startsWith('/programs/') && !path.startsWith('/institutions/'));
    for (const path of [
      ...staticPaths,
      ...hubs.map((h) => `/programs/${h.id}`),
      ...Object.keys(PAGE_CONTENT_DATES),
    ]) {
      const date = PAGE_CONTENT_DATES[path];
      expect(date, path).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(new Date(date).toISOString().slice(0, 10), path).toBe(date);
    }
  });
  it('corrects rebuilt hubs and static pages without changing dates on every deploy', async () => {
    const before = await sitemap();
    for (const path of ['/programs/nursing']) {
      expect(before.find((entry) => new URL(entry.url).pathname === path)?.lastModified).toBe(
        '2026-11-19',
      );
    }
    for (const path of [
      '/programs/prep',
      '/programs/huji_prep',
      '/programs/biu_prep',
      '/programs/braude_prep',
      '/programs/ruppin_prep',
      '/programs/sapir_prep',
      '/programs/telhai_prep',
      '/programs/sce_prep',
      '/programs/engineering',
      '/institutions/ruppin',
      '/institutions/sce',
    ]) {
      expect(before.find((entry) => new URL(entry.url).pathname === path)?.lastModified, path).toBe(
        '2026-12-29',
      );
    }
    for (const path of [
      '/institutions/biu',
      '/programs/social_work',
      '/programs/telhai_socialwork',
      '/without-psychometric',
    ]) {
      expect(before.find((entry) => new URL(entry.url).pathname === path)?.lastModified, path).toBe(
        '2027-01-01',
      );
    }
    expect(before.find((entry) => new URL(entry.url).pathname === '/amirnet')?.lastModified).toBe(
      '2026-12-31',
    );
    for (const path of ['/calculator', '/sekhem-calculator']) {
      expect(before.find((entry) => new URL(entry.url).pathname === path)?.lastModified).toBe(
        '2026-12-16',
      );
    }
    expect(
      before.find((entry) => new URL(entry.url).pathname === '/psychometric-two-domain')
        ?.lastModified,
    ).toBe('2026-12-29');
    expect(
      before.find((entry) => new URL(entry.url).pathname === '/psychometric-dates')?.lastModified,
    ).toBe('2026-12-30');
    expect(
      before.find((entry) => new URL(entry.url).pathname === '/psychometric-accommodations')
        ?.lastModified,
    ).toBe('2026-12-29');
    for (const path of ['/programs/softwareeng', '/programs/shenkar_softwareeng']) {
      expect(before.find((entry) => new URL(entry.url).pathname === path)?.lastModified, path).toBe(
        '2026-12-16',
      );
    }
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime('2031-04-01T10:00:00Z');
    expect(await sitemap()).toEqual(before);
  });
  it('preserves newer database content and propagates it to hubs and indexes', async () => {
    const latestAuthored = Math.max(...Object.values(PAGE_CONTENT_DATES).map(Date.parse));
    const updatedAt = new Date(latestAuthored + 86_400_000).toISOString();
    vi.mocked(listCataloguePrograms).mockResolvedValue({
      data: getStaticCataloguePrograms().map((program) =>
        program.id === 'haifa_nursing' ? { ...program, updatedAt } : program,
      ),
      meta: { catalogueSource: 'database' },
    });
    const entries = await sitemap();
    for (const path of [
      '/programs/haifa_nursing',
      '/programs/nursing',
      '/institutions/haifa',
      '/programs',
      '/institutions',
    ]) {
      expect(
        entries.find((entry) => new URL(entry.url).pathname === path)?.lastModified,
        path,
      ).toBe(updatedAt);
    }
  });
  it('preserves newer live DB timestamps over authored 2026-12-16 dates for shenkar_softwareeng and softwareeng', async () => {
    const updatedAt = '2026-12-17T08:56:55.319Z';
    vi.mocked(listCataloguePrograms).mockResolvedValue({
      data: getStaticCataloguePrograms().map((program) =>
        program.id === 'shenkar_softwareeng' ? { ...program, updatedAt } : program,
      ),
      meta: { catalogueSource: 'database' },
    });
    const entries = await sitemap();
    for (const path of ['/programs/shenkar_softwareeng', '/programs/softwareeng']) {
      expect(
        entries.find((entry) => new URL(entry.url).pathname === path)?.lastModified,
        path,
      ).toBe(updatedAt);
    }
    expect(
      entries.find((entry) => new URL(entry.url).pathname === '/institutions/shenkar')
        ?.lastModified,
      '/institutions/shenkar',
    ).toBe('2026-12-29');
  });
});
