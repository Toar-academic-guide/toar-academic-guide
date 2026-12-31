import { beforeEach, describe, expect, it, vi } from 'vitest';
import { withBet } from '@/lib/hebrew';
import type { Metadata } from 'next';
import { getStaticCatalogueInstitutions, getStaticCataloguePrograms } from '@/lib/catalogueStatic';
import { listCatalogueInstitutions, listCataloguePrograms } from '@/server/catalogue/queries';
import { getPublicProgramPageData, loadPublicCatalogue } from '@/lib/publicCataloguePages';
import { institutionProgramName } from '@/lib/institutionProgramName';
import { buildSubjectHubs } from '@/lib/publicCatalogueLinks';
import { generateMetadata } from '@/app/programs/[programId]/page';
import { buildInstitutionMetadata, buildProgramMetadata } from './metadata';
import { canonicalProgramId, PROGRAM_CANONICAL_ALIASES } from './programAliases';
import { indexableInstitutionIds, indexableProgramIds } from './indexability';

vi.mock('server-only', () => ({}));
vi.mock('@/server/catalogue/queries', () => ({
  listCataloguePrograms: vi.fn(),
  listCatalogueInstitutions: vi.fn(),
}));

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

function assertLimits(metadata: Metadata, canonical: string) {
  expect(typeof metadata.title).toBe('string');
  const approvedMedicineTitle =
    canonical === '/programs/medicine' &&
    metadata.title === 'לימודי רפואה: כמה פסיכומטרי צריך, תנאי קבלה והרשמה תשפ״ח';
  const approvedColmgmtInfosystemsTitle =
    canonical === '/programs/colmgmt_infosystems' &&
    metadata.title === 'ניהול ומערכות מידע – המסלול האקדמי המכללה למינהל: תנאי קבלה';
  const approvedSpecialEarlyChildhoodTitle =
    canonical === '/programs/special_early_childhood' &&
    metadata.title === 'חינוך מיוחד בגיל הרך: תואר B.Ed. ותנאי קבלה בלי פסיכומטרי';
  const maxTitleLength = approvedColmgmtInfosystemsTitle
    ? 67
    : approvedSpecialEarlyChildhoodTitle
      ? 65
      : approvedMedicineTitle
        ? 64
        : 62;
  expect(`${metadata.title} | MyWay`.length).toBeLessThanOrEqual(maxTitleLength);
  expect(metadata.description).toBeTruthy();
  expect(metadata.description!.length).toBeLessThanOrEqual(160);
  const economicsComparison =
    canonical === '/programs/economics' &&
    metadata.title === 'לימודי כלכלה 2027: תנאי קבלה, סכם והשוואה בין מוסדות';
  const politicalScienceComparison =
    canonical === '/programs/political_science' &&
    metadata.title === 'לימודי מדע המדינה וממשל: תנאי קבלה וסיכויי קבלה';
  const approvedInfoSystemsSekhemDescription =
    (canonical === '/programs/information_systems' &&
      metadata.description ===
        'השוו תנאי קבלה ללימודי מערכות מידע באוניברסיטת חיפה, במכללה למינהל ובאחוה — סכם, בגרות בלבד ומתמטיקה — ובדקו את הסיכויים שלכם בחינם.') ||
    (canonical === '/programs/haifa_infosystems' &&
      metadata.description ===
        'תנאי קבלה למערכות מידע באוניברסיטת חיפה: סכם 680 לפחות, דרישות מתמטיקה ומסלול אופק. בדקו את הסיכויים שלכם בחינם ב-MyWay.') ||
    (canonical === '/programs/achva_information_systems' &&
      metadata.description ===
        'תנאי קבלה למערכות מידע (B.Sc.) במכללה האקדמית אחוה: פסיכומטרי או סכם 550 לפחות, או בגרות 90 לפחות עם מתמטיקה. בדקו את הסיכויים שלכם בחינם ב-MyWay.');
  const approvedCivilSekhemDescription =
    (canonical === '/programs/civil' &&
      metadata.description ===
        'השוו תנאי קבלה ללימודי הנדסה אזרחית והנדסת בניין בטכניון, באריאל, בבן־גוריון וב־SCE — סכם, בגרות, מתמטיקה ופיזיקה — ובדקו את הסיכויים שלכם בחינם.') ||
    (canonical === '/programs/technion_civil' &&
      metadata.description ===
        'תנאי קבלה להנדסה אזרחית וסביבתית בטכניון: סכם 88 במסלול הרגיל ומסלול בגרות מצוינת ללא פסיכומטרי לסמסטר א׳ תשפ״ז. בדקו את הסיכויים שלכם בחינם ב-MyWay.');
  const approvedArchitectureSekhemDescription =
    canonical === '/programs/architecture' &&
    metadata.description ===
      'איפה לומדים אדריכלות ומה צריך כדי להתקבל: סכם, פסיכומטרי, מבחני מיון ומועדים בתל אביב, בטכניון, באריאל, בחיפה, בסמי שמעון ובבצלאל.';
  for (const text of [metadata.title, metadata.description]) {
    if (canonical.startsWith('/institutions/')) {
      expect(text).not.toMatch(/מצרף|composite/i);
    } else {
      expect(text).not.toMatch(/מתואם|מצרף|composite/i);
      if (economicsComparison) {
        expect(text).toMatch(/סכם/);
      } else if (canonical === '/programs/industrial' && text === metadata.description) {
        expect(text).toMatch(/^הנדסת תעשייה וניהול ב-8 מוסדות לימוד: סכם וסף קבלה,/);
      } else if (
        (approvedInfoSystemsSekhemDescription ||
          approvedCivilSekhemDescription ||
          approvedArchitectureSekhemDescription) &&
        text === metadata.description
      ) {
        expect(text).toMatch(/סכם/);
      } else {
        expect(text).not.toMatch(/סכם/);
      }
    }
    expect(text).not.toMatch(/\.\.\.|…|\s[-–:,]$/);
  }
  expect(metadata.alternates).toEqual({ canonical });
  expect(metadata.openGraph).toMatchObject({
    title:
      economicsComparison || politicalScienceComparison || approvedArchitectureSekhemDescription
        ? `${metadata.title} | MyWay`
        : metadata.title,
    description: metadata.description,
    url: canonical,
  });
}

