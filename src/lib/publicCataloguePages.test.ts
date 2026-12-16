import braudeCsFixture from './__fixtures__/braudeCsCatalogue.json';
import type { CatalogueInstitution, CatalogueProgram } from '@/types/catalogue';
import type { InstitutionId } from '@/data/institutions';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('@/server/catalogue/queries', () => ({
  listCataloguePrograms: vi.fn(),
  listCatalogueInstitutions: vi.fn(),
}));
import { listCataloguePrograms, listCatalogueInstitutions } from '@/server/catalogue/queries';

import { getStaticCatalogueInstitutions, getStaticCataloguePrograms } from '@/lib/catalogueStatic';
import { catalogueAdmissionRequirements } from '@/lib/catalogueDisplayText';
import { officialUrl } from '@/lib/studyJourney';
import repair from '@/data/admissions/catalogueContentRepair.json';
import { getEnquiryTarget } from '@/lib/enquiryTarget';
import { buildSubjectHubs } from '@/lib/publicCatalogueLinks';
import { canonicalInstitutionId } from '@/data/institutionAliases';
import { indexableInstitutionIds, isIndexableProgram } from '@/lib/seo/indexability';
import { institutionLink } from '@/lib/institutionLinks';
import { DANON_BEGINNER_REQUIREMENT } from '@/data/admissions/danon';

import {
  getPublicInstitutionPageData,
  getPublicProgramPageData,
  getPublicProgramRequirementSources,
  loadPublicCatalogue,
} from './publicCataloguePages';

