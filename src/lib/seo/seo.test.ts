// @vitest-environment jsdom

import { readFileSync } from 'node:fs';
import type { InstitutionId } from '@/data/institutions';
import { eePublicPrograms } from '@/data/eeComparison';
import { applyCatalogueContentRepair } from '@/data/admissions/catalogueContentRepair';
import { AuthProvider } from '@/context/AuthContext';
import { createElement, type ReactNode } from 'react';
import PrivacyPage from '@/app/privacy/page';
import InstitutionPage, {
  generateMetadata as generateInstitutionMetadata,
} from '@/app/institutions/[institutionId]/page';
import AcademicProfileForm from '@/components/AcademicProfileForm';
import StudyJourney, { journeySteps } from '@/components/StudyJourney';
import ProgramPage, {
  generateMetadata as generateProgramMetadata,
} from '@/app/programs/[programId]/page';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import JsonLd from '@/components/seo/JsonLd';
import { getInstitutionDirectoryItems } from '@/data/institutionDirectory';
import { buildRobots, TRAINING_BOTS_POLICY } from './robots';
import { buildSubjectHubs } from '@/lib/publicCatalogueLinks';
import { getStaticCatalogueInstitutions, getStaticCataloguePrograms } from '@/lib/catalogueStatic';
import {
  getPublicInstitutionPageData,
  getPublicProgramPageData,
  getPublicProgramRequirementSources,
  loadPublicCatalogue,
} from '@/lib/publicCataloguePages';
import * as catalogueDisplayText from '@/lib/catalogueDisplayText';
import { absoluteUrl, SITE_ALT_NAMES, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site';
import {
  indexableInstitutionIds,
  indexableProgramIds,
  isIndexableInstitution,
  isIndexableProgram,
} from './indexability';
import { buildInstitutionMetadata, buildProgramMetadata } from './metadata';
import { canonicalProgramId, PROGRAM_RETIREMENT_REDIRECTS } from './programAliases';
import {
  breadcrumbLd,
  institutionDirectoryLd,
  sekhemCalculatorLd,
  webApplicationLd,
  institutionBreadcrumbLd,
  institutionLd,
  organizationLd,
  programBreadcrumbLd,
  programLd,
  websiteLd,
} from './jsonLd';

vi.mock('server-only', () => ({}));
vi.mock('next/navigation', async () => {
  const actual = await vi.importActual<typeof import('next/navigation')>('next/navigation');
  return {
    ...actual,
    useRouter: () => ({ push() {}, replace() {}, prefetch() {} }),
    usePathname: () => '/',
    useSearchParams: () => new URLSearchParams(),
  };
});
vi.mock('@/components/WayPageShell', () => ({
  default: ({ children }: { children: ReactNode }) => children,
}));
vi.mock('@/server/catalogue/queries', () => ({
  listCataloguePrograms: vi.fn(),
  listCatalogueInstitutions: vi.fn(),
}));
import { listCataloguePrograms, listCatalogueInstitutions } from '@/server/catalogue/queries';
beforeEach(() => {
  vi.mocked(listCataloguePrograms).mockResolvedValue({
    data: getStaticCataloguePrograms().map((program) => ({
      ...program,
      institutionId: program.institutionId ?? (program.linkedInstitutionIds[0] as InstitutionId),
    })),
    meta: { catalogueSource: 'database' },
  });
  vi.mocked(listCatalogueInstitutions).mockResolvedValue({
    data: [
      ...getStaticCatalogueInstitutions(),
      ...getInstitutionDirectoryItems()
        .filter(
          (item) =>
            !getStaticCatalogueInstitutions().some((institution) => institution.id === item.id),
        )
        .map((item) => ({
          id: item.id as InstitutionId,
          name: item.name,
          region: 'center' as const,
        })),
    ],
    meta: {},
  });
});
const institutions = getStaticCatalogueInstitutions();
const programs = [...getStaticCataloguePrograms(), ...eePublicPrograms];

describe('crawl policy', () => {
  it('directs llms.txt readers to public pages and preserves the business-model disclosure', async () => {
    const llms = readFileSync('public/llms.txt', 'utf8');
    expect(llms).not.toContain('/app/');
    expect(llms).toContain(
      '- [מועדי פסיכומטרי](https://findmyway.co.il/psychometric-dates): תאריכי הבחינה וסיום ההרשמה לפי לוח מאל״ו.',
    );
    expect(llms).toContain(
      '- [ימים פתוחים](https://findmyway.co.il/open-days): תאריכים של ימים פתוחים באוניברסיטאות ובמכללות, עם קישורים למוסדות.',
    );
    expect(llms).toContain('https://findmyway.co.il/institutions');
    expect(llms).toContain('https://findmyway.co.il/programs/<id>');
    expect(llms.split('\n')).toContain(
      'Business model: MyWay is free for students; revenue comes from referring qualified leads to academic institutions.',
    );
    expect(llms).not.toMatch(/Last updated:/i);
    expect(llms).not.toContain('תאריך בדיקה');
  });

  it('separates wildcard, search and allowed training policies with operational exclusions', async () => {
    expect(robots()).toEqual(buildRobots(TRAINING_BOTS_POLICY));
    const result = buildRobots('allow');
    const rules = Array.isArray(result.rules) ? result.rules : [result.rules];
    expect(rules.map((rule) => rule.userAgent)).toEqual([
      '*',
      [
        'OAI-SearchBot',
        'ChatGPT-User',
        'PerplexityBot',
        'Perplexity-User',
        'Claude-SearchBot',
        'Claude-User',
      ],
      ['GPTBot', 'ClaudeBot', 'Google-Extended', 'CCBot', 'Applebot-Extended'],
    ]);
    for (const rule of rules) {
      expect(rule.allow).toBe('/');
      expect(rule.disallow).toEqual([
        '/app/',
        '/login',
        '/api/',
        '/internal/',
        '/auth/',
        '/admission-alerts/',
        '/ingest/',
        '/dev',
      ]);
      expect(rule.disallow).not.toContain('/signup');
      expect(rule.disallow).not.toContain('/enquiry');
      expect(rule.disallow).not.toContain('/threshold-alerts');
    }
    expect(result.sitemap).toBe(`${SITE_URL}/sitemap.xml`);
    expect(result.host).toBe(SITE_URL);
  });

  it('can block training in one policy change without affecting answer/search crawlers', async () => {
    const allowed = buildRobots('allow');
    const blocked = buildRobots('block');
    expect(Array.isArray(allowed.rules) && Array.isArray(blocked.rules)).toBe(true);
    if (!Array.isArray(allowed.rules) || !Array.isArray(blocked.rules))
      throw new Error('Expected rule groups');
    expect(blocked.rules.slice(0, 2)).toEqual(allowed.rules.slice(0, 2));
    expect(blocked.rules[2].userAgent).toEqual(allowed.rules[2].userAgent);
    expect(blocked.rules[2].disallow).toBe('/');
    expect(blocked.rules[2].allow).toBeUndefined();
  });

  it('indexes exactly existing non-opaque pages with at least one resolved relation', async () => {
    for (const institution of institutions) {
      expect(await isIndexableInstitution(institution.id)).toBe(
        !institution.id.startsWith('mon_') &&
          programs.some(
            (p) => p.isListed !== false && p.linkedInstitutionIds.includes(institution.id),
          ),
      );
    }
    // Pharmacy has its own comparison even without separate programme pages.
    const thinSubjects = new Set<string>();
    for (const program of programs) {
      const data = await getPublicProgramPageData(program.id);
      if (
        data?.isGeneral &&
        program.id !== 'pharmacy' &&
        !Object.values(data.institutionProgramPaths).some((path) => path.startsWith('/programs/'))
      )
        thinSubjects.add(program.id);
    }
    expect([...thinSubjects].sort()).toEqual(['communication', 'nutrition', 'sports_science']);
    for (const program of programs) {
      expect(await isIndexableProgram(program.id)).toBe(
        !Object.hasOwn(PROGRAM_RETIREMENT_REDIRECTS, program.id) &&
          !program.id.endsWith('_engineering') &&
          canonicalProgramId(program.id) === program.id &&
          !program.id.startsWith('mon_') &&
          program.isListed !== false &&
          (await getPublicProgramPageData(program.id))!.institutions.length > 0 &&
          !thinSubjects.has(program.id),
      );
    }
    expect(await isIndexableInstitution('tau')).toBe(true);
    expect(await isIndexableProgram('tau_cs')).toBe(true);
    expect(await isIndexableInstitution('weizmann')).toBe(false);
    expect(await isIndexableInstitution('missing')).toBe(false);
    expect(await isIndexableProgram('missing')).toBe(false);
    expect(await indexableInstitutionIds()).toEqual(
      institutions
        .filter(
          (i) =>
            !i.id.startsWith('mon_') &&
            programs.some((p) => p.isListed !== false && p.linkedInstitutionIds.includes(i.id)),
        )
        .map((i) => i.id),
    );
    expect(await indexableProgramIds()).toEqual(
      programs
        .filter(
          (p) =>
            !Object.hasOwn(PROGRAM_RETIREMENT_REDIRECTS, p.id) &&
            !p.id.endsWith('_engineering') &&
            canonicalProgramId(p.id) === p.id &&
            !p.id.startsWith('mon_') &&
            p.isListed !== false &&
            institutions.some((i) => p.linkedInstitutionIds.includes(i.id)) &&
            !thinSubjects.has(p.id),
        )
        .map((p) => p.id),
    );
  }, 15_000);

  it('keeps canonical public URLs in order with stable data modification dates', async () => {
    const entries = await sitemap();
    for (const path of ['/tt', '/ig', '/fb', '/wa']) {
      expect(entries.map((entry) => entry.url)).not.toContain(`${SITE_URL}${path}`);
    }
    const urls = entries.map((entry) => entry.url);
    const catalogue = await loadPublicCatalogue();
    const generatedHubIds = buildSubjectHubs(catalogue)
      .hubs.map((hub) => hub.id)
      .filter((id) => !catalogue.generalProgramIds.has(id));
    expect(urls).toEqual([
      `${SITE_URL}/`,
      `${SITE_URL}/about`,
      `${SITE_URL}/sekhem-calculator`,
      `${SITE_URL}/calculator`,
      `${SITE_URL}/threshold-alerts`,
      `${SITE_URL}/psychometric-dates`,
      `${SITE_URL}/psychometric-two-domain`,
      `${SITE_URL}/amirnet`,
      `${SITE_URL}/psychometric-accommodations`,
      `${SITE_URL}/atuda`,
      `${SITE_URL}/open-days`,
      `${SITE_URL}/transfer`,
      `${SITE_URL}/without-psychometric`,
      `${SITE_URL}/bagrut-improvement`,
      `${SITE_URL}/institutions`,
      `${SITE_URL}/programs`,
      ...(await indexableInstitutionIds()).map(
        (id) => `${SITE_URL}/institutions/${encodeURIComponent(id)}`,
      ),
      ...(await indexableProgramIds()).map(
        (id) => `${SITE_URL}/programs/${encodeURIComponent(id)}`,
      ),
      // Subject hubs generated from institution programmes (no catalogue row).
      ...generatedHubIds.map((id) => `${SITE_URL}/programs/${encodeURIComponent(id)}`),
    ]);
    expect(generatedHubIds).toContain('engineering');
    expect(generatedHubIds).toContain('civil');
    expect(generatedHubIds).not.toContain('civil_eng');
    expect(generatedHubIds).not.toContain('infosystems');
    expect(generatedHubIds).toContain('information_systems');
    expect(generatedHubIds).toHaveLength(72);
    expect(urls.filter((url) => url.endsWith('_subject'))).toEqual([]);
    expect(urls).toContain(`${SITE_URL}/institutions/tau`);
    expect(urls).toContain(`${SITE_URL}/programs/tau_cs`);
    expect(urls).toContain(`${SITE_URL}/programs/ono_psychology`);
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls).not.toContain(`${SITE_URL}/programs/danon_cs`);
    for (const id of Object.keys(PROGRAM_RETIREMENT_REDIRECTS))
      expect(urls).not.toContain(`${SITE_URL}/programs/${encodeURIComponent(id)}`);
    for (const program of programs) {
      if (canonicalProgramId(program.id) !== program.id)
        expect(urls).not.toContain(`${SITE_URL}/programs/${encodeURIComponent(program.id)}`);
    }
    expect(urls).toContain(`${SITE_URL}/programs/ruppin_cs`);
    // PM rule (#271): general subjects with no programme links stay out of the sitemap.
    // Education now links to Achva's source-backed B.Ed. route.
    for (const id of ['communication', 'nutrition', 'sports_science'])
      expect(urls).not.toContain(`${SITE_URL}/programs/${id}`);
    // JAMD is a one-for-one replacement; TAU and Sam Spiegel each lose a
    // duplicate programme. Retiring the unsupported documentary row also removes
    // its sole subject hub (official sources checked 24.10.2026).
    expect(urls).not.toContain(`${SITE_URL}/programs/samspiegel_documentary`);
    expect(urls).not.toContain(`${SITE_URL}/programs/documentary`);
    expect(urls).not.toContain(`${SITE_URL}/programs/kinneret_sound_eng`);
    for (const id of ['telhai_nursing', 'ono_socialwork', 'tlvyaffo_socialwork'])
      expect(urls).not.toContain(`${SITE_URL}/programs/${id}`);
    expect(urls).not.toContain(`${SITE_URL}/programs/ono_medicine`);
    expect(urls).toContain(`${SITE_URL}/programs/ono_nursing`);
    expect(urls).toContain(`${SITE_URL}/atuda`);
    for (const institution of ['ruppin', 'hit', 'shenkar', 'sce']) {
      expect(urls).toContain(`${SITE_URL}/programs/${institution}_industrial_eng`);
    }
    expect(urls).toContain(`${SITE_URL}/institutions/lev`);
    for (const id of ['huji_ee', 'hit_ee', 'braude_ee', 'sce_ee', 'jct_ee']) {
      expect(urls).toContain(`${SITE_URL}/programs/${id}`);
    }
    expect(urls.filter((url) => url.endsWith('_engineering'))).toEqual([]);
    expect(urls).toContain(`${SITE_URL}/programs/shenkar_softwareeng`);
    expect(urls).toHaveLength(436);
    expect(urls).toContain(`${SITE_URL}/bagrut-improvement`);
    for (const id of ['haifa_fine_arts', 'shenkar_fine_arts', 'tau_multidisciplinary_arts']) {
      expect(urls).toContain(`${SITE_URL}/programs/${id}`);
    }
    for (const retired of [
      'institutions/broshim',
      'programs/broshim_homeopathy',
      'programs/broshim_psychotherapy',
      'programs/broshim_naturopathy',
    ]) {
      expect(urls).not.toContain(`${SITE_URL}/${retired}`);
    }
    expect(entries.find((entry) => entry.url === `${SITE_URL}/amirnet`)).toMatchObject({
      url: `${SITE_URL}/amirnet`,
      lastModified: '2026-12-31',
      changeFrequency: 'weekly',
    });
    expect(entries.find((entry) => entry.url === `${SITE_URL}/psychometric-dates`)).toMatchObject({
      url: `${SITE_URL}/psychometric-dates`,
      lastModified: '2026-12-30',
      changeFrequency: 'weekly',
    });
    const subjectIndex = entries.find((entry) => entry.url === `${SITE_URL}/programs`)!;
    expect(subjectIndex.priority).toBe(0.9);
    // The index changes whenever any programme page changes.
    const programDates = entries
      .filter((entry) => entry.url.startsWith(`${SITE_URL}/programs/`))
      .map((entry) => Date.parse(String(entry.lastModified)));
    expect(Date.parse(String(subjectIndex.lastModified))).toBe(Math.max(...programDates));
    for (const url of urls) {
      expect(new URL(url).origin).toBe(SITE_URL);
      expect(url.endsWith('/')).toBe(url === `${SITE_URL}/`);
      expect(url).not.toMatch(/mon_|\/(?:app|login|signup|enquiry|internal|auth|api|dev)(?:\/|$)/);
    }
    for (const entry of entries) {
      expect(entry.lastModified).toBeTruthy();
      expect(Number.isFinite(Date.parse(String(entry.lastModified)))).toBe(true);
      expect(entry.changeFrequency).toBe(entry.url.endsWith('/about') ? 'monthly' : 'weekly');
      expect(entry.priority).toBeGreaterThan(0);
      expect(entry.priority).toBeLessThanOrEqual(1);
    }
    expect(entries[0].priority).toBe(1);
    expect(new Set(entries.map((entry) => entry.lastModified)).size).toBeGreaterThan(1);
    vi.useFakeTimers();
    try {
      vi.setSystemTime('2030-01-01T00:00:00Z');
      expect(await sitemap()).toEqual(entries);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('metadata', () => {
  it('uses live catalogue names and keeps unlisted saved references out of search indexing', async () => {
    const program = programs.find((item) => item.id === 'tau_cs')!;
    vi.mocked(listCataloguePrograms).mockResolvedValue({
      data: [{ ...program, name: 'שם מסלול מעודכן', isListed: false }],
      meta: { catalogueSource: 'database' },
    });
    const metadata = await buildProgramMetadata(program.id);
    expect(metadata.title).toContain('שם מסלול מעודכן');
    expect(metadata.robots).toEqual({ index: false, follow: true });
    expect(await indexableProgramIds()).not.toContain(program.id);
    expect(await getPublicProgramPageData(program.id)).not.toBeNull();
  });

  it('uses a fixed production origin and general study copy', async () => {
    expect(SITE_NAME).toBe('MyWay');
    expect(SITE_ALT_NAMES).toEqual(['FindMyWay', 'Way', 'findmyway.co.il']);
    expect(SITE_DESCRIPTION).toMatch(/תארים.*קורסים.*תעודה.*בינלאומיות/);
    expect(absoluteUrl()).toBe(`${SITE_URL}/`);
    expect(absoluteUrl('/')).toBe(`${SITE_URL}/`);
    expect(absoluteUrl('/about/')).toBe(`${SITE_URL}/about`);
    expect(absoluteUrl('/institutions/tau')).toBe(`${SITE_URL}/institutions/tau`);
  });

  it('builds institution-specific title, admissions copy, canonical and social metadata', async () => {
    const data = (await getPublicInstitutionPageData('tau'))!;
    const meta = await buildInstitutionMetadata('tau');
    expect(meta.title).toBe(`${data.institution.name}: תנאי קבלה ומחשבון סכם 2027`);
    expect(meta.description).toContain(data.institution.name);
    expect(meta.description).toContain('ציון התאמה');
    expect(meta.alternates).toEqual({ canonical: '/institutions/tau' });
    expect(meta.openGraph).toMatchObject({
      title: meta.title,
      description: meta.description,
      url: '/institutions/tau',
      type: 'website',
      locale: 'he_IL',
      siteName: 'MyWay',
    });
    expect(meta.robots).toBeUndefined();
  });

  it('distinguishes single-provider programs from generic multi-provider records', async () => {
    const data = (await getPublicProgramPageData('tau_cs'))!;
    const meta = await buildProgramMetadata('tau_cs');
    expect(meta.title).toBe(`${data.program.name} – ${data.institutions[0].name}: תנאי קבלה`);
    expect(meta.alternates).toEqual({ canonical: '/programs/tau_cs' });
    expect(meta.openGraph).toMatchObject({
      title: meta.title,
      description: meta.description,
      url: '/programs/tau_cs',
      type: 'website',
      locale: 'he_IL',
    });
    expect(meta.robots).toBeUndefined();
    expect((await buildProgramMetadata('cs')).title).toBe(
      'לימודי מדעי המחשב: תנאי קבלה וסיכויי קבלה',
    );
  });

  it('builds metadata and JSON-LD without computing admission requirement summaries', async () => {
    const requirements = vi.spyOn(catalogueDisplayText, 'catalogueAdmissionRequirements');
    for (const id of ['nursing', 'haifa_nursing']) {
      const page = (await getPublicProgramPageData(id))!;
      expect((await buildProgramMetadata(id)).title).toBeTruthy();
      expect((await programLd(page)).provider.length).toBe(page.institutions.length);
      expect(programBreadcrumbLd(page).itemListElement.length).toBeGreaterThan(0);
    }
    expect(requirements).not.toHaveBeenCalled();
  });

  it('keeps the Danon alias renderable with only canonical SEO identities and no noindex', async () => {
    // The retired ID exists in persisted catalogues, but is absent from current static data.
    const canonical = programs.find((program) => program.id === 'danon_culinary')!;
    vi.mocked(listCataloguePrograms).mockResolvedValue({
      data: [...programs, { ...canonical, id: 'danon_cs' }],
      meta: { catalogueSource: 'database' },
    });
    const page = (await getPublicProgramPageData('danon_cs'))!;
    const metadata = await buildProgramMetadata('danon_cs');
    expect(metadata.alternates).toEqual({ canonical: '/programs/danon_culinary' });
    expect(metadata.openGraph).toMatchObject({ url: '/programs/danon_culinary' });
    expect(metadata.robots).toBeUndefined();
    expect(metadata.title).toBe('קולינריה — דנון – מכון דנון לבישול: תנאי קבלה');
    expect((await buildProgramMetadata('danon_culinary')).title).toBe(metadata.title);
    expect(await indexableProgramIds()).not.toContain('danon_cs');
    expect((await sitemap()).map((entry) => entry.url)).not.toContain(
      `${SITE_URL}/programs/danon_cs`,
    );
    const titles = await Promise.all(
      (await indexableProgramIds()).map(async (id) => (await buildProgramMetadata(id)).title),
    );
    expect(new Set(titles).size).toBe(titles.length);
    expect(await programLd(page)).toMatchObject({
      '@id': `${SITE_URL}/programs/danon_culinary#program`,
      url: `${SITE_URL}/programs/danon_culinary`,
    });
    expect(JSON.stringify(await programLd(page))).not.toContain('/programs/danon_cs');
    expect(programBreadcrumbLd(page).itemListElement.at(-1)?.item).toBe(
      `${SITE_URL}/programs/danon_culinary`,
    );
    expect(
      renderToStaticMarkup(
        await ProgramPage({ params: Promise.resolve({ programId: 'danon_cs' }) }),
      ),
    ).toContain(page.program.name);
  }, 10_000);

  it('absorbs the definite article in institution descriptions', async () => {
    expect((await buildProgramMetadata('huji_cs')).description).toContain(
      'באוניברסיטה העברית בירושלים',
    );
  });

  it('keeps calculator claims out of unsupported institution and programme metadata', async () => {
    for (const metadata of [
      await buildInstitutionMetadata('danon'),
      await buildProgramMetadata('danon_culinary'),
      await buildProgramMetadata('physics'),
    ]) {
      expect(metadata.title).not.toContain('סיכויי קבלה');
      expect(metadata.description).not.toContain('סיכויי קבלה');
      expect(metadata.description).toMatch(/תנאי קבלה|שלבי הקבלה/);
    }

    const supported = await buildProgramMetadata('haifa_cs');
    expect(supported.title).toContain('סיכויי קבלה');
    expect(supported.description).toContain('בדיקת סיכויי קבלה');
  });

  it('uses the general title even when the only subject signal is one institution', async () => {
    const program = {
      ...programs.find((program) => program.id === 'biology')!,
      name: 'תחום עם מוסד אחד',
      institutionId: 'tau' as const,
      thresholds: { haifa: 500 } as (typeof programs)[0]['thresholds'],
      institutionDetails: [],
      linkedInstitutionIds: ['tau'],
    };
    vi.mocked(listCataloguePrograms).mockResolvedValue({
      data: [program],
      meta: { catalogueSource: 'database' },
    });
    const page = (await getPublicProgramPageData(program.id))!;
    expect(page.institutions.map((institution) => institution.id)).toEqual(['haifa']);
    expect((await buildProgramMetadata(program.id)).title).toBe(
      'לימודי תחום עם מוסד אחד: תנאי קבלה וסיכויי קבלה',
    );
    expect(programBreadcrumbLd(page).itemListElement).toHaveLength(3);
  });

  it.each([
    ['nursing', ['tau', 'bgu', 'haifa', 'ariel', 'mta', 'ono']],
    ['biology', ['tau', 'huji', 'bgu', 'haifa', 'biu', 'telhai']],
  ])(
    'uses every provider for %s in metadata, JSON-LD and rendered links',
    async (id, expectedIds) => {
      const seeded = programs.find((program) => program.id === id)!;
      vi.mocked(listCataloguePrograms).mockResolvedValue({
        data: [
          {
            ...seeded,
            institutionId: 'tau',
            linkedInstitutionIds: ['tau'],
            ...(id === 'nursing'
              ? { thresholds: { tau: 610, haifa: 580 } as typeof seeded.thresholds }
              : {}),
          },
          ...programs.filter((program) => program.id !== id),
        ],
        meta: { catalogueSource: 'database' },
      });
      const page = (await getPublicProgramPageData(id))!;
      expect(page.isGeneral).toBe(true);
      expect(page.institutions.map((institution) => institution.id)).toEqual(expectedIds);
      const metadata = await buildProgramMetadata(id);
      expect(metadata.title).toBe(`לימודי ${page.program.name}: תנאי קבלה וסיכויי קבלה`);
      expect(metadata.description).toContain(`ב-${expectedIds.length} מוסדות לימוד`);
      expect((await programLd(page)).provider.map((provider) => provider.url)).toEqual(
        expectedIds.map((institutionId) => `${SITE_URL}/institutions/${institutionId}`),
      );
      const markup = renderToStaticMarkup(
        await ProgramPage({ params: Promise.resolve({ programId: id }) }),
      );
      for (const institution of page.institutions) {
        if (id === 'nursing' && institution.id === 'telhai') {
          expect(markup).not.toContain('/programs/telhai_nursing');
          expect(markup).not.toContain('/institutions/telhai');
          continue;
        }
        const specific = programs.find(
          (program) =>
            program.isListed !== false &&
            program.name === seeded.name &&
            program.institutionId === institution.id,
        );
        const path = specific ? `/programs/${specific.id}` : `/institutions/${institution.id}`;
        expect(page.institutionProgramPaths[institution.id]).toBe(path);
        expect(markup).toContain(`href="${path}"`);
        expect(markup).toContain(`href="/enquiry?program=${id}&amp;institution=${institution.id}"`);
      }
      expect(markup).toContain('תנאי קבלה');
      if (id === 'nursing') {
        expect(page.institutionProgramPaths.bgu).toBe('/programs/bgu_nursing');
        expect(page.institutionProgramPaths.tau).toBe('/institutions/tau');
        expect(markup).not.toContain('href="/programs/nursing"');
      }
    },
  );

  it('lists own programs first and makes every ordered program accessible with matching JSON-LD and no disclaimer', async () => {
    for (const institution of institutions) {
      const page = (await getPublicInstitutionPageData(institution.id))!;
      const own = page.programs.filter((program) => program.institutionId === institution.id);
      const general = page.programs.filter((program) => program.institutionId !== institution.id);
      expect(page.programs).toEqual([...own, ...general]);
      expect(new Set(general.map((program) => program.name)).size).toBe(general.length);
      expect(
        general.some((program) => own.some((specific) => specific.name === program.name)),
      ).toBe(false);
      const metadata = await buildInstitutionMetadata(institution.id);
      expect(metadata.description).not.toContain('התנאים המחייבים באתר המוסד');
      const markup = renderToStaticMarkup(
        await InstitutionPage({ params: Promise.resolve({ institutionId: institution.id }) }),
      );
      const extraPrepHubLink = ['ruppin', 'biu', 'sce'].includes(institution.id) ? 1 : 0;
      const expectedArchLink = ['haifa', 'sce', 'bezalel'].includes(institution.id) ? 1 : 0;
      expect(markup.match(/href="\/programs\//g) ?? []).toHaveLength(
        page.programs.length +
          (page.categoryPages?.length ?? 0) +
          extraPrepHubLink +
          expectedArchLink,
      );
      const ld = institutionLd(page).hasOfferCatalog;
      const doc = new DOMParser().parseFromString(markup, 'text/html');
      const links = Array.from(doc.querySelectorAll('li[data-program] > a'));
      expect(ld.numberOfItems).toBe(links.length);
      expect(ld.itemListElement.map(({ item }) => item)).toEqual(
        links.map((link) => {
          const url = SITE_URL + link.getAttribute('href');
          return {
            '@type': 'EducationalOccupationalProgram',
            '@id': url + '#program',
            name: link.textContent,
            url,
            provider: { '@id': SITE_URL + '/institutions/' + institution.id + '#institution' },
          };
        }),
      );
      if (page.programs.length > 12) {
        expect(markup).toContain(
          page.programs.length === 13
            ? 'הצגת מסלול נוסף'
            : `הצגת עוד ${page.programs.length - 12} מסלולים`,
        );
        const firstSection = markup.split('<details')[0];
        expect(firstSection.match(/href="\/programs\//g)).toHaveLength(12);
        expect(markup.split('</summary>')[1]).toContain(`/programs/${page.programs[12].id}`);
      } else expect(markup).not.toContain('<details');
    }
  }, 10_000);

  it('gives every excluded existing detail page a self-canonical and noindex,follow', async () => {
    const institutionIds = await indexableInstitutionIds();
    const programIds = await indexableProgramIds();
    for (const { id } of institutions.filter((i) => !institutionIds.includes(i.id))) {
      expect(await buildInstitutionMetadata(id)).toMatchObject({
        alternates: { canonical: `/institutions/${encodeURIComponent(id)}` },
        robots: { index: false, follow: true },
      });
    }
    for (const { id } of programs.filter(
      (p) => !programIds.includes(p.id) && canonicalProgramId(p.id) === p.id,
    )) {
      expect(await buildProgramMetadata(id)).toMatchObject({
        alternates: { canonical: `/programs/${encodeURIComponent(id)}` },
        robots: { index: false, follow: true },
      });
    }
    expect(await buildInstitutionMetadata('missing')).toEqual({});
    expect(await buildProgramMetadata('missing')).toEqual({});
  }, 15_000);

  it('publishes both pharmacy schools and their distinct admission routes in initial HTML', async () => {
    const params = Promise.resolve({ programId: 'pharmacy' });
    const title = 'לימודי רוקחות: תנאי קבלה ב-2 האוניברסיטאות';
    const metadata = await generateProgramMetadata({ params });
    expect(metadata.title).toBe(title);
    expect(metadata.robots).toBeUndefined();
    const url = `${SITE_URL}/programs/pharmacy`;
    expect((await sitemap()).filter((entry) => entry.url === url)).toEqual([
      expect.objectContaining({ priority: 0.7, changeFrequency: 'weekly' }),
    ]);
    expect(readFileSync('public/llms.txt', 'utf8')).toContain(`[רוקחות](${url})`);

    const html = renderToStaticMarkup(await ProgramPage({ params }));
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const main = doc.querySelector('main')!;
    expect(main.querySelector('h1')?.textContent).toBe(title);
    expect(main.textContent?.match(/פרמציה/g)).toHaveLength(1);
    expect(main.textContent).not.toMatch(/מקור|נבדק לאחרונה|לא אומת|לאתר המוסד/);
    expect(main.querySelector('a[href^="http"]')).toBeNull();
    expect(main.querySelector('a[href="/without-psychometric"]')).toBeTruthy();
    const answer = main.querySelector('h1 + p')!.textContent!;
    expect(answer.trim().split(/\s+/)).toHaveLength(53);
    expect(answer).toMatch(/בשתי אוניברסיטאות.*3\.5.*7 סמסטרים.*6 חודשים.*4 שנים.*6 חודשים/);
    const [huji, bgu] = main.querySelectorAll('article');
    expect(huji.textContent).toMatch(/האוניברסיטה העברית.*22\.500.*11\.30.*10\.95.*725.*690/);
    expect(huji.querySelector('a[href="/sekhem-calculator?program=pharmacy"]')).toBeTruthy();
    expect(bgu.querySelectorAll('li')).toHaveLength(7);
    expect(bgu.textContent).toMatch(
      /בן-גוריון.*מבחן אישיותי ממוחשב.*660.*580.*80.*4 יחידות.*60.*5 יחידות/,
    );
    expect(bgu.textContent).toMatch(/20 נקודות.*30 נקודות.*550.*600.*7\.9\.2026/);
    expect(bgu.querySelector('a[href*="calculator"],a[href*="enquiry"]')).toBeNull();
    const graph = JSON.parse(doc.querySelector('script[type="application/ld+json"]')!.textContent!)[
      '@graph'
    ];
    expect(graph[0].provider).toHaveLength(2);
    expect(graph[1].itemListElement.at(-1).name).toBe('רוקחות');
  });

  it('leads with real relation facts and keeps descriptions unique across indexable detail pages', async () => {
    expect((await buildInstitutionMetadata('tau')).description).toMatch(
      /^תנאי הקבלה למסלולי הלימוד של אוניברסיטת תל אביב/,
    );
    expect((await buildProgramMetadata('tau_cs')).description).toMatch(
      /^מדעי המחשב באוניברסיטת תל אביב:/,
    );
    expect((await buildProgramMetadata('cs')).description).toContain(
      `ב-${(await getPublicProgramPageData('cs'))!.institutions.length} מוסדות לימוד`,
    );
    const descriptions = [
      ...(await Promise.all(
        (await indexableInstitutionIds()).map(
          async (id) => (await buildInstitutionMetadata(id)).description,
        ),
      )),
      ...(await Promise.all(
        (await indexableProgramIds()).map(
          async (id) => (await buildProgramMetadata(id)).description,
        ),
      )),
    ];
    expect(new Set(descriptions).size).toBe(descriptions.length);
  }, 15_000);

  it('has unique titles across all indexable public pages and disambiguates known collisions', async () => {
    const programIds = await indexableProgramIds();
    const programMetadata = await Promise.all(programIds.map(buildProgramMetadata));
    const titles = [
      'MyWay | הדרך שלך ללימודים',
      'מי אנחנו | MyWay',
      'מוסדות לימוד | MyWay',
      ...(await Promise.all(
        (await indexableInstitutionIds()).map(
          async (id) => `${(await buildInstitutionMetadata(id)).title} | MyWay`,
        ),
      )),
      ...programMetadata.map((metadata) => `${metadata.title} | MyWay`),
    ];
    expect(new Set(titles).size).toBe(titles.length);
    for (const [index, id] of programIds.entries()) {
      const program = programs.find((program) => program.id === id)!;
      const title = String(programMetadata[index].title);
      expect(title.endsWith(`(${program.category})`)).toBe(false);
      expect(title.endsWith(`(${id})`)).toBe(false);
    }
    expect((await buildProgramMetadata('biology')).title).toBe(
      'לימודי ביולוגיה: תנאי קבלה וסיכויי קבלה',
    );
    expect((await buildProgramMetadata('tau_biology')).title).toBe(
      'ביולוגיה – אוניברסיטת תל אביב: תנאי קבלה וסיכויי קבלה',
    );
    expect((await buildProgramMetadata('nativ_acting')).title).toBe(
      'משחק – בית הספר למשחק ניסן נתיב: תנאי קבלה',
    );
    expect((await buildProgramMetadata('nativ_graphic_design')).title).toBe(
      'משחק – בית הספר למשחק ניסן נתיב: תנאי קבלה',
    );
  }, 15_000);
});

describe('structured data', () => {
  it('connects Organization and WebSite without unsupported search or FAQ markup', async () => {
    expect(organizationLd()).toMatchObject({
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'MyWay',
      alternateName: SITE_ALT_NAMES,
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/brand/myway-wordmark-1200.png`,
      description:
        'MyWay הוא מוצר עצמאי לבחירת לימודים בישראל. הוא אינו מערכת של אוניברסיטה או מכללה ואינו מסונף לאוניברסיטת תל אביב או למוסד לימודים אחר.',
      areaServed: 'IL',
      knowsLanguage: 'he',
    });
    expect(organizationLd()).not.toHaveProperty('sameAs');
    expect(websiteLd()).toMatchObject({
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      publisher: { '@id': `${SITE_URL}/#organization` },
      inLanguage: 'he',
    });
    expect(websiteLd()).not.toHaveProperty('potentialAction');
  });

  it('describes the existing free web application without reviews or invented features', async () => {
    expect(webApplicationLd()).toMatchObject({
      '@type': 'WebApplication',
      '@id': `${SITE_URL}/#webapp`,
      url: `${SITE_URL}/`,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web',
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'ILS' },
      publisher: { '@id': `${SITE_URL}/#organization` },
      isPartOf: { '@id': `${SITE_URL}/#website` },
      featureList: [
        'שאלון התאמה ללימודים',
        'קטלוג מוסדות ומסלולי לימוד',
        'בדיקת סיכויי קבלה אישית',
      ],
    });
  });

  it('describes the calculator application with its own canonical node and site relationships', () => {
    expect(absoluteUrl('/sekhem-calculator#webapp')).toBe(
      'https://findmyway.co.il/sekhem-calculator#webapp',
    );
    const application = sekhemCalculatorLd();
    expect(application).toEqual({
      '@type': 'WebApplication',
      '@id': 'https://findmyway.co.il/sekhem-calculator#webapp',
      name: 'מחשבון סכם וממוצע בגרות לפי מוסד',
      url: 'https://findmyway.co.il/sekhem-calculator',
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web',
      inLanguage: 'he',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'ILS' },
      // Approved copy update, Amit via Jorje 2026-10-29 (sales-copy rows Extra)
      featureList: [
        'חישוב ממוצע בגרות במוסדות הנתמכים',
        'חישוב סכם לפי תוכנית',
        'השוואה לסף הקבלה',
        'קישור לתנאי הקבלה של התוכנית',
      ],
      publisher: { '@id': organizationLd()['@id'] },
      isPartOf: { '@id': websiteLd()['@id'] },
    });
    expect(JSON.stringify(application)).not.toContain('FAQPage');
  });

  it('preserves the complete homepage WebApplication node alongside the calculator node', () => {
    expect(webApplicationLd()).toEqual({
      '@type': 'WebApplication',
      '@id': 'https://findmyway.co.il/#webapp',
      name: 'MyWay',
      url: 'https://findmyway.co.il/',
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web',
      inLanguage: 'he',
      publisher: { '@id': 'https://findmyway.co.il/#organization' },
      isPartOf: { '@id': 'https://findmyway.co.il/#website' },
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'ILS' },
      featureList: [
        'שאלון התאמה ללימודים',
        'קטלוג מוסדות ומסלולי לימוד',
        'בדיקת סיכויי קבלה אישית',
      ],
    });
  });

  it('lists precisely the directory cards in order, including their existing public IDs', async () => {
    const items = getInstitutionDirectoryItems();
    const graph = institutionDirectoryLd(items);
    expect(graph[0]).toMatchObject({
      '@type': 'CollectionPage',
      '@id': `${SITE_URL}/institutions#collection`,
      url: `${SITE_URL}/institutions`,
      isPartOf: { '@id': `${SITE_URL}/#website` },
      mainEntity: { '@id': `${SITE_URL}/institutions#institutions` },
      breadcrumb: { '@id': `${SITE_URL}/institutions#breadcrumb` },
    });
    expect(graph[1]).toMatchObject({
      '@type': 'ItemList',
      '@id': `${SITE_URL}/institutions#institutions`,
      numberOfItems: items.length,
      itemListElement: items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        url: `${SITE_URL}/institutions/${encodeURIComponent(item.id)}`,
      })),
    });
    expect(graph[2]['@type']).toBe('BreadcrumbList');
    for (const item of items) expect(await getPublicInstitutionPageData(item.id)).not.toBeNull();
  });

  it('renders graph envelopes with consistent apex node IDs and no unsupported content schemas', async () => {
    const page = (await getPublicProgramPageData('tau_cs'))!;
    const data = [
      organizationLd(),
      websiteLd(),
      webApplicationLd(),
      ...institutionDirectoryLd(getInstitutionDirectoryItems()),
      institutionLd((await getPublicInstitutionPageData('tau'))!),
      institutionBreadcrumbLd((await getPublicInstitutionPageData('tau'))!),
      await programLd(page),
      programBreadcrumbLd(page),
    ];
    const markup = renderToStaticMarkup(JsonLd({ data }));
    const graph = JSON.parse(
      markup.slice(markup.indexOf('>') + 1, markup.lastIndexOf('</script>')),
    );
    expect(graph['@context']).toBe('https://schema.org');
    expect(graph['@graph']).toEqual(data);
    const ids = data.map((node) => node['@id']);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(new URL(id).origin).toBe(SITE_URL);
    expect(institutionLd((await getPublicInstitutionPageData('tau'))!)['@id']).toBe(
      `${SITE_URL}/institutions/tau#institution`,
    );
    expect((await programLd((await getPublicProgramPageData('tau_cs'))!)).provider[0]['@id']).toBe(
      `${SITE_URL}/institutions/tau#institution`,
    );
    expect(JSON.stringify(graph)).not.toMatch(
      /FAQPage|HowTo|Dataset|AggregateRating|"@type":"Review"/,
    );
  });

  const formerlyFaqProgramIds = [
    'bgu_psychology',
    'huji_law',
    'biu_psychology',
    'ariel_psychology',
    'haifa_nursing',
    'ono_nursing',
    'tau_law',
    'biu_law',
    'ruppin_cs',
    'tau_business',
    'bgu_business',
    'haifa_infosystems',
    'ariel_economics',
    'huji_business',
    'bgu_accounting',
    'tau_accounting',
    'huji_accounting',
    'haifa_accounting',
    'biu_criminology',
    'ariel_criminology',
    'ariel_communication',
    'haifa_communication',
    'haifa_politicalscience',
    'haifa_sociology',
    'ariel_health_systems',
    'biu_computational_bio',
    'biu_biotech',
    'biu_lifesciences',
    'hit_cs',
    'wingate_cs',
    'ono_law',
    'colmgmt_cs',
    'haifa_psychology',
  ];

  async function renderProgramSchema(id: string) {
    // These live catalogue IDs are absent from the static catalogue used by the mock.
    if (id === 'hit_cs' || id === 'wingate_cs') {
      const institutionId = id === 'hit_cs' ? 'hit' : 'wingate';
      const institution = institutions.find((item) => item.id === institutionId)!;
      const templateId = id === 'hit_cs' ? 'cs' : 'wingate_physical_ed';
      const program = applyCatalogueContentRepair({
        ...programs.find((item) => item.id === templateId)!,
        id,
        institutionId,
        institution: institution.name,
        institutionDetails: [],
      });
      vi.mocked(listCataloguePrograms).mockResolvedValue({
        data: [...programs, { ...program, linkedInstitutionIds: [institutionId] }],
        meta: { catalogueSource: 'database' },
      });
    }
    const data = (await getPublicProgramPageData(id))!;
    const sources = await getPublicProgramRequirementSources(data);
    const document = new DOMParser().parseFromString(
      renderToStaticMarkup(await ProgramPage({ params: Promise.resolve({ programId: id }) })),
      'text/html',
    );
    const graph = JSON.parse(
      document.querySelector('script[type="application/ld+json"]')!.textContent!,
    );
    return { data, sources, document, graph };
  }

  const noFaqProgramIds = [...formerlyFaqProgramIds, 'tau_cs', 'bgu_cs', 'afeka_ee'];

  it('emits FAQPage on zero formerly-FAQ and control programme pages', async () => {
    const allowedIds: string[] = [];
    for (const id of noFaqProgramIds) {
      const { graph } = await renderProgramSchema(id);
      if (graph['@graph'].some((node: { '@type': string }) => node['@type'] === 'FAQPage')) {
        allowedIds.push(id);
      }
    }
    expect(allowedIds).toHaveLength(0);
    expect(allowedIds.sort()).toEqual([]);
  });

  it.each(noFaqProgramIds)(
    'renders only program and breadcrumb schema without FAQ UI for %s and preserves on-page facts',
    async (id) => {
      // Number tiles expire 30 days after the 2026-10-22 check. Freeze that window
      // so this assertion covers the tile text, not the calendar date of the run.
      vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-11-01T12:00:00Z') });
      try {
        const { data, sources, document, graph } = await renderProgramSchema(id);
        expect(graph['@graph'].map((node: { '@type': string }) => node['@type'])).toEqual([
          'EducationalOccupationalProgram',
          'BreadcrumbList',
        ]);
        expect(JSON.stringify(graph)).not.toContain('FAQPage');
        expect(document.querySelector('[data-testid=program-faq]')).toBeNull();
        expect(
          Array.from(document.querySelectorAll('main h2, main h3')).map(
            (heading) => heading.textContent,
          ),
        ).not.toContain('שאלות נפוצות');
        expect(document.querySelector('main')!.textContent).not.toMatch(/עודכן לאחרונה:/);
        expect(document.querySelector('main')!.textContent).not.toMatch(/נבדק בתאריך/);
        if (!formerlyFaqProgramIds.includes(id)) return;
        const visibleText =
          id === 'colmgmt_cs'
            ? document.querySelector('main')!.textContent!
            : Array.from(document.querySelectorAll('main li, main p'))
                .map((element) => element.textContent)
                .join(' ');
        const source = sources[data.institutions[0].id];
        for (const requirement of source.requirements) {
          // BGU splits its first two requirements into three near-verbatim route bullets.
          // Colman presents the equivalent conditions in tiles and expanded details below.
          if (
            id !== 'colmgmt_cs' &&
            (id !== 'bgu_psychology' || source.requirements.indexOf(requirement) >= 2)
          ) {
            expect(visibleText).toContain(requirement);
          }
        }
        if (id === 'colmgmt_cs') {
          // Number tiles last 30 days from 2026-10-22. After that the page keeps the source sentences.
          const facts = [
            ['ממוצע בגרות משוקלל 85+', '85בגרות'],
            ['מתמטיקה 5 יח"ל 70+ או 4 יח"ל 80+', 'מתמטיקה 5 יח"ל 70 / 4 יח"ל 80'],
            ['ומעבר מבדק פנימי', '+ מבדק פנימי'],
            ['עמידה בציון המשוקלל של המכללה', 'המכללה מחליטה'],
            ['פטור מהמבדק בפסיכומטרי 600+ וכמותי 120+', 'פטור: פסיכומטרי 600 וכמותי 120'],
            ['לא מפרסמת את הציון המשוקלל הנדרש', 'ולא מפרסמת את הציון הנדרש'],
            ['מכינת שחקים', 'חסר רק ממוצע הבגרות: אחרי סיום מכינת שחקים בהצלחה.'],
            [
              'מכינת ריענון במתמטיקה',
              'חסר רק ציון המתמטיקה: אחרי מבדק פנימי וסיום מכינת ריענון במתמטיקה בהצלחה.',
            ],
            ['או שתיהן, לפי מה שחסר', 'חסרים שניהם: אחרי מבדק פנימי וסיום שתי המכינות בהצלחה.'],
          ] as const;
          const numberSummary = visibleText.includes('מספיק אחד מאלה:');
          for (const [sourceFact, tileFact] of facts) {
            expect(visibleText).toContain(numberSummary ? tileFact : sourceFact);
          }
        }
        if (id === 'ono_law' || id === 'colmgmt_cs') {
          expect(source.checked?.date).toBe('23.10.2026');
        }
        if (id === 'haifa_psychology') {
          expect(source.checked).toMatchObject({
            date: '24.10.2026',
            sourceUrl:
              'https://admissions.haifa.ac.il/social-sciences/program/3268/?utm_source=myway&utm_medium=referral',
          });
        }
        expect(visibleText).not.toContain('מקור');
        for (const number of source.requirements.join(' ').match(/\d+(?:\.\d+)?/g) ?? []) {
          expect(visibleText).toContain(number);
        }
      } finally {
        vi.useRealTimers();
      }
    },
  );

  it.each(['afeka_ee', 'afeka_cs', 'afeka_softwareeng', 'bezalel_graphic_design'])(
    'renders the source line once and omits the checked date on %s',
    async (id) => {
      const data = (await getPublicProgramPageData(id))!;
      const sources = await getPublicProgramRequirementSources(data);
      expect(sources[data.institutions[0].id].checked).toBeDefined();
      const document = new DOMParser().parseFromString(
        renderToStaticMarkup(await ProgramPage({ params: Promise.resolve({ programId: id }) })),
        'text/html',
      );
      const text = document.querySelector('main')!.textContent!;
      expect(text).not.toMatch(/עודכן לאחרונה:/);
      expect(text).not.toContain('מקור');
    },
  );

  it.each([
    'tau_cs',
    'technion_cs',
    'ariel_cs',
    'afeka_ee',
    'afeka_softwareeng',
    'hit_visual_comm',
    'huji_engineering',
    'bezalel_graphic_design',
    'afeka_cs',
    'haifa_nursing',
    ...programs.filter((program) => program.id.startsWith('reichman_')).map(({ id }) => id),
  ])('omits FAQPage from the rendered non-allowlisted page %s', async (id) => {
    const document = new DOMParser().parseFromString(
      renderToStaticMarkup(await ProgramPage({ params: Promise.resolve({ programId: id }) })),
      'text/html',
    );
    expect(document.querySelector('[data-testid=program-faq]')).toBeNull();
    const graph = JSON.parse(
      document.querySelector('script[type="application/ld+json"]')!.textContent!,
    );
    expect(graph['@graph'].map((node: { '@type': string }) => node['@type'])).toEqual([
      'EducationalOccupationalProgram',
      'BreadcrumbList',
    ]);
  });

  it('classifies institutions and emits only official HTTPS identities with no inferred address', async () => {
    expect(institutionLd((await getPublicInstitutionPageData('tau'))!)).toMatchObject({
      '@type': 'CollegeOrUniversity',
      url: `${SITE_URL}/institutions/tau`,
    });
    const nonAcademic = (await getPublicInstitutionPageData('danon'))!;
    expect(institutionLd(nonAcademic)['@type']).toBe('EducationalOrganization');
    expect(institutionLd(nonAcademic)).not.toHaveProperty('address');
    for (const url of [
      'http://example.org',
      'https://yoram.walla.co.il/test',
      'https://user:pass@example.org',
      'https://[invalid',
    ]) {
      expect(
        institutionLd({
          ...nonAcademic,
          institution: { ...nonAcademic.institution, programUrl: url, domain: undefined },
        }),
      ).not.toHaveProperty('sameAs');
    }
    expect(
      institutionLd({
        ...nonAcademic,
        institution: { ...nonAcademic.institution, programUrl: undefined, domain: 'example.org' },
      }).sameAs,
    ).toBe('https://example.org/');
  });

  it('represents full programs and providers without inventing credentials or durations', async () => {
    const data = (await getPublicProgramPageData('tau_cs'))!;
    const ld = await programLd(data);
    expect(ld).toMatchObject({
      '@type': 'EducationalOccupationalProgram',
      name: data.program.name,
      url: `${SITE_URL}/programs/tau_cs`,
      inLanguage: 'he',
      provider: [
        {
          '@type': 'CollegeOrUniversity',
          name: data.institutions[0].name,
          url: `${SITE_URL}/institutions/tau`,
        },
      ],
    });
    expect(ld).not.toHaveProperty('educationalCredentialAwarded');
    const detail = data.program.institutionDetails![0];
    expect(
      (
        await programLd({
          ...data,
          program: { ...data.program, institutionDetails: [{ ...detail, durationYears: 3.5 }] },
        })
      ).timeToComplete,
    ).toBe('P42M');
    expect(
      await programLd({ ...data, program: { ...data.program, institutionDetails: [] } }),
    ).not.toHaveProperty('timeToComplete');
    expect(await programLd((await getPublicProgramPageData('cs'))!)).not.toHaveProperty(
      'timeToComplete',
    );
    const opaque = programs.find((p) => p.id.startsWith('mon_'))!;
    expect(await programLd((await getPublicProgramPageData(opaque.id))!)).not.toHaveProperty(
      'timeToComplete',
    );
  });

  it('builds ordered absolute breadcrumbs through existing pages', async () => {
    const institution = institutionBreadcrumbLd((await getPublicInstitutionPageData('tau'))!);
    expect(institution.itemListElement.map((item) => item.position)).toEqual([1, 2, 3]);
    expect(institution.itemListElement.map((item) => item.item)).toEqual([
      `${SITE_URL}/`,
      `${SITE_URL}/institutions`,
      `${SITE_URL}/institutions/tau`,
    ]);
    const program = programBreadcrumbLd((await getPublicProgramPageData('tau_cs'))!);
    expect(program.itemListElement.map((item) => item.item)).toEqual([
      `${SITE_URL}/`,
      `${SITE_URL}/institutions`,
      `${SITE_URL}/institutions/tau`,
      `${SITE_URL}/programs/tau_cs`,
    ]);
    expect(
      programBreadcrumbLd((await getPublicProgramPageData('cs'))!).itemListElement,
    ).toHaveLength(3);
    expect(breadcrumbLd([])['@type']).toBe('BreadcrumbList');
  });

  it('escapes every less-than character so data cannot close the JSON-LD script', async () => {
    const data = {
      '@type': 'Organization',
      name: '</script><script>alert(1)</script>',
      description: 'a < b',
    };
    const markup = renderToStaticMarkup(JsonLd({ data }));
    expect(markup).toMatch(/^<script type="application\/ld\+json">/);
    expect(markup.match(/<script/g)).toHaveLength(1);
    const json = markup.slice(markup.indexOf('>') + 1, markup.lastIndexOf('</script>'));
    expect(json).not.toContain('<');
    expect(json).toContain('\\u003c');
    expect(JSON.parse(json)).toEqual({ '@context': 'https://schema.org', '@graph': [data] });
  });
});

describe('llms.txt calculator link', () => {
  it('lists the Sekhem calculator once in the most-asked answer pages', () => {
    const llms = readFileSync('public/llms.txt', 'utf8');
    const section = llms.split('## Most asked — answer pages\n')[1]?.split(/^## /m)[0];
    expect(section).toContain(
      '- [מחשבון סכם](https://findmyway.co.il/sekhem-calculator): חישוב סכם וממוצע בגרות לפי מוסד ותוכנית.',
    );
    expect(llms.split('https://findmyway.co.il/sekhem-calculator')).toHaveLength(2);
  });

  it('lists only canonical sitemap routes in llms.txt and includes the nursing answer page', async () => {
    const llms = readFileSync('public/llms.txt', 'utf8');
    const mostAsked = llms.split('## Most asked — answer pages\n')[1]?.split(/^## /m)[0];
    expect(mostAsked).toContain('https://findmyway.co.il/programs/nursing)');
    expect(mostAsked).toContain('https://findmyway.co.il/programs/education)');
    expect(llms).not.toContain('המקור והתאריך');
    const urls = [...llms.matchAll(/\((https:\/\/findmyway\.co\.il[^)\s]*)\)/g)].map(
      ([, url]) => new URL(url),
    );
    expect(urls.length).toBeGreaterThan(18);
    const sitemapUrls = new Set((await sitemap()).map(({ url }) => url));
    for (const url of urls) {
      expect(sitemapUrls.has(`${url.origin}${url.pathname}`), url.href).toBe(true);
      if (url.pathname.startsWith('/programs/')) {
        const id = url.pathname.slice('/programs/'.length);
        expect(canonicalProgramId(id)).toBe(id);
        expect(PROGRAM_RETIREMENT_REDIRECTS[id]).toBeUndefined();
        expect(['telhai_nursing', 'ono_socialwork', 'tlvyaffo_socialwork']).not.toContain(id);
      }
    }
  });

  it('ends the business-model section without a last-updated stamp', () => {
    const llms = readFileSync('public/llms.txt', 'utf8');
    const business =
      'Business model: MyWay is free for students; revenue comes from referring qualified leads to academic institutions.';
    expect(llms).not.toMatch(/Last updated:/i);
    expect(
      llms
        .split('\n')
        .filter((line) => line.trim())
        .at(-1),
    ).toBe(business);
    const businessSection = llms.split('## Business model\n')[1]?.split(/^## /m)[0];
    expect(businessSection).toContain(business);
    expect(llms.trimEnd().endsWith(business)).toBe(true);
  });
});

const ALLOWED_EXTERNAL_LABELS = new Set([
  'לאתר המוסד',
  'למחשבון המכללה',
  'לא זוכרים? למעבר לציונים',
  'https://www.gov.il/he/departments/the_privacy_protection_authority',
]);

function isOwnHost(hostname: string) {
  const host = hostname.replace(/^www\./, '');
  return host === 'findmyway.co.il' || host.endsWith('.findmyway.co.il');
}

function contentHtml(markup: string) {
  return markup
    .replace(/<header\b[^>]*>[\s\S]*?<\/header>/gi, '')
    .replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi, '');
}

describe('visible source labels', () => {
  const staticPages: Record<string, () => Promise<unknown>> = {
    '/': () => import('@/app/page'),
    '/about': () => import('@/app/about/page'),
    '/sekhem-calculator': () => import('@/app/sekhem-calculator/page'),
    '/calculator': () => import('@/app/calculator/page'),
    '/threshold-alerts': () => import('@/app/threshold-alerts/page'),
    '/psychometric-dates': () => import('@/app/psychometric-dates/page'),
    '/psychometric-two-domain': () => import('@/app/psychometric-two-domain/page'),
    '/amirnet': () => import('@/app/amirnet/page'),
    '/psychometric-accommodations': () => import('@/app/psychometric-accommodations/page'),
    '/atuda': () => import('@/app/atuda/page'),
    '/open-days': () => import('@/app/open-days/page'),
    '/transfer': () => import('@/app/transfer/page'),
    '/without-psychometric': () => import('@/app/without-psychometric/page'),
    '/bagrut-improvement': () => import('@/app/bagrut-improvement/page'),
    '/institutions': () => import('@/app/institutions/page'),
    '/programs': () => import('@/app/programs/page'),
  };

  it('renders no source labels or page citations on any sitemap page', async () => {
    const hits: string[] = [];
    for (const { url } of await sitemap()) {
      const path = new URL(url).pathname;
      try {
        let html = '';
        let markup = '';
        if (path.startsWith('/programs/')) {
          const programId = decodeURIComponent(path.slice('/programs/'.length));
          const params = Promise.resolve({ programId });
          html = renderToStaticMarkup(await ProgramPage({ params }));
          markup = `${JSON.stringify(await generateProgramMetadata({ params }))}\n${html}`;
        } else if (path.startsWith('/institutions/')) {
          const institutionId = decodeURIComponent(
            path.slice('/institutions/'.length),
          ) as InstitutionId;
          const params = Promise.resolve({ institutionId });
          html = renderToStaticMarkup(await InstitutionPage({ params }));
          markup = `${JSON.stringify(await generateInstitutionMetadata({ params }))}\n${html}`;
        } else {
          const load = staticPages[path];
          if (!load) throw new Error('missing renderer');
          const mod = (await load()) as {
            default: (props?: {
              searchParams: Promise<Record<string, never>>;
            }) => ReactNode | Promise<ReactNode>;
            metadata?: unknown;
          };
          const props =
            path === '/open-days' || path === '/sekhem-calculator' || path === '/threshold-alerts'
              ? { searchParams: Promise.resolve({}) }
              : undefined;
          const element = await mod.default(props);
          html = renderToStaticMarkup(
            path === '/' ? createElement(AuthProvider, null, element) : element,
          );
          markup = `${JSON.stringify(mod.metadata ?? '')}\n${html}`;
        }
        recordVisibleSources(hits, path, html, markup);
      } catch (error) {
        hits.push(`${path} ${error instanceof Error ? error.message : String(error)}`);
      }
    }
    try {
      const html = renderToStaticMarkup(createElement(PrivacyPage));
      recordVisibleSources(hits, '/privacy', html, html);
    } catch (error) {
      hits.push(`/privacy ${error instanceof Error ? error.message : String(error)}`);
    }
    try {
      const html = renderToStaticMarkup(
        createElement(AcademicProfileForm, {
          onComplete: async () => true,
          onClearLocalProfileData: async () => {},
          onSkip: () => {},
        }),
      );
      recordVisibleSources(hits, '/app/calculator#missing', html, html);
    } catch (error) {
      hits.push(
        `/app/calculator#missing ${error instanceof Error ? error.message : String(error)}`,
      );
    }
    for (const step of journeySteps) {
      const path = `/app/calculator#${step}`;
      try {
        const html = renderToStaticMarkup(
          createElement(AuthProvider, null, createElement(StudyJourney, { initialStep: step })),
        );
        recordVisibleSources(hits, path, html, html);
      } catch (error) {
        hits.push(`${path} ${error instanceof Error ? error.message : String(error)}`);
      }
    }
    expect(hits).toEqual([]);
  }, 180000);
});

function recordVisibleSources(hits: string[], path: string, html: string, markup: string) {
  for (const needle of ['מקור', 'עמ׳ ', 'מידעון', 'קישור רשמי', 'נכון ל', 'האתר הרשמי מציין']) {
    const index = markup.indexOf(needle);
    if (index >= 0)
      hits.push(`${path} ${needle} :: ${markup.slice(Math.max(0, index - 90), index + 90)}`);
  }
  const content = contentHtml(html);
  for (const match of content.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
    const href = match[1];
    const text = match[2]
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (ALLOWED_EXTERNAL_LABELS.has(text)) continue;
    // Approved graduate/certificate actions on Schechter, not source citations.
    if (
      path === '/institutions/schechter' &&
      ((href === 'https://schechter.ac.il/tracks/' && text === 'מסלולי תואר שני (M.A.)') ||
        (href === 'https://schechter.ac.il/diplomas/' && text === 'לימודי תעודה'))
    )
      continue;
    let url: URL;
    try {
      url = new URL(href, 'https://findmyway.co.il');
    } catch {
      continue;
    }
    if (!/^https?:$/.test(url.protocol) || isOwnHost(url.hostname)) continue;
    hits.push(`${path} ${text || href} -> ${href}`);
  }
}
