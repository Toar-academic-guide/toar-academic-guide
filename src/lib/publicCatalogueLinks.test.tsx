import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { prerender } from 'react-dom/static';
import { describe, expect, it, vi } from 'vitest';
import { getStaticCatalogueInstitutions, getStaticCataloguePrograms } from '@/lib/catalogueStatic';
import { collegeProgrammes } from '@/data/degrees/collegeProgrammes';
import Home from '@/app/page';
import SubjectIndexPage, { metadata as subjectIndexMetadata } from '@/app/programs/page';
import ProgramPage, { generateMetadata } from '@/app/programs/[programId]/page';
import { institutionProgramName } from '@/lib/institutionProgramName';
import { canonicalProgramId } from '@/lib/seo/programAliases';
import { RelatedPrograms } from '@/components/seo/CatalogueLinks';
import SiteFooter from '@/components/SiteFooter';
import {
  getPublicBrowseLinks,
  getPublicRelatedPrograms,
  getPublicSubjectHub,
} from './publicCatalogueLinks';
import { getPublicInstitutionPageData, getPublicProgramPageData } from './publicCataloguePages';

vi.mock('server-only', () => ({}));
vi.mock('@/components/WayPageShell', () => ({
  default: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock('@/components/StudyJourney', () => ({
  default: ({ browse }: { browse: React.ReactNode }) => (
    <>
      <a href="/app/calculator">בדקו לאן אתם מתקבלים</a>
      {browse}
    </>
  ),
}));
const queries = vi.hoisted(() => ({
  listCataloguePrograms: vi.fn(),
  listCatalogueInstitutions: vi.fn(),
}));
vi.mock('@/server/catalogue/queries', () => queries);
queries.listCataloguePrograms.mockImplementation(async () => ({
  data: getStaticCataloguePrograms(),
  meta: {},
}));
queries.listCatalogueInstitutions.mockImplementation(async () => ({
  data: getStaticCatalogueInstitutions(),
  meta: {},
}));

// Waits for Suspense boundaries, like the server HTML response.
async function ssr(element: ReactNode): Promise<string> {
  const { prelude } = await prerender(element);
  return new Response(prelude).text();
}

function paths(markup: string): string[] {
  return [...markup.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map((match) => match[1]);
}

describe('server-rendered crawl paths', () => {
  it('includes the prep answer and seven-row comparison in initial HTML', async () => {
    const html = await ssr(await ProgramPage({ params: Promise.resolve({ programId: 'prep' }) }));
    expect(html).toContain('מכינה קדם־אקדמית יכולה לפתוח דרך לתואר');
    expect(html).toContain('<table');
    expect(html.match(/<tr/g) ?? []).toHaveLength(8);
    for (const id of [
      'huji_prep',
      'biu_prep',
      'braude_prep',
      'ruppin_prep',
      'sapir_prep',
      'telhai_prep',
      'sce_prep',
    ]) {
      expect(html).toContain(`/programs/${id}`);
    }
    expect(html).not.toContain('sapir.ac.il/ba/law');
  });

  it.each([
    ['achva', 'achva_psychology', 'psychology'],
    ['beit_berl', 'beit_berl_early_childhood', 'early_childhood'],
    ['david_yellin', 'david_yellin_early_childhood', 'early_childhood'],
  ])(
    'connects %s to a specific programme and its subject hub',
    async (institutionId, programId, hubId) => {
      const institution = await getPublicInstitutionPageData(institutionId);
      expect(institution?.programs.map((program) => program.id)).toContain(programId);
      const related = await getPublicRelatedPrograms(programId);
      expect(related.hub?.id).toBe(hubId);
      expect(related.hub?.programs.map((program) => program.id)).toContain(programId);
    },
  );

  it('lists Achva psychology on the existing psychology subject page', async () => {
    const subject = await getPublicProgramPageData('psychology');
    expect(subject?.institutionProgramPaths.achva).toBe('/programs/achva_psychology');
  });

  it('connects every new college programme to a published subject page', async () => {
    for (const program of collegeProgrammes) {
      const { hub } = await getPublicRelatedPrograms(program.id);
      expect(
        hub?.programs.map((entry) => entry.id),
        program.id,
      ).toContain(program.id);
      const general = hub && (await getPublicProgramPageData(hub.id));
      if (general?.isGeneral) {
        expect(general.institutionProgramPaths[program.institutionId!], program.id).toBe(
          `/programs/${program.id}`,
        );
      } else {
        expect(
          (await getPublicSubjectHub(hub!.id))?.hub.programs.map((entry) => entry.id),
          program.id,
        ).toContain(program.id);
      }
    }
  });

  it.each([
    ['achva', 'achva_general_academic'],
    ['beit_berl', 'beit_berl_general_academic'],
    ['beit_berl', 'beit_berl_graphic_design'],
    ['david_yellin', 'david_yellin_education'],
  ])(
    'keeps the replaced %s placeholder URL but unlists %s',
    async (institutionId, placeholderId) => {
      expect(
        getStaticCataloguePrograms().find((program) => program.id === placeholderId)?.isListed,
      ).toBe(false);
      expect(
        (await getPublicInstitutionPageData(institutionId))?.programs.map((program) => program.id),
      ).not.toContain(placeholderId);
    },
  );

  // Approved test update, Jorje 2026-10-31: replaces deleted test "keeps subject hubs in collapsed homepage and browse HTML without institution links".
  it('homepage has no browse section or study-field links', async () => {
    const home = await ssr(<Home />);
    expect(home).not.toContain('browse-title');
    expect(home).not.toContain('מה ואיפה ללמוד');
    expect(home).not.toContain('<details');
    expect(paths(home).filter((href) => /^\/programs\/[^/]+$/.test(href))).toHaveLength(0);
    expect(paths(home).filter((href) => /^\/institutions\/[^/]+$/.test(href))).toHaveLength(0);
    expect(home).not.toContain('כל התחומים');
    expect(home).toContain('בדקו לאן אתם מתקבלים');
  });

  it('links SiteFooter to home, email, catalogue, saved programs and legal pages', () => {
    const hrefs = paths(renderToStaticMarkup(<SiteFooter />));
    expect(hrefs).toEqual([
      '/',
      'mailto:info@findmyway.co.il',
      'https://www.instagram.com/findmyway_il/',
      'https://www.tiktok.com/@myway_study',
      '/programs',
      '/institutions',
      '/calculator',
      '/about',
      '/app/saved-programs',
      '/privacy',
      '/terms',
      '/accessibility',
      '/contact',
    ]);
  });

  // Approved test update, Jorje 2026-10-31
  it('renders the homepage CTA and SiteFooter links with no browse section', async () => {
    const home = await ssr(<Home />);
    expect(home).toContain('בדקו לאן אתם מתקבלים');
    expect(home).not.toContain('browse-title');
    expect(paths(renderToStaticMarkup(<SiteFooter />))).toEqual([
      '/',
      'mailto:info@findmyway.co.il',
      'https://www.instagram.com/findmyway_il/',
      'https://www.tiktok.com/@myway_study',
      '/programs',
      '/institutions',
      '/calculator',
      '/about',
      '/app/saved-programs',
      '/privacy',
      '/terms',
      '/accessibility',
      '/contact',
    ]);
  });

  it('renders SiteFooter as a contentinfo landmark with two labelled navs', () => {
    const markup = renderToStaticMarkup(<SiteFooter />);
    expect(markup.startsWith('<footer')).toBe(true);
    expect([...markup.matchAll(/<nav\b/g)]).toHaveLength(2);
    expect(markup).toContain('aria-label="ניווט בכותרת התחתונה"');
    expect(markup).toContain('aria-label="קישורים משפטיים"');
  });

  it('lists every subject hub on the indexable /programs page', async () => {
    const links = await getPublicBrowseLinks();
    const html = renderToStaticMarkup(await SubjectIndexPage());
    expect(html).toContain('<h1');
    expect(html).toContain('תחומי לימוד');
    const hrefs = paths(html).filter((href) => href.startsWith('/programs/'));
    expect(paths(html)).toContain('/calculator');
    expect(hrefs).toHaveLength(links.hubs.length);
    expect(new Set(hrefs)).toEqual(new Set(links.hubs.map((hub) => `/programs/${hub.id}`)));
    expect(hrefs).toContain('/programs/engineering');
    expect(subjectIndexMetadata.alternates).toEqual({ canonical: '/programs' });
    expect(subjectIndexMetadata.robots).toBeUndefined();
    expect(subjectIndexMetadata.openGraph).toMatchObject({ url: '/programs' });
  });

  it('links CS to its hub and eight siblings at other institutions, excluding self and aliases', async () => {
    const related = await getPublicRelatedPrograms('tau_cs');
    const hrefs = paths(renderToStaticMarkup(<RelatedPrograms {...related} />));
    expect(hrefs).toContain('/programs/cs');
    expect(related.programs).toHaveLength(8);
    expect(hrefs).not.toContain('/programs/tau_cs');
    expect(hrefs).not.toContain('/programs/mta_cs');
    expect(related.programs.every((program) => program.institutionId !== 'tau')).toBe(true);
  });

  it('links all available siblings when the subject has fewer than three', async () => {
    const related = await getPublicRelatedPrograms('huji_occupational_therapy');
    expect(related.hub?.id).toBe('occupational_therapy');
    expect(related.programs.map((program) => program.id)).toEqual(['tau_occupational_therapy']);
  });
  it('renders the related section on the program page itself', async () => {
    const html = renderToStaticMarkup(
      await ProgramPage({ params: Promise.resolve({ programId: 'tau_cs' }) }),
    );
    const related = html.split('aria-labelledby="related-title"')[1];
    expect(related).toBeTruthy();
    const hrefs = paths(related);
    expect(hrefs).toContain('/programs/cs');
    expect(hrefs.filter((href) => href.startsWith('/programs/'))).toHaveLength(9);
    expect(hrefs).not.toContain('/programs/tau_cs');
  });

  // Subjects whose slug is taken by a different subject would only get a slug
  // built from one institution's programme id (`<programme>_subject`), so they
  // have no public hub and their programmes show no related block (as on prod).
  const UNPUBLISHED_SUBJECT_PROGRAMS = [
    'beit_berl_graphic_design',
    'tiltan_graphic_design',
    'danon_culinary',
    'hackeru_cs',
    'jerusalem_academy_dance',
    'reichman_infosystems',
  ];

  it('links the specific Bezalel B.Des. through visual communication and keeps the old URL', async () => {
    const related = await getPublicRelatedPrograms('bezalel_graphic_design');
    expect(related.hub?.id).toBe('visual_comm');
    const html = renderToStaticMarkup(
      await ProgramPage({ params: Promise.resolve({ programId: 'visual_comm' }) }),
    );
    expect(paths(html)).toContain('/programs/bezalel_graphic_design');
    const degree = renderToStaticMarkup(
      await ProgramPage({ params: Promise.resolve({ programId: 'bezalel_graphic_design' }) }),
    );
    expect(degree).toContain('B.Des.');
    expect(degree).toContain('תיק של');
    expect(degree).not.toContain('Evidence points');
    expect(degree).not.toContain('למחשבון המכללה');
    expect(degree).not.toContain('/sekhem-calculator?');
  });

  it('keeps the approved broad and vocational records out of mismatched degree hubs', async () => {
    for (const [hub, excluded] of [
      [
        'graphic_design',
        ['bezalel_graphic_design', 'beit_berl_graphic_design', 'tiltan_graphic_design'],
      ],
      ['visual_comm', ['beit_berl_graphic_design', 'tiltan_graphic_design']],
      ['culinary_arts', ['danon_culinary']],
      ['infosystems', ['reichman_infosystems']],
      ['cs', ['hackeru_cs']],
      ['medicine', ['reidman_medicine']],
    ] as const) {
      const html = renderToStaticMarkup(
        await ProgramPage({ params: Promise.resolve({ programId: hub }) }),
      );
      for (const id of excluded) expect(paths(html), hub).not.toContain('/programs/' + id);
    }
    const culinary = renderToStaticMarkup(
      await ProgramPage({ params: Promise.resolve({ programId: 'culinary_arts' }) }),
    );
    expect(paths(culinary)).toContain('/programs/danon_culinary_arts');
  });

  it('links Reidman to the complementary-medicine hub and its new school siblings', async () => {
    const related = await getPublicRelatedPrograms('reidman_medicine');
    expect(related.hub?.id).toBe('complementary_medicine');
    expect(related.programs.map((program) => program.id)).toEqual([
      'mon_12341128804_medicine',
      'mon_12341137918_medicine',
    ]);
  });

  it('links the verified Colman degree from the information-systems hub', async () => {
    const informationSystems = await getPublicRelatedPrograms('colmgmt_infosystems');
    expect(informationSystems.hub?.id).toBe('infosystems');
    const informationSystemsPage = renderToStaticMarkup(
      await ProgramPage({ params: Promise.resolve({ programId: 'infosystems' }) }),
    );
    expect(paths(informationSystemsPage)).toContain('/programs/colmgmt_infosystems');
    expect(paths(informationSystemsPage)).not.toContain('/programs/reichman_infosystems');
  });

  it('links Minshar visual communication to the matching published hub', async () => {
    expect((await getPublicRelatedPrograms('minshar_graphic_design')).hub?.id).toBe('visual_comm');
  });

  it('gives no hub or related block to programmes whose subject slug is taken', async () => {
    for (const id of UNPUBLISHED_SUBJECT_PROGRAMS) {
      const related = await getPublicRelatedPrograms(id);
      expect(related.hub, id).toBeUndefined();
      expect(renderToStaticMarkup(<RelatedPrograms {...related} />), id).toBe('');
    }
  });

  it('gives every other institution program a reachable subject hub and all available siblings up to eight', async () => {
    const source = getStaticCataloguePrograms().filter(
      (program) =>
        program.institutionId &&
        program.isListed !== false &&
        !program.id.startsWith('mon_') &&
        canonicalProgramId(program.id) === program.id,
    );
    for (const program of source) {
      if (UNPUBLISHED_SUBJECT_PROGRAMS.includes(program.id)) continue;
      const related = await getPublicRelatedPrograms(program.id);
      expect(related.hub, program.id).toBeDefined();
      const hrefs = paths(renderToStaticMarkup(<RelatedPrograms {...related} />));
      // PM rule (#271): a hub with no programme links is noindex, so the block
      // links its sibling programmes but not the hub itself.
      if (related.hub!.programLinks > 0)
        expect(hrefs, program.id).toContain(`/programs/${related.hub!.id}`);
      else expect(hrefs, program.id).not.toContain(`/programs/${related.hub!.id}`);
      expect(hrefs, program.id).not.toContain(`/programs/${program.id}`);
      expect(related.programs.length).toBeLessThanOrEqual(8);
      const institutions = getStaticCatalogueInstitutions();
      const subjectName = (p: typeof program) =>
        institutionProgramName(
          p,
          institutions.find((i) => i.id === p.institutionId)!,
        );
      const sameNameSiblings = new Set(
        source
          .filter(
            (p) =>
              p.institutionId !== program.institutionId && subjectName(p) === subjectName(program),
          )
          .map((p) => p.institutionId),
      ).size;
      expect(related.programs.length, program.id).toBeGreaterThanOrEqual(
        Math.min(8, sameNameSiblings),
      );
      const available = new Set(
        related
          .hub!.programs.filter((p) => p.institutionId && p.institutionId !== program.institutionId)
          .map((p) => p.institutionId),
      ).size;
      expect(related.programs.length, program.id).toBe(Math.min(8, available));
      expect(new Set(related.programs.map((p) => p.institutionId)).size).toBe(
        related.programs.length,
      );
      for (const sibling of related.programs) expect(hrefs).toContain(`/programs/${sibling.id}`);
    }
  });

  it('renders missing engineering hubs from real catalogue programs with a self-canonical', async () => {
    const params = Promise.resolve({ programId: 'engineering' });
    const html = renderToStaticMarkup(await ProgramPage({ params }));
    expect(html).toContain('הנדסה וטכנולוגיה');
    expect(paths(html)).toContain('/programs/huji_engineering');
    expect(paths(html)).toContain('/programs/tau_engineering');
    expect(await generateMetadata({ params })).toMatchObject({
      alternates: { canonical: '/programs/engineering' },
    });
  });
  it.each([
    ['biu_medicine', 'medicine'],
    ['technion_datascience', 'datascience'],
    ['tlvyaffo_business', 'business'],
    ['haifa_communication', 'communication'],
    ['ariel_nutrition', 'nutrition'],
  ])(
    'keeps %s in its established %s subject despite a different display name',
    async (programId, hubId) => {
      const related = await getPublicRelatedPrograms(programId);
      expect(related.hub?.id).toBe(hubId);
    },
  );
});