describe('public catalogue page data', () => {
  it.each(['static', 'database'] as const)(
    'uses the approved prep links in %s presentation',
    async (source) => {
      const programs = getStaticCataloguePrograms();
      vi.mocked(listCataloguePrograms).mockResolvedValue({
        data: source === 'database' ? programs.map((program) => ({ ...program })) : programs,
        meta: { catalogueSource: source },
      });
      vi.mocked(listCatalogueInstitutions).mockResolvedValue({
        data: getStaticCatalogueInstitutions(),
        meta: { catalogueSource: source },
      });
      for (const [id, expected] of [
        ['huji_prep', 'https://mechina.huji.ac.il/'],
        ['biu_prep', 'https://mechina-kda.biu.ac.il/node/851'],
        ['braude_prep', 'https://w3.braude.ac.il/department/mechina/'],
        ['ruppin_prep', 'https://www.ruppin.ac.il/'],
        ['sapir_prep', null],
        ['telhai_prep', 'https://www.telhai.ac.il/'],
        ['sce_prep', 'https://www.sce.ac.il/'],
      ] as const) {
        const page = (await getPublicProgramPageData(id))!;
        const link = (await getPublicProgramRequirementSources(page))[page.institutions[0].id]
          .officialUrl;
        expect(link ?? null, id).toEqual(expected ? expect.stringContaining(expected) : null);
        expect(link ?? '').not.toContain('/ba/law');
      }
    },
  );

  it.each(['static', 'database'] as const)(
    'shows sourced medicine, complementary-medicine and Ono nursing listings in %s mode',
    async (source) => {
      const programs = getStaticCataloguePrograms();
      vi.mocked(listCataloguePrograms).mockResolvedValue({
        data:
          source === 'database'
            ? programs.filter(
                (program) =>
                  !['tiltan_medicine', 'givat_washington_medicine', 'ono_medicine'].includes(
                    program.id,
                  ),
              )
            : programs,
        meta: { catalogueSource: source },
      });
      vi.mocked(listCatalogueInstitutions).mockResolvedValue({
        data: getStaticCatalogueInstitutions(),
        meta: { catalogueSource: source },
      });

      const catalogue = await loadPublicCatalogue();
      const { publishedHubs } = buildSubjectHubs(catalogue);
      const medicine = publishedHubs.find((hub) => hub.id === 'medicine')!;
      const complementary = publishedHubs.find((hub) => hub.id === 'complementary_medicine')!;
      const communication = publishedHubs.find((hub) => hub.id === 'communication_disorders')!;
      const ids = ['mon_12341128804_medicine', 'mon_12341137918_medicine'];

      for (const id of ids) {
        expect(medicine.programs.map((program) => program.id)).not.toContain(id);
      }
      expect(communication.programs.map((program) => program.id)).toContain(
        'achva_communication_disorders',
      );
      expect(medicine.programs.map((program) => program.id)).not.toContain(
        'achva_communication_disorders',
      );
      expect(complementary.programs.map((program) => program.id)).not.toContain(
        'achva_communication_disorders',
      );
      expect(complementary.name).toBe('רפואה משלימה');
      expect(complementary.programs.map((program) => program.id).sort()).toEqual(
        [...ids, 'reidman_medicine'].sort(),
      );
      expect(complementary.programLinks).toBe(3);

      const onoLegacy = (await getPublicProgramPageData('ono_medicine'))!;
      expect(onoLegacy.program).toMatchObject({ id: 'ono_medicine', isListed: false });
      expect(onoLegacy.institutions.map((institution) => institution.id)).toEqual(['ono']);
      expect(await isIndexableProgram('ono_medicine')).toBe(false);
      expect((await getPublicProgramPageData('nursing'))?.institutionProgramPaths.ono).toBe(
        '/programs/ono_nursing',
      );
      const ono = (await getPublicInstitutionPageData('ono'))!;
      expect(ono.programs.map((program) => program.id)).toContain('ono_nursing');
      expect(ono.programs.map((program) => program.id)).not.toContain('ono_medicine');

      for (const id of ids) {
        const page = (await getPublicProgramPageData(id))!;
        expect(page.institutions.map((institution) => institution.id)).toEqual([
          id.slice(0, -'_medicine'.length),
        ]);
        expect(page.program.category).toBe('רפואה משלימה');
      }
      const tiltan = (await getPublicProgramPageData('mon_12341137918_medicine'))!;
      expect(
        (await getPublicProgramRequirementSources(tiltan)).mon_12341137918.officialUrl,
      ).toContain('tiltan-college.co.il/about');
    },
  );

  it.each([
    ['technion_ee', 94, 91.5],
    ['technion_me', 92, 87],
  ] as const)(
    'puts the reviewed winter cutoff first for %s despite stale DB thresholds',
    async (programId, stale, winter) => {
      const program = getStaticCataloguePrograms().find((row) => row.id === programId)!;
      vi.mocked(listCataloguePrograms).mockResolvedValue({
        data: [{ ...program, thresholds: { technion: stale } }],
        meta: { catalogueSource: 'database' },
      });
      const page = (await getPublicProgramPageData(programId))!;
      const source = (await getPublicProgramRequirementSources(page)).technion;
      expect(source.requirements).toEqual([
        `בחורף תשפ"ז: סכם ${winter}`,
        ...catalogueAdmissionRequirements(
          program.institutionDetails![0].specificAdmissionNotes,
          program.admissionRequirements,
          programId,
        ),
      ]);
      expect(page.program.thresholds?.technion).toBe(stale);
    },
  );

  it('uses the Danon culinary programme link from static data while hiding the saved alias', async () => {
    const programs = getStaticCataloguePrograms();
    const culinary = programs.find((program) => program.id === 'danon_culinary')!;
    vi.mocked(listCataloguePrograms).mockResolvedValue({
      data: [
        ...programs.filter((program) => program.id !== culinary.id),
        { ...culinary, id: 'danon_cs' },
      ],
      meta: { catalogueSource: 'database' },
    });
    const page = (await getPublicProgramPageData(culinary.id))!;
    expect(page.program.institutionDetails![0].institutionName).toBe(page.institutions[0].name);
    expect((await getPublicProgramRequirementSources(page)).danon).toEqual({
      program: page.program,
      sourceProgramId: culinary.id,
      requirements: [DANON_BEGINNER_REQUIREMENT],
      officialUrl: 'https://www.danon.org.il/cuisine/?utm_source=myway&utm_medium=referral',
      fullDetailsPath: undefined,
      checked: undefined,
    });
    const institutionPage = (await getPublicInstitutionPageData('danon'))!;
    expect(institutionPage.categoryPages?.map((p) => p.id)).toEqual(['danon_culinary']);
    expect(institutionPage.programs.map((program) => program.id)).toEqual([
      'danon_chef',
      'danon_pastry',
      'danon_culinary_arts',
    ]);
    expect(new Set(institutionPage.programs.map((program) => program.name)).size).toBe(
      institutionPage.programs.length,
    );
  });

  it('keeps an unlisted saved programme URL accessible without advertising it on institution pages', async () => {
    const program = { ...getStaticCataloguePrograms()[0], isListed: false };
    vi.mocked(listCataloguePrograms).mockResolvedValue({ data: [program], meta: {} });
    expect((await getPublicProgramPageData(program.id))?.program).toMatchObject({
      id: program.id,
      isListed: false,
    });
    const page = await getPublicInstitutionPageData(program.linkedInstitutionIds[0]);
    expect(page?.programs.some((item) => item.id === program.id)).toBe(false);
  });
  beforeEach(() => {
    vi.mocked(listCataloguePrograms).mockResolvedValue({
      data: getStaticCataloguePrograms(),
      meta: {},
    });
    vi.mocked(listCatalogueInstitutions).mockResolvedValue({
      data: getStaticCatalogueInstitutions(),
      meta: {},
    });
  });
  it('keeps HUJI on the economics hub without a legacy cutoff', async () => {
    const page = await getPublicProgramPageData('economics');
    expect(page?.program.thresholds?.huji).toBeNull();
    expect(page?.institutions.map(({ id }) => id)).toContain('huji');
  });

  it('resolves a known program without account-owned state', async () => {
    const knownProgram = getStaticCataloguePrograms()[0];

    expect(knownProgram).toBeTruthy();

    const data = await getPublicProgramPageData(knownProgram.id);

    expect(data?.program.name).toBe(knownProgram.name);
    expect(data).not.toHaveProperty('savedProgramIds');
    expect(data).not.toHaveProperty('academicScores');
  });

  it('resolves a known institution and its public programs', async () => {
    const knownInstitution = getStaticCatalogueInstitutions()[0];

    expect(knownInstitution).toBeTruthy();

    const data = await getPublicInstitutionPageData(knownInstitution.id);

    expect(data?.institution.name).toBe(knownInstitution.name);
    expect(
      data?.programs.every((program) => program.linkedInstitutionIds.includes(knownInstitution.id)),
    ).toBe(true);
  });

  it('resolves database-only shared URLs and uses current data for overlapping IDs', async () => {
    const institution = {
      ...getStaticCatalogueInstitutions()[0],
      id: 'mon_database_only' as InstitutionId,
      name: 'מוסד מהקטלוג הפעיל',
    };
    const program = {
      ...getStaticCataloguePrograms()[0],
      id: 'database_program',
      name: 'מסלול מהקטלוג הפעיל',
      institutionId: institution.id,
      linkedInstitutionIds: [institution.id],
    };
    const updated = { ...getStaticCataloguePrograms()[0], name: 'שם מעודכן' };
    vi.mocked(listCataloguePrograms).mockResolvedValue({
      data: [program, updated],
      meta: { catalogueSource: 'database' },
    });
    vi.mocked(listCatalogueInstitutions).mockResolvedValue({
      data: [institution],
      meta: { catalogueSource: 'database' },
    });
    expect(await getPublicProgramPageData(program.id)).toMatchObject({
      program,
      institutions: [institution],
    });
    expect(await getPublicInstitutionPageData(institution.id)).toEqual({
      institution,
      programs: [program],
    });
    expect((await getPublicProgramPageData(updated.id))?.program.name).toBe('שם מעודכן');
    expect(await getPublicProgramPageData(getStaticCataloguePrograms()[1].id)).not.toBeNull();
    expect(
      await getPublicInstitutionPageData(getStaticCatalogueInstitutions()[1].id),
    ).not.toBeNull();
  });

  it('replaces seeded single-provider links with all subject signals, excluding legacy labels and unknown institutions', async () => {
    const base = getStaticCataloguePrograms().find((program) => program.id === 'nursing')!;
    const institution = getStaticCatalogueInstitutions().find((item) => item.id === 'haifa')!;
    const subject = {
      ...base,
      id: 'read_time_subject',
      name: 'תחום בדיקה',
      institution: 'האוניברסיטה העברית בירושלים',
      linkedInstitutionIds: ['huji'],
      thresholds: { tau: 0, huji: null, unknown: 500 } as typeof base.thresholds,
      institutionDetails: [
        { ...base.institutionDetails![0], institutionName: institution.name },
        { ...base.institutionDetails![0], institutionName: 'מוסד שלא קיים' },
      ],
    };
    vi.mocked(listCataloguePrograms).mockResolvedValue({
      data: [
        subject,
        { ...subject, id: 'listed_specific', institutionId: 'bgu' },
        { ...subject, id: 'unlisted_specific', institutionId: 'ariel', isListed: false },
      ],
      meta: { catalogueSource: 'database' },
    });
    const page = (await getPublicProgramPageData(subject.id))!;
    expect(page.isGeneral).toBe(true);
    expect(page.program.linkedInstitutionIds).toEqual(['tau', 'bgu', 'haifa']);
    expect(page.institutions.map((item) => item.id)).toEqual(['tau', 'bgu', 'haifa']);
    expect(page.institutionProgramPaths).toEqual({
      tau: '/institutions/tau',
      bgu: '/programs/listed_specific',
      haifa: '/institutions/haifa',
    });
    expect(subject.linkedInstitutionIds).toEqual(['huji']);
  });

  it('keeps a vocational single-institution link when there are no subject signals', async () => {
    const program = {
      ...getStaticCataloguePrograms()[0],
      id: 'vocational_single',
      name: 'קורס בדיקה',
      type: 'vocational' as const,
      institution: 'דנון',
      thresholds: undefined,
      institutionDetails: [],
      linkedInstitutionIds: ['danon'],
    };
    vi.mocked(listCataloguePrograms).mockResolvedValue({ data: [program], meta: {} });
    expect(await getPublicProgramPageData(program.id)).toMatchObject({
      program,
      isGeneral: false,
      institutions: [{ id: 'danon' }],
      institutionProgramPaths: { danon: '/institutions/danon' },
    });
  });

  it('selects one requirement source per institution and matches the own page calculation', async () => {
    const institutions = getStaticCatalogueInstitutions();
    const base = getStaticCataloguePrograms().find((item) => item.id === 'nursing')!;
    const detail = (id: InstitutionId, notes: string[], url = '') => ({
      ...base.institutionDetails![0],
      institutionName: institutions.find((item) => item.id === id)!.name,
      specificAdmissionNotes: notes,
      programUrl: url,
    });
    const general = {
      ...base,
      name: 'סיעוד בדיקה',
      institutionId: 'tau' as const,
      linkedInstitutionIds: ['tau'],
      admissionRequirements: [],
      thresholds: { tau: 610, huji: 600 },
      institutionDetails: [
        detail('tau', ['תנאי תל אביב הקיימים']),
        detail('haifa', [], 'https://www.haifa.ac.il/general-only'),
      ],
    };
    const own = (id: InstitutionId, notes: string[], requirements: string[] = []) => ({
      ...general,
      id: `${id}_nursing`,
      institutionId: id,
      linkedInstitutionIds: [id],
      thresholds: undefined,
      admissionRequirements: requirements,
      institutionDetails: [
        detail(id, notes, id === 'haifa' ? 'https://www.haifa.ac.il/nursing' : ''),
      ],
    });
    const haifa = own(
      'haifa',
      ['ביולוגיה — חובה', 'ציון פסיכומטרי מינימלי: 580', 'ממוצע בגרות מינימלי: 76'],
      ['אין לצרף את הדרישה הזאת כשיש הערות למסלול'],
    );
    // A differently named detail must not supply notes or a URL to Haifa's block.
    haifa.institutionDetails.unshift(detail('bgu', ['הערה של מוסד אחר'], 'https://www.bgu.ac.il/'));
    const bgu = own('bgu', ['ראיון קבלה מחייב', 'ביולוגיה ברמה מקיפה — יתרון']);
    const ariel = own('ariel', []);
    const tau = own('tau', ['אין להחליף את התנאים הקיימים בתנאי השורה הזאת']);
    const unlisted = { ...own('huji', ['אין לפרסם']), isListed: false };
    vi.mocked(listCataloguePrograms).mockResolvedValue({
      data: [general, tau, haifa, bgu, ariel, unlisted],
      meta: { catalogueSource: 'database' },
    });

    const page = (await getPublicProgramPageData(general.id))!;
    const sources = await getPublicProgramRequirementSources(page);
    expect(page.isGeneral).toBe(true);
    expect(sources.tau).toMatchObject({
      sourceProgramId: general.id,
      requirements: ['תנאי תל אביב הקיימים'],
      fullDetailsPath: undefined,
    });
    for (const program of [haifa, bgu]) {
      const institution = institutions.find((item) => item.id === program.institutionId)!;
      const ownDetail = program.institutionDetails.find(
        (item) => item.institutionName === institution.name,
      );
      const expected = catalogueAdmissionRequirements(
        ownDetail?.specificAdmissionNotes,
        program.admissionRequirements,
      );
      const ownPage = (await getPublicProgramPageData(program.id))!;
      const ownSources = await getPublicProgramRequirementSources(ownPage);
      expect(sources[institution.id]).toEqual({
        program,
        sourceProgramId: program.id,
        requirements: expected,
        officialUrl: officialUrl(ownDetail?.programUrl, institution.id),
        fullDetailsPath: page.institutionProgramPaths[institution.id],
        checked: undefined,
      });
      expect(ownSources[institution.id].requirements).toEqual(expected);
      expect(ownSources[institution.id].fullDetailsPath).toBeUndefined();
    }
    expect(sources.ariel).toMatchObject({
      sourceProgramId: ariel.id,
      requirements: [],
      fullDetailsPath: '/programs/ariel_nursing',
    });
    expect(sources.huji).toMatchObject({
      sourceProgramId: general.id,
      requirements: [],
      fullDetailsPath: undefined,
    });
    expect(page.institutionProgramPaths.huji).toBe('/institutions/huji');
    expect(Object.values(sources).flatMap((source) => source.requirements)).not.toContain(
      catalogueAdmissionRequirements()[0],
    );
  });

  it('uses each source row’s admissionRequirements fallback without merging rows', async () => {
    const general = {
      ...getStaticCataloguePrograms().find((item) => item.id === 'nursing')!,
      name: 'סיעוד בדיקה',
      admissionRequirements: [],
      institutionDetails: [],
      thresholds: { haifa: 580 },
    };
    const own = {
      ...general,
      id: 'haifa_nursing',
      institutionId: 'haifa' as const,
      admissionRequirements: ['תנאי מהמסלול של חיפה'],
    };
    vi.mocked(listCataloguePrograms).mockResolvedValue({ data: [general, own], meta: {} });
    expect(
      (await getPublicProgramRequirementSources((await getPublicProgramPageData(general.id))!))
        .haifa,
    ).toMatchObject({
      sourceProgramId: own.id,
      requirements: own.admissionRequirements,
    });
    const updated = { ...general, admissionRequirements: ['תנאי מהעמוד הכללי'] };
    vi.mocked(listCataloguePrograms).mockResolvedValue({ data: [updated, own], meta: {} });
    expect(
      (await getPublicProgramRequirementSources((await getPublicProgramPageData(general.id))!))
        .haifa,
    ).toMatchObject({
      sourceProgramId: general.id,
      requirements: updated.admissionRequirements,
      fullDetailsPath: undefined,
    });
  });

  it('ignores seeded institution IDs on legacy subjects and links only to institution-specific programs', async () => {
    const programs = getStaticCataloguePrograms();
    const nursing = {
      ...programs.find((program) => program.id === 'nursing')!,
      institutionId: 'tau' as const,
      linkedInstitutionIds: ['tau', 'haifa'],
      thresholds: { tau: 610, haifa: 580 } as (typeof programs)[0]['thresholds'],
    };
    vi.mocked(listCataloguePrograms).mockResolvedValue({
      data: programs.map((program) =>
        program.id === nursing.id
          ? nursing
          : {
              ...program,
              // Reproduce the legacy ownership written to general subject DB rows.
              institutionId:
                program.institutionId ?? (program.linkedInstitutionIds[0] as InstitutionId),
            },
      ),
      meta: { catalogueSource: 'database' },
    });
    const page = (await getPublicProgramPageData(nursing.id))!;
    expect(page.isGeneral).toBe(true);
    expect(page.program.institutionId).toBeUndefined();
    expect(page.institutions.map((institution) => institution.id)).toEqual([
      'tau',
      'bgu',
      'haifa',
      'ariel',
      'mta',
      'ono',
    ]);
    expect(page.institutionProgramPaths).toMatchObject({
      tau: '/institutions/tau',
      bgu: '/programs/bgu_nursing',
      haifa: '/programs/haifa_nursing',
    });
    expect(Object.values(page.institutionProgramPaths)).not.toContain('/programs/nursing');
    const tau = (await getPublicInstitutionPageData('tau'))!;
    const ownIds = programs
      .filter(
        (program) =>
          program.isListed !== false &&
          program.institutionId === 'tau' &&
          program.id !== 'tau_engineering',
      )
      .map((program) => program.id);
    expect(tau.programs.slice(0, ownIds.length).map((program) => program.id)).toEqual(ownIds);
    expect(new Set(tau.programs.map((program) => program.name)).size).toBe(tau.programs.length);
    expect(tau.programs.some((program) => program.id === 'nursing')).toBe(true);
    for (const id of ['biology', 'social_work', 'accounting', 'occupational_therapy']) {
      expect(tau.programs.some((program) => program.id === id)).toBe(false);
    }
    expect(nursing.institutionId).toBe('tau');
  });

  it('does not use another general row as a provider or a specific-program destination', async () => {
    const programs = getStaticCataloguePrograms();
    const nursing = {
      ...programs.find((program) => program.id === 'nursing')!,
      institutionId: 'tau' as const,
    };
    const otherGeneral = {
      ...programs.find((program) => program.id === 'biology')!,
      name: nursing.name,
      institutionId: 'technion' as const,
      thresholds: { haifa: 580 } as typeof nursing.thresholds,
      institutionDetails: [],
    };
    vi.mocked(listCataloguePrograms).mockResolvedValue({
      data: [nursing, otherGeneral],
      meta: { catalogueSource: 'database' },
    });
    const page = (await getPublicProgramPageData(nursing.id))!;
    expect(page.isGeneral).toBe(true);
    expect(page.institutions.map((institution) => institution.id)).not.toContain('technion');
    expect(Object.values(page.institutionProgramPaths)).not.toContain('/programs/biology');
    const otherPage = (await getPublicProgramPageData(otherGeneral.id))!;
    expect(otherPage.isGeneral).toBe(true);
    expect(otherPage.institutions.map((institution) => institution.id)).not.toContain('tau');
    expect(Object.values(otherPage.institutionProgramPaths)).not.toContain('/programs/nursing');
  });

  it('preserves legacy ownership without subject signals and recognizes subjects supported only by a specific program', async () => {
    const base = getStaticCataloguePrograms().find((program) => program.id === 'nursing')!;
    const legacy = {
      ...base,
      name: 'תחום בדיקה ללא ספים',
      institutionId: 'tau' as const,
      thresholds: undefined,
      institutionDetails: [],
      linkedInstitutionIds: ['tau'],
    };
    vi.mocked(listCataloguePrograms).mockResolvedValue({
      data: [legacy],
      meta: { catalogueSource: 'database' },
    });
    expect(await getPublicProgramPageData(legacy.id)).toMatchObject({
      isGeneral: false,
      program: legacy,
    });
    vi.mocked(listCataloguePrograms).mockResolvedValue({
      data: [
        legacy,
        { ...legacy, id: 'specific_only', institutionId: 'bgu', linkedInstitutionIds: ['bgu'] },
      ],
      meta: { catalogueSource: 'database' },
    });
    expect(await getPublicProgramPageData(legacy.id)).toMatchObject({
      isGeneral: true,
      program: { institutionId: undefined, linkedInstitutionIds: ['bgu'] },
      institutionProgramPaths: { bgu: '/programs/specific_only' },
    });
  });

  it('orders own programs first, preserves own duplicates and deduplicates remaining names', async () => {
    const institution = {
      ...getStaticCatalogueInstitutions()[0],
      id: 'test_college' as InstitutionId,
      name: 'מכללת בדיקה',
    };
    const base = getStaticCataloguePrograms().find((program) => program.id === 'nursing')!;
    const general = {
      ...base,
      id: 'general',
      name: 'תחום משותף',
      thresholds: undefined,
      linkedInstitutionIds: ['tau'],
      institutionDetails: [{ ...base.institutionDetails![0], institutionName: institution.name }],
    };
    const own = {
      ...general,
      id: 'own',
      institutionId: institution.id,
      linkedInstitutionIds: [institution.id],
    };
    const other = { ...general, id: 'other', name: 'תחום נוסף' };
    const withdrawn = { ...own, id: 'withdrawn', name: 'תחום זמין', isListed: false };
    vi.mocked(listCatalogueInstitutions).mockResolvedValue({ data: [institution], meta: {} });
    vi.mocked(listCataloguePrograms).mockResolvedValue({
      data: [
        general,
        other,
        { ...other, id: 'other_duplicate' },
        own,
        { ...own, id: 'own_duplicate' },
        withdrawn,
        { ...general, id: 'available', name: withdrawn.name },
      ],
      meta: {},
    });
    const page = (await getPublicInstitutionPageData(institution.id))!;
    expect(page.programs.map((program) => program.id)).toEqual([
      'own',
      'own_duplicate',
      'other',
      'available',
    ]);
    expect(
      (await getPublicProgramPageData(general.id))!.institutionProgramPaths[institution.id],
    ).toBe('/programs/own');
    expect(
      (await getPublicProgramPageData('available'))!.institutionProgramPaths[institution.id],
    ).toBe('/institutions/test_college');
  });

  it.each(['static', 'seeded database'])(
    'audits additional general-program hides across every institution (%s)',
    async (mode) => {
      if (mode === 'seeded database') {
        vi.mocked(listCataloguePrograms).mockResolvedValue({
          data: getStaticCataloguePrograms().map((program) => ({
            ...program,
            institutionId:
              program.institutionId ?? (program.linkedInstitutionIds[0] as InstitutionId),
          })),
          meta: { catalogueSource: 'database' },
        });
      }
      const catalogue = await loadPublicCatalogue();
      const extraHides: Record<string, string[]> = {};
      for (const institution of catalogue.institutions) {
        const page = (await getPublicInstitutionPageData(institution.id))!;
        const ownNames = new Set(
          page.programs.filter((p) => p.institutionId === institution.id).map((p) => p.name),
        );
        const oldGeneral = catalogue.programs.filter(
          (p) =>
            p.isListed !== false &&
            !p.institutionId &&
            p.linkedInstitutionIds.includes(institution.id) &&
            !ownNames.has(p.name),
        );
        const hidden = oldGeneral.filter(
          (p) => !page.programs.some((listed) => listed.name === p.name),
        );
        if (hidden.length) extraHides[institution.id] = hidden.map((p) => p.id);
      }
      expect(extraHides).toEqual({
        huji: ['ee'],
        hit: ['ee'],
        braude: ['ee'],
        sce: ['ee'],
        lev: ['ee'],
        haifa: ['communication'],
        ariel: ['communication'],
        biu: ['medicine'],
        achva: ['psychology', 'education'],
        technion: ['datascience'],
        beit_berl: ['criminology'],
        // These institutions keep their own programme in place of the generic card.
        ono: ['business'],
        peres: ['business'],
        netanya: ['business'],
      });
    },
  );

  it.each([
    ['תקשורת', 'תקשורת', 'תקשורת ועיתונאות', false],
    ['תקשורת', 'תקשורת', 'תקשורתועיתונאות', false],
    ['תקשורת', 'תקשורת', 'תקשורתית', true],
    ['מדעי המחשב', 'מדעי המחשב', 'מדעי הנתונים', true],
    ['פיזיותרפיה', 'מדעי הבריאות', 'סיעוד', true],
  ])('keeps general %s / %s / %s visible: %s', async (ownName, category, name, visible) => {
    const base = getStaticCataloguePrograms().find((p) => p.id === 'communication')!;
    const institution = {
      ...getStaticCatalogueInstitutions()[0],
      id: 'test_college' as InstitutionId,
      name: 'מכללת בדיקה',
    };
    const general = {
      ...base,
      id: 'test_general',
      name,
      category,
      institutionId: undefined,
      thresholds: undefined,
      institutionDetails: [{ ...base.institutionDetails![0], institutionName: institution.name }],
    };
    const own = {
      ...base,
      id: 'test_own',
      name: ownName,
      institutionId: institution.id,
      linkedInstitutionIds: [institution.id],
    };
    vi.mocked(listCatalogueInstitutions).mockResolvedValue({ data: [institution], meta: {} });
    vi.mocked(listCataloguePrograms).mockResolvedValue({ data: [general, own], meta: {} });
    const page = (await getPublicInstitutionPageData(institution.id))!;
    expect(page.programs.some((p) => p.id === general.id)).toBe(visible);
    expect(page.programs.some((p) => p.id === own.id)).toBe(true);
  });

  it('does not turn database failures into legacy data or a misleading 404', async () => {
    vi.mocked(listCataloguePrograms).mockRejectedValue(new Error('CATALOGUE_DATABASE_UNAVAILABLE'));
    await expect(getPublicProgramPageData(getStaticCataloguePrograms()[0].id)).rejects.toThrow(
      'CATALOGUE_DATABASE_UNAVAILABLE',
    );
    await expect(
      getPublicInstitutionPageData(getStaticCatalogueInstitutions()[0].id),
    ).rejects.toThrow('CATALOGUE_DATABASE_UNAVAILABLE');
  });

  it('returns null for unknown public IDs', async () => {
    expect(await getPublicProgramPageData('missing-program')).toBeNull();
    expect(await getPublicInstitutionPageData('missing-institution')).toBeNull();
  });

  it('checks the own psychology row only while that row supplies the general block', async () => {
    const page = (await getPublicProgramPageData('psychology'))!;
    const sources = await getPublicProgramRequirementSources(page);
    const entry = repair.requirements.find((row) => row.programId === 'bgu_psychology')!;
    expect(sources.bgu).toMatchObject({
      sourceProgramId: entry.programId,
      requirements: entry.notes,
      checked: {
        date: '21.10.2026',
        sourceUrl: institutionLink(entry.sourceUrl, entry.institutionId, {
          fallbackToWebsite: false,
        }),
      },
    });

    // Existing general-row notes take precedence, even if the own row is checked.
    const bgu = page.institutions.find((institution) => institution.id === 'bgu')!;
    const own = getStaticCataloguePrograms().find((program) => program.id === entry.programId)!;
    const general = {
      ...page.program,
      institutionDetails: [
        {
          ...own.institutionDetails![0],
          institutionName: bgu.name,
          specificAdmissionNotes: entry.notes,
        },
      ],
    };
    const generalSources = await getPublicProgramRequirementSources({ ...page, program: general });
    expect(generalSources.bgu).toMatchObject({
      sourceProgramId: 'psychology',
      requirements: entry.notes,
      checked: undefined,
    });
  });

  it('reports checked-line coverage across the static indexable catalogue', async () => {
    const catalogue = await loadPublicCatalogue();
    const pages = { both: 0, dateOnly: 0, none: 0 };
    const blocks = { both: 0, dateOnly: 0, none: 0 };
    let indexablePages = 0;
    for (const program of catalogue.programs) {
      if (!(await isIndexableProgram(program.id, catalogue))) continue;
      indexablePages++;
      const page = (await getPublicProgramPageData(program.id))!;
      const sources = Object.values(await getPublicProgramRequirementSources(page));
      const category = sources.some((source) => source.checked?.sourceUrl)
        ? 'both'
        : sources.some((source) => source.checked)
          ? 'dateOnly'
          : 'none';
      pages[category]++;
      for (const source of sources) {
        blocks[source.checked?.sourceUrl ? 'both' : source.checked ? 'dateOnly' : 'none']++;
      }
    }
    // Page buckets are exclusive: any official-source line, otherwise any date, otherwise none.
    console.info('Requirements checked-line static coverage:', { indexablePages, pages, blocks });
    expect(pages.both + pages.dateOnly + pages.none).toBe(indexablePages);
    expect(pages.both).toBeGreaterThan(0);
  });
});

