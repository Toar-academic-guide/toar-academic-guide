import type { ReactNode } from 'react';
import { unstable_getResponseFromNextConfig } from 'next/experimental/testing/server';
import nextConfig from '../../next.config';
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
  meta: { catalogueSource: 'static' },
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
  it('shows Shenkar admission routes on the software engineering hub and degree page', async () => {
    const hub = await ssr(
      await ProgramPage({ params: Promise.resolve({ programId: 'softwareeng' }) }),
    );
    const degree = await ssr(
      await ProgramPage({ params: Promise.resolve({ programId: 'shenkar_softwareeng' }) }),
    );
    expect(paths(hub)).toContain('/programs/afeka_softwareeng');
    expect(paths(hub)).toContain('/programs/shenkar_softwareeng');
    expect(degree).toContain('B.Sc.');
    expect(paths(degree)).toContain('/institutions/shenkar');
    expect(paths(degree).some((path) => path.includes('calculator'))).toBe(false);
    for (const page of [hub, degree]) {
      const text = page.replace(/<[^>]*>/g, '');
      expect(text).toContain('4 או 5 יחידות במתמטיקה');
      expect(text).toContain('ממוצע 80 לפחות ופסיכומטרי 580 לפחות');
      expect(text).toContain('ללא פסיכומטרי: בגרות מלאה בממוצע 90 לפחות');
      expect(text).toContain('ממוצע דיפלומה 80 לפחות בבחינות החיצוניות');
      expect(text).toContain('פרויקט גמר');
      expect(text).toContain('ממוצע שנתי 75 לפחות וממוצע בגרות 70 לפחות');
      expect(text).toContain('סיווג במתמטיקה ובפיזיקה');
      expect(text).toContain('רמה 0');
      expect(text).toContain('ציון 65 לפחות');
      expect(text).toContain('שליטה בעברית');
      expect(text).toContain('ועדת חריגים');
      expect(text).not.toMatch(/מקור|נבדק|עודכן לאחרונה/);
      expect(paths(page).some((path) => path.includes('shenkar.ac.il'))).toBe(false);
    }
  });

  it('includes the prep answer and seven-row comparison in initial HTML', async () => {
    const html = await ssr(await ProgramPage({ params: Promise.resolve({ programId: 'prep' }) }));
    expect(html).toContain('בחרו מכינה קדם־אקדמית שתכין אתכם לתואר שאתם רוצים.');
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
    ['shenkar', 'shenkar_softwareeng', 'softwareeng'],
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
    expect(hrefs).toContain('/programs/hit_cs');
    expect(hrefs).toContain('/programs/ruppin_cs');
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
    'minshar_dance',
    'ramat_gan_business',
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
      ['information_systems', ['reichman_infosystems']],
      ['cs', ['hackeru_cs', 'bishulim_cs', 'beit_zvi_cs', 'wingate_cs', 'johnbryce_cs']],
      ['business', ['tlvyaffo_business', 'ramat_gan_business']],
      ['dance', ['minshar_dance']],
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

  it.each([
    ['cs', ['hit_cs', 'ruppin_cs']],
    ['datascience', ['technion_datascience']],
    ['business', ['peres_business', 'netanya_business', 'mon_12341126565_business']],
    ['dance', ['jerusalem_academy_dance', 'seminar_dance']],
  ] as const)('links the approved %s programmes in server HTML', async (programId, ids) => {
    const html = await ssr(await ProgramPage({ params: Promise.resolve({ programId }) }));
    for (const id of ids) {
      expect(paths(html)).toContain('/programs/' + id);
      if (programId === 'business') {
        // One institution-list link and one admissions card title.
        expect(paths(html).filter((path) => path === '/programs/' + id)).toHaveLength(2);
      }
      expect((await getPublicProgramPageData(id))?.program.id).toBe(id);
      expect((await getPublicRelatedPrograms(id)).hub?.id).toBe(programId);
    }
  });

  it('matches provider-suffixed database titles and the legacy CLB provider without duplicating cards', async () => {
    const programs = getStaticCataloguePrograms();
    const ruppin = programs.find((p) => p.id === 'ruppin_cs')!;
    const clb = programs.find((p) => p.id === 'ramat_gan_business')!;
    const data = [
      ...programs.filter((p) => p !== ruppin),
      { ...ruppin, name: 'מדעי המחשב - המרכז האקדמי רופין' },
      {
        ...ruppin,
        name: 'מדעי המחשב - HIT',
        id: 'hit_cs',
        institutionId: 'hit',
        linkedInstitutionIds: ['hit'],
      },
      {
        ...clb,
        id: 'mon_12341126565_business',
        institutionId: 'mon_12341126565',
        linkedInstitutionIds: ['mon_12341126565'],
        admissionRequirements: ['obsolete CLB requirement'],
      },
    ];
    queries.listCataloguePrograms.mockResolvedValue({
      data,
      meta: { catalogueSource: 'database' },
    });
    try {
      const cs = await getPublicProgramPageData('cs');
      expect(cs?.institutionProgramPaths).toMatchObject({
        hit: '/programs/hit_cs',
        ruppin: '/programs/ruppin_cs',
      });
      const business = await ssr(
        await ProgramPage({ params: Promise.resolve({ programId: 'business' }) }),
      );
      expect(paths(business).filter((href) => href.endsWith('12341126565_business'))).toHaveLength(
        2,
      );
      expect(paths(business)).not.toContain('/programs/ramat_gan_business');
      expect(business).not.toContain('obsolete CLB requirement');
    } finally {
      queries.listCataloguePrograms.mockResolvedValue({
        data: programs,
        meta: { catalogueSource: 'static' },
      });
    }
  });

  it('keeps the same single CLB destination on the institution and business pages', async () => {
    const institution = await getPublicInstitutionPageData('ramat_gan');
    const business = await getPublicProgramPageData('business');
    const ids = institution!.programs.map((p) => p.id);
    expect(ids).toContain('mon_12341126565_business');
    expect(ids).not.toContain('ramat_gan_business');
    expect(business!.institutionProgramPaths.ramat_gan).toBe('/programs/mon_12341126565_business');
    expect((await getPublicProgramPageData('ramat_gan_business'))?.program.id).toBe(
      'ramat_gan_business',
    );
    const metadata = await generateMetadata({ params: Promise.resolve({ programId: 'business' }) });
    expect(metadata.description).toContain(`ב-${business!.institutions.length} מוסדות לימוד`);
  });

  it('uses singular and plural programme counts in subject descriptions', async () => {
    const description = async (programId: string) =>
      (await generateMetadata({ params: Promise.resolve({ programId }) })).description;
    expect(await description('chemistry')).toContain('במסלול לימוד אחד');
    expect(await description('complementary_medicine')).toContain('מסלולי לימוד');
  });

  it('links Reidman to the complementary-medicine hub and its new school siblings', async () => {
    const related = await getPublicRelatedPrograms('reidman_medicine');
    expect(related.hub?.id).toBe('complementary_medicine');
    expect(related.programs.map((program) => program.id)).toEqual([
      'mon_12341128804_medicine',
      'mon_12341137918_medicine',
    ]);
  });

  it('links the verified Colman, Haifa and Achva degrees from the information_systems hub', async () => {
    const informationSystems = await getPublicRelatedPrograms('colmgmt_infosystems');
    expect(informationSystems.hub?.id).toBe('information_systems');
    const informationSystemsPage = renderToStaticMarkup(
      await ProgramPage({ params: Promise.resolve({ programId: 'information_systems' }) }),
    );
    expect(paths(informationSystemsPage)).toContain('/programs/colmgmt_infosystems');
    expect(paths(informationSystemsPage)).toContain('/programs/haifa_infosystems');
    expect(paths(informationSystemsPage)).toContain('/programs/achva_information_systems');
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

  it('links every other programme to its hub and up to eight siblings, or the complete EE comparison', async () => {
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
      const limit = related.hub!.id === 'ee' ? 10 : 8;
      expect(related.programs.length).toBeLessThanOrEqual(limit);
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
        Math.min(limit, sameNameSiblings),
      );
      const available = new Set(
        related
          .hub!.programs.filter((p) => p.institutionId && p.institutionId !== program.institutionId)
          .map((p) => p.institutionId),
      ).size;
      expect(related.programs.length, program.id).toBe(Math.min(limit, available));
      expect(new Set(related.programs.map((p) => p.institutionId)).size).toBe(
        related.programs.length,
      );
      for (const sibling of related.programs) expect(hrefs).toContain(`/programs/${sibling.id}`);
    }
  });

  it('renders the engineering answer, six degree fields and matching structured links', async () => {
    const params = Promise.resolve({ programId: 'engineering' });
    const html = renderToStaticMarkup(await ProgramPage({ params }));
    expect(html).toContain('הנדסה וטכנולוגיה');
    expect(html).toMatch(/<\/h1><p[^>]*>לימודי הנדסה מתחילים בבחירת תחום/);
    expect(html).not.toMatch(/מקור|התנאים המחייבים|אין הבטחת קבלה|יש לבדוק באתר המוסד|FAQPage/);
    expect(paths(html).filter((path) => path.endsWith('_engineering'))).toEqual([]);
    const table = html.split('<tbody')[1].split('</tbody>')[0];
    const fields = ['ee', 'industrial', 'civil', 'biomedical', 'softwareeng', 'chemical_eng'];
    const rows = table.split('<tr').slice(1);
    expect(rows).toHaveLength(fields.length);
    for (const [i, field] of fields.entries()) {
      const hub = await getPublicSubjectHub(field);
      const [url, ...programmes] = paths(rows[i]);
      expect(url).toBe(`/programs/${field}`);
      expect(programmes.sort()).toEqual(hub!.hub.programs.map((p) => `/programs/${p.id}`).sort());
    }
    expect(paths(html.split('</table>')[1])).toEqual([
      '/programs/cyber',
      '/programs/prep#engineering',
      '/programs/softwareeng',
      '/programs/cs',
      '/calculator',
    ]);
    const graph = JSON.parse(
      html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)![1],
    );
    expect(graph['@graph']).toEqual([
      {
        '@type': 'ItemList',
        name: 'תחומי הנדסה ב-MyWay',
        itemListElement: fields.map((id, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: `https://findmyway.co.il/programs/${id}`,
          name: rows[i].match(/<a [^>]*>([^<]+)<\/a>/)![1],
        })),
      },
    ]);
    expect(await generateMetadata({ params })).toMatchObject({
      title: 'לימודי הנדסה: תנאי קבלה לפי תחום ומוסד 2027',
      description:
        'בוחרים תואר בהנדסה? השוו תנאי קבלה בהנדסת חשמל, תעשייה וניהול, אזרחית, ביורפואית, תוכנה וכימית, ובדקו את הסיכויים שלכם במחשבון MyWay.',
      alternates: { canonical: '/programs/engineering' },
    });
  });
  it('groups both civil programmes under civil and points both back to it', async () => {
    const response = await unstable_getResponseFromNextConfig({
      url: 'https://findmyway.co.il/programs/civil_eng',
      nextConfig,
    });
    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe('https://findmyway.co.il/programs/civil');
    expect(await getPublicSubjectHub('civil_eng')).toBeNull();
    const html = renderToStaticMarkup(
      await ProgramPage({ params: Promise.resolve({ programId: 'civil' }) }),
    );
    for (const id of ['technion_civil', 'ariel_civil_eng']) {
      expect(paths(html)).toContain(`/programs/${id}`);
      expect((await getPublicRelatedPrograms(id)).hub?.id).toBe('civil');
    }
  });
  it.each([
    ['biu_medicine', 'medicine'],
    ['technion_datascience', 'datascience'],
    ['tlvyaffo_business', 'economics'],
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