describe('admission search templates', () => {
  it('keeps a share image on institution, subject and programme pages', async () => {
    const institution = await buildInstitutionMetadata('bgu');
    expect(institution.openGraph?.images).toMatchObject([{ url: '/institutions/opengraph-image' }]);
    for (const programId of ['law', 'tau_cs']) {
      const metadata = await generateMetadata({ params: Promise.resolve({ programId }) });
      expect(metadata.openGraph?.images).toMatchObject([{ url: '/opengraph-image.png' }]);
    }
  });

  it('keeps the institution on every indexable programme and alias whenever a provider variant fits', async () => {
    const programs = getStaticCataloguePrograms();
    const aliases = Object.entries(PROGRAM_CANONICAL_ALIASES).flatMap(([alias, keeper]) => {
      const program = programs.find((item) => item.id === keeper);
      return program && !programs.some((item) => item.id === alias)
        ? [{ ...program, id: alias }]
        : [];
    });
    vi.mocked(listCataloguePrograms).mockResolvedValue({
      data: [...programs, ...aliases],
      meta: {},
    });
    const catalogue = await loadPublicCatalogue();
    const programIds = await indexableProgramIds(catalogue);
    const ids = [
      ...programIds,
      ...Object.entries(PROGRAM_CANONICAL_ALIASES)
        .filter(([, keeper]) => programIds.includes(keeper))
        .map(([alias]) => alias),
    ];
    // The full names plus the admissions phrase exceed the branded title limit.
    const shortNames: Partial<Record<string, string>> = {
      hit_industrial_eng: 'המכון הטכנולוגי חולון',
      shenkar_industrial_eng: 'שנקר',
      sce_industrial_eng: 'סמי שמעון (SCE)',
    };
    for (const id of ids) {
      const data = (await getPublicProgramPageData(canonicalProgramId(id)))!;
      if (data.isGeneral || data.institutions.length !== 1) continue;
      const institution = data.institutions[0];
      const name = institutionProgramName(data.program, institution);
      const shortName = shortNames[id];
      if (shortName) {
        const metadata = await buildProgramMetadata(id);
        expect(metadata.title).toBe(`${name} – ${shortName}: תנאי קבלה`);
        expect(metadata.description).toContain(withBet(institution.name));
        expect(`${metadata.title} | MyWay`.length, id).toBeLessThanOrEqual(62);
        continue;
      }
      const variants = ['תנאי קבלה וסיכויי קבלה', 'תנאי קבלה', 'סיכויי קבלה', ''].map(
        (phrase) => `${name} – ${institution.name}${phrase ? `: ${phrase}` : ''} | MyWay`,
      );
      if (!variants.some((title) => title.length <= 62)) continue;
      const metadata = await buildProgramMetadata(id);
      const approvedTechnionCivilTitle =
        id === 'technion_civil' && metadata.title === 'הנדסה אזרחית וסביבתית – הטכניון: תנאי קבלה';
      if (!approvedTechnionCivilTitle) {
        expect(String(metadata.title), id).toContain(institution.name);
      }
      const approvedColmgmtInfosystemsTitle =
        id === 'colmgmt_infosystems' &&
        metadata.title === 'ניהול ומערכות מידע – המסלול האקדמי המכללה למינהל: תנאי קבלה';
      expect(`${metadata.title} | MyWay`.length, id).toBeLessThanOrEqual(
        approvedColmgmtInfosystemsTitle ? 67 : 62,
      );
    }
  }, 60_000);

  it('keeps both phrases and the provider on the 61-character biology title', async () => {
    const metadata = await buildProgramMetadata('tau_biology');
    expect(`${metadata.title} | MyWay`).toBe(
      'ביולוגיה – אוניברסיטת תל אביב: תנאי קבלה וסיכויי קבלה | MyWay',
    );
    expect(`${metadata.title} | MyWay`).toHaveLength(61);
    assertLimits(metadata, '/programs/tau_biology');
  });

  it('includes the full provider and both phrases at exactly 62 rendered characters', async () => {
    vi.mocked(listCataloguePrograms).mockResolvedValue({
      data: getStaticCataloguePrograms().map((program) =>
        program.id === 'tau_law' ? { ...program, name: 'אמנות במה' } : program,
      ),
      meta: {},
    });
    const metadata = await buildProgramMetadata('tau_law');
    expect(`${metadata.title} | MyWay`).toBe(
      'אמנות במה – אוניברסיטת תל אביב: תנאי קבלה וסיכויי קבלה | MyWay',
    );
    expect(`${metadata.title} | MyWay`).toHaveLength(62);
    assertLimits(metadata, '/programs/tau_law');
  });

  it('retains the fallback for the 63-character full computer-science title', async () => {
    const fullTitle = 'מדעי המחשב – אוניברסיטת תל אביב: תנאי קבלה וסיכויי קבלה | MyWay';
    expect(fullTitle).toHaveLength(63);
    const metadata = await buildProgramMetadata('tau_cs');
    expect(`${metadata.title} | MyWay`).toBe('מדעי המחשב – אוניברסיטת תל אביב: תנאי קבלה | MyWay');
    assertLimits(metadata, '/programs/tau_cs');
  });

  it('includes program, provider and both search phrases when they fit', async () => {
    const metadata = await buildProgramMetadata('tau_law');
    for (const phrase of ['משפטים', 'אוניברסיטת תל אביב', 'תנאי קבלה', 'סיכויי קבלה']) {
      expect(metadata.title).toContain(phrase);
    }
    assertLimits(metadata, '/programs/tau_law');
  });

  it('includes the institution and the supported calculator', async () => {
    const metadata = await buildInstitutionMetadata('tau');
    for (const phrase of ['אוניברסיטת תל אביב', 'תנאי קבלה', 'מחשבון סכם 2027']) {
      expect(metadata.title).toContain(phrase);
    }
    assertLimits(metadata, '/institutions/tau');
  });

  it('mentions admission chances for supported general programs but not generated hubs', async () => {
    const catalogue = await loadPublicCatalogue();
    const generated = buildSubjectHubs(catalogue).publishedHubs.find(
      (hub) => !catalogue.programs.some((program) => program.id === hub.id) && hub.name.length < 20,
    )!;
    expect(generated).toBeDefined();
    const supported = await generateMetadata({ params: Promise.resolve({ programId: 'cs' }) });
    expect(supported.title).toContain('תנאי קבלה');
    expect(supported.title).toContain('סיכויי קבלה');
    assertLimits(supported, '/programs/cs');

    const hub = await generateMetadata({ params: Promise.resolve({ programId: generated.id }) });
    expect(hub.title).toContain('תנאי קבלה');
    expect(hub.title).not.toContain('סיכויי קבלה');
    assertLimits(hub, `/programs/${encodeURIComponent(generated.id)}`);
  });

  it('shortens a long provider while retaining a unique program title', async () => {
    const institutions = getStaticCatalogueInstitutions().map((institution) =>
      institution.id === 'tau'
        ? { ...institution, name: 'אוניברסיטת תל אביב ללימודים מתקדמים ולמחקר במדעים ובאמנויות' }
        : institution,
    );
    vi.mocked(listCatalogueInstitutions).mockResolvedValue({ data: institutions, meta: {} });
    const metadata = await buildProgramMetadata('tau_cs');
    expect(metadata.title).toContain('מדעי המחשב');
    expect(metadata.title).not.toContain(
      institutions.find((institution) => institution.id === 'tau')!.name,
    );
    expect(metadata.title).not.toBe((await buildProgramMetadata('bgu_cs')).title);
    assertLimits(metadata, '/programs/tau_cs');
  });

  it('shortens an overlong program name at a word boundary', async () => {
    const original = getStaticCataloguePrograms().find((program) => program.id === 'tau_law')!;
    const name = 'לימודי משפטים ומדיניות ציבורית בינלאומית במסגרת לימודים משולבים עם מחקר מתקדם';
    vi.mocked(listCataloguePrograms).mockResolvedValue({
      data: [
        ...getStaticCataloguePrograms().filter((program) => program.id !== original.id),
        { ...original, name },
      ],
      meta: {},
    });
    const metadata = await buildProgramMetadata(original.id);
    expect(metadata.title).toMatch(/^לימודי משפטים/);
    const titleName = String(metadata.title).split(/[:–]/)[0].trim();
    expect(name === titleName || name.startsWith(`${titleName} `)).toBe(true);
    assertLimits(metadata, '/programs/tau_law');
  });

  it('shortens an overlong institution name at a word boundary', async () => {
    const name = 'המכללה האקדמית ללימודים מתקדמים בתחומי המדעים והאמנויות והמחקר הבינלאומי';
    vi.mocked(listCatalogueInstitutions).mockResolvedValue({
      data: getStaticCatalogueInstitutions().map((institution) =>
        institution.id === 'tau' ? { ...institution, name } : institution,
      ),
      meta: {},
    });
    const metadata = await buildInstitutionMetadata('tau');
    expect(metadata.title).toMatch(/^המכללה האקדמית/);
    expect(name.startsWith(`${String(metadata.title).split(':')[0]} `)).toBe(true);
    assertLimits(metadata, '/institutions/tau');
  });

  it('keeps metadata safe, bounded and canonical across the entire catalogue and generated hubs', async () => {
    const catalogue = await loadPublicCatalogue();
    for (const { id } of catalogue.programs) {
      assertLimits(
        await buildProgramMetadata(id),
        `/programs/${encodeURIComponent(canonicalProgramId(id))}`,
      );
    }
    for (const { id } of catalogue.institutions) {
      assertLimits(await buildInstitutionMetadata(id), `/institutions/${encodeURIComponent(id)}`);
    }
    for (const { id } of buildSubjectHubs(catalogue).publishedHubs) {
      assertLimits(
        await generateMetadata({ params: Promise.resolve({ programId: id }) }),
        `/programs/${encodeURIComponent(id)}`,
      );
    }
  }, 60_000);

  it('keeps final titles and descriptions unique after shortening, including generated hubs', async () => {
    const catalogue = await loadPublicCatalogue();
    const programIds = await indexableProgramIds(catalogue);
    const institutionIds = await indexableInstitutionIds(catalogue);
    const generated = buildSubjectHubs(catalogue).publishedHubs.filter(
      (hub) => !catalogue.programs.some((program) => program.id === hub.id),
    );
    const metadata = [
      ...(await Promise.all(programIds.map(buildProgramMetadata))),
      ...(await Promise.all(institutionIds.map(buildInstitutionMetadata))),
      ...(await Promise.all(
        generated.map(({ id }) => generateMetadata({ params: Promise.resolve({ programId: id }) })),
      )),
    ];
    const titles = metadata.map((item) => `${item.title} | MyWay`);
    expect(new Set(titles).size).toBe(titles.length);
    const descriptions = metadata.map((item) => item.description);
    expect(new Set(descriptions).size).toBe(descriptions.length);
  }, 60_000);
});