it('keeps one public Braude institution and sitemap entry while resolving legacy saved references', async () => {
  vi.mocked(listCataloguePrograms).mockResolvedValue({
    data: getStaticCataloguePrograms(),
    meta: {},
  });
  vi.mocked(listCatalogueInstitutions).mockResolvedValue({
    data: getStaticCatalogueInstitutions(),
    meta: {},
  });
  const catalogue = await loadPublicCatalogue();
  expect(
    catalogue.institutions.filter((i) => canonicalInstitutionId(i.id) === 'braude'),
  ).toHaveLength(1);
  expect(
    (await indexableInstitutionIds(catalogue)).filter(
      (id) => canonicalInstitutionId(id) === 'braude',
    ),
  ).toEqual(['braude']);
  for (const id of ['braude', 'ort_braude', 'mon_12220708942']) {
    expect((await getPublicInstitutionPageData(id))?.institution).toMatchObject({
      id: 'braude',
      region: 'north',
      domain: 'braude.ac.il',
    });
    expect((await getEnquiryTarget('braude_engineering', id))?.institution.id).toBe('braude');
  }
});

it('keeps Braude admission details when the programme uses the legacy Hebrew institution name', async () => {
  const program = getStaticCataloguePrograms().find((p) => p.id === 'braude_engineering')!;
  const notes = ['פרטי המסלול נשמרים'];
  const legacyProgram = {
    ...program,
    institutionDetails: [
      {
        ...program.institutionDetails![0],
        institutionName: 'המכללה האקדמית להנדסה בראודה',
        specificAdmissionNotes: notes,
      },
    ],
  };
  vi.mocked(listCataloguePrograms).mockResolvedValue({ data: [legacyProgram], meta: {} });
  vi.mocked(listCatalogueInstitutions).mockResolvedValue({
    data: getStaticCatalogueInstitutions(),
    meta: {},
  });
  const page = (await getPublicProgramPageData('braude_engineering'))!;
  expect((await getPublicProgramRequirementSources(page)).braude.requirements).toEqual(notes);
});

// QA captures: pr291-c21840a/braude-preview-programs.json and catalog-preview-institutions.json.
describe('Braude CS published-condition parity', () => {
  beforeEach(() => {
    vi.mocked(listCataloguePrograms).mockResolvedValue({
      data: [braudeCsFixture.program as CatalogueProgram],
      meta: {},
    });
    vi.mocked(listCatalogueInstitutions).mockResolvedValue({
      data: braudeCsFixture.institutions as CatalogueInstitution[],
      meta: {},
    });
  });
  it('QA block 1: mon_12220708942_cs programme page retains published CS conditions', async () => {
    const page = (await getPublicProgramPageData('mon_12220708942_cs'))!;
    const source = (await getPublicProgramRequirementSources(page)).braude;
    expect(source.requirements).toEqual(
      braudeCsFixture.program.institutionDetails[0].specificAdmissionNotes,
    );
    for (const floor of ['75', '600', '115', '580']) {
      expect(source.requirements.join(' ')).toContain(floor);
    }
    expect(source.officialUrl).toBe(
      'https://w3.braude.ac.il/intrested/?utm_source=myway&utm_medium=referral',
    );
    expect(source.checked).toEqual({
      date: '21.10.2026',
      sourceUrl: 'https://w3.braude.ac.il/intrested/?utm_source=myway&utm_medium=referral',
    });
    expect(page.institutionProgramPaths.braude).toBe('/institutions/braude');
  });
  it('QA block 2: legacy mon_12220708942 institution retains its CS programme card and production link', async () => {
    const page = (await getPublicInstitutionPageData('mon_12220708942'))!;
    const cs = page.programs.find((program) => program.id === 'mon_12220708942_cs');
    expect(cs).toBeDefined();
    expect(cs?.isListed).toBe(true);
    // ProgramCards uses this exact programme-id URL on the institution page.
    expect(cs && `/programs/${encodeURIComponent(cs.id)}`).toBe('/programs/mon_12220708942_cs');
  });
});
