import { createHash } from 'node:crypto';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { getStaticCataloguePrograms, getStaticCatalogueInstitutions } from '@/lib/catalogueStatic';
import { getPublicProgramPageData } from '@/lib/publicCataloguePages';
import { buildProgramMetadata } from './metadata';
import { programLd, programBreadcrumbLd } from './jsonLd';
import ProgramPage from '@/app/programs/[programId]/page';

vi.mock('server-only', () => ({}));
vi.mock('@/components/WayPageShell', () => ({
  default: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock('@/server/catalogue/queries', () => ({
  listCataloguePrograms: async () => ({ data: getStaticCataloguePrograms(), meta: {} }),
  listCatalogueInstitutions: async () => ({ data: getStaticCatalogueInstitutions(), meta: {} }),
}));

// Metadata identities and JSON-LD hashes are preserved from main (a4d84ae).
// Provider catalogues include the three sourced art routes added in #485.
// Unsupported calculator descriptions now state the available admissions information.
const expectedShareImage = {
  url: '/opengraph-image.png',
  type: 'image/png',
  width: 1200,
  height: 630,
  alt: 'MyWay — הדרך ללימודים שלכם מתחילה כאן.',
};

const unchangedPrograms = [
  {
    id: 'bgu_psychology',
    structuredDataSha256: '8da45c4094e25d7c3965d957c7d9c187084cf16921806ed05f2c63728972546c',
    name: 'פסיכולוגיה',
    title: 'פסיכולוגיה – אוניברסיטת בן-גוריון בנגב: תנאי קבלה',
    description:
      'פסיכולוגיה באוניברסיטת בן-גוריון בנגב: תנאי קבלה ובדיקת סיכויי קבלה בחינם ב-MyWay. התנאים המחייבים באתר המוסד.',
    providers: [
      {
        id: 'bgu',
        name: 'אוניברסיטת בן-גוריון בנגב',
      },
    ],
    breadcrumbNames: ['בית', 'מוסדות לימוד', 'אוניברסיטת בן-גוריון בנגב', 'פסיכולוגיה'],
  },
  {
    id: 'tau_cs',
    structuredDataSha256: 'ea1359ab48700e089aa71b8cd241c2a128f045f4dcb7178db501acf3491f864f',
    name: 'מדעי המחשב',
    title: 'מדעי המחשב – אוניברסיטת תל אביב: תנאי קבלה',
    description:
      'מדעי המחשב באוניברסיטת תל אביב: תנאי קבלה ובדיקת סיכויי קבלה בחינם ב-MyWay. התנאים המחייבים באתר המוסד.',
    providers: [
      {
        id: 'tau',
        name: 'אוניברסיטת תל אביב',
      },
    ],
    breadcrumbNames: ['בית', 'מוסדות לימוד', 'אוניברסיטת תל אביב', 'מדעי המחשב'],
  },
  {
    id: 'nursing',
    // Ono's provider catalogue links to ono_business once, without a generic business duplicate.
    // Haifa's nested provider OfferCatalog also includes haifa_fashion added in #614.
    structuredDataSha256: '7e256d19c0b5c4c4515a3de4ed7011ea1884e1c00ad3709a98d8023da6f94727',
    name: 'סיעוד',
    title: 'לימודי סיעוד: תנאי קבלה וסיכויי קבלה',
    description:
      'סיעוד ב-7 מוסדות לימוד: תנאי קבלה ובדיקת סיכויי קבלה בחינם ב-MyWay. התנאים המחייבים באתר המוסד.',
    providers: [
      {
        id: 'tau',
        name: 'אוניברסיטת תל אביב',
      },
      {
        id: 'huji',
        name: 'האוניברסיטה העברית בירושלים',
      },
      {
        id: 'bgu',
        name: 'אוניברסיטת בן-גוריון בנגב',
      },
      {
        id: 'haifa',
        name: 'אוניברסיטת חיפה',
      },
      {
        id: 'ariel',
        name: 'אוניברסיטת אריאל',
      },
      {
        id: 'mta',
        name: 'המכללה האקדמית תל-אביב-יפו',
      },
      {
        id: 'ono',
        name: 'המכללה האקדמית אונו',
      },
    ],
    breadcrumbNames: ['בית', 'מוסדות לימוד', 'סיעוד'],
  },
  {
    id: 'tlvyaffo_cs',
    structuredDataSha256: 'edcf2a353612fced9f1e8675f1dfeb965c7000e8d6b55d4812a70663d52d1d56',
    name: 'מדעי המחשב',
    title: 'מדעי המחשב – המכללה האקדמית תל-אביב-יפו: תנאי קבלה',
    description:
      'מדעי המחשב במכללה האקדמית תל-אביב-יפו: תנאי קבלה ופרטים על הלימודים ב-MyWay. התנאים המחייבים באתר המוסד.',
    providers: [
      {
        id: 'mta',
        name: 'המכללה האקדמית תל-אביב-יפו',
      },
    ],
    breadcrumbNames: ['בית', 'מוסדות לימוד', 'המכללה האקדמית תל-אביב-יפו', 'מדעי המחשב'],
  },
  {
    id: 'colmgmt_business',
    structuredDataSha256: '1c8f153e91cd5124d44b2ac5d379025e82de08edfc8483578fe434f287979c67',
    name: 'מנהל עסקים',
    title: 'מנהל עסקים – מכללת ניהול – לימודים אקדמיים: תנאי קבלה',
    description:
      'מנהל עסקים במכללת ניהול – לימודים אקדמיים: תנאי קבלה ופרטים על הלימודים ב-MyWay. התנאים המחייבים באתר המוסד.',
    providers: [
      {
        id: 'colman',
        name: 'מכללת ניהול – לימודים אקדמיים',
      },
    ],
    breadcrumbNames: ['בית', 'מוסדות לימוד', 'מכללת ניהול – לימודים אקדמיים', 'מנהל עסקים'],
  },
  {
    id: 'colmgmt_law',
    structuredDataSha256: 'cd7b8253c7da8e582a88308253af83fa4d1c38845b7e4624a53355fff32e6498',
    name: 'משפטים',
    title: 'משפטים – מכללת ניהול – לימודים אקדמיים: תנאי קבלה',
    description:
      'משפטים במכללת ניהול – לימודים אקדמיים: תנאי קבלה ופרטים על הלימודים ב-MyWay. התנאים המחייבים באתר המוסד.',
    providers: [
      {
        id: 'colman',
        name: 'מכללת ניהול – לימודים אקדמיים',
      },
    ],
    breadcrumbNames: ['בית', 'מוסדות לימוד', 'מכללת ניהול – לימודים אקדמיים', 'משפטים'],
  },
];

describe('program institution attribution', () => {
  it.each(unchangedPrograms)('preserves canonical output for $id', async (expected) => {
    const page = (await getPublicProgramPageData(expected.id))!;
    expect(await buildProgramMetadata(expected.id)).toEqual({
      title: expected.title,
      description: expected.description,
      alternates: { canonical: `/programs/${expected.id}` },
      openGraph: {
        title: expected.title,
        description: expected.description,
        url: `/programs/${expected.id}`,
        type: 'website',
        locale: 'he_IL',
        siteName: 'MyWay',
        images: [expectedShareImage],
      },
      twitter: { card: 'summary_large_image', images: [expectedShareImage] },
    });
    const ld = await programLd(page);
    // Freeze the complete JSON-LD, including nested provider catalogues.
    expect(
      createHash('sha256')
        .update(JSON.stringify({ ld, breadcrumb: programBreadcrumbLd(page) }))
        .digest('hex'),
    ).toBe(expected.structuredDataSha256);
    expect(ld.name).toBe(expected.name);
    expect(ld.provider.map(({ name }) => name)).toEqual(expected.providers.map(({ name }) => name));
    expect(ld.url).toBe(`https://findmyway.co.il/programs/${expected.id}`);
    expect(programBreadcrumbLd(page).itemListElement.map(({ name }) => name)).toEqual(
      expected.breadcrumbNames,
    );
    const markup = renderToStaticMarkup(
      await ProgramPage({ params: Promise.resolve({ programId: expected.id }) }),
    );
    expect(markup.match(/<h1[^>]*>(.*?)<\/h1>/)?.[1]).toBe(expected.name);
    if (expected.id === 'nursing') {
      expect(page.isGeneral).toBe(true);
      expect(page.program.institutionId).toBeUndefined();
      const ono = ld.provider.find((provider) => provider.name === 'המכללה האקדמית אונו');
      expect(ono?.hasOfferCatalog.itemListElement).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            name: 'מדעי ההתנהגות (B.A.)',
            url: 'https://findmyway.co.il/programs/ono_psychology',
          }),
        ]),
      );
      const haifa = ld.provider.find((provider) => provider.name === 'אוניברסיטת חיפה');
      expect(haifa?.hasOfferCatalog.itemListElement).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            url: 'https://findmyway.co.il/programs/haifa_fashion',
          }),
        ]),
      );
      const withoutHaifaFashion = {
        ...ld,
        provider: ld.provider.map((provider) => {
          if (provider.name !== 'אוניברסיטת חיפה') return provider;
          const items = provider.hasOfferCatalog.itemListElement
            .filter((item) => item.url !== 'https://findmyway.co.il/programs/haifa_fashion')
            .map((item, index) => ({ ...item, position: index + 1 }));
          return {
            ...provider,
            hasOfferCatalog: {
              ...provider.hasOfferCatalog,
              numberOfItems: items.length,
              itemListElement: items,
            },
          };
        }),
      };
      expect(
        createHash('sha256')
          .update(
            JSON.stringify({ ld: withoutHaifaFashion, breadcrumb: programBreadcrumbLd(page) }),
          )
          .digest('hex'),
      ).toBe('f1ea8e09775716864fafab1d096461467c10b1a4452ba18547d9cb91d8ffc5e1');
    }
  });

  it.each([
    {
      id: 'haifa_engineering',
      institution: 'אוניברסיטת חיפה',
      location: 'באוניברסיטת חיפה',
      token: 'אוניברסיטת חיפה',
    },
    {
      id: 'technion_engineering',
      institution: 'הטכניון – מכון טכנולוגי לישראל',
      location: 'בטכניון – מכון טכנולוגי לישראל',
      token: 'טכניון',
    },
    {
      id: 'huji_engineering',
      institution: 'האוניברסיטה העברית בירושלים',
      location: 'באוניברסיטה העברית בירושלים',
      token: 'אוניברסיטה העברית בירושלים',
    },
  ])(
    'names the provider once for $id without changing canonical',
    async ({ id, institution, location, token }) => {
      const page = (await getPublicProgramPageData(id))!;
      const title = `הנדסה וטכנולוגיה – ${institution}${id === 'haifa_engineering' ? ': תנאי קבלה' : ''}`;
      const description = `הנדסה וטכנולוגיה ${location}: תנאי קבלה ופרטים על הלימודים ב-MyWay. התנאים המחייבים באתר המוסד.`;
      const metadata = await buildProgramMetadata(id);
      expect(metadata).toMatchObject({
        title,
        description,
        openGraph: { title, description, url: `/programs/${id}` },
        alternates: { canonical: `/programs/${id}` },
      });
      for (const text of [title, description]) expect(text.split(token)).toHaveLength(2);
      const ld = await programLd(page);
      expect(ld.name).toBe('הנדסה וטכנולוגיה');
      expect(ld.provider.map(({ name }) => name)).toEqual([institution]);
      expect([ld.name, ld.provider[0].name].join(' ').split(token)).toHaveLength(2);
      expect(ld.url).toBe(`https://findmyway.co.il/programs/${id}`);
      const breadcrumbs = programBreadcrumbLd(page).itemListElement;
      expect(breadcrumbs.map(({ name }) => name)).toEqual([
        'בית',
        'מוסדות לימוד',
        institution,
        'הנדסה וטכנולוגיה',
      ]);
      expect(
        breadcrumbs
          .map(({ name }) => name)
          .join(' ')
          .split(token),
      ).toHaveLength(2);
      expect(breadcrumbs.at(-1)?.item).toBe(ld.url);
    },
  );

  it.each([
    ['mta_cs', 'מדעי המחשב – המכללה האקדמית תל-אביב-יפו: תנאי קבלה'],
    ['colman_law', 'משפטים – מכללת ניהול – לימודים אקדמיים: תנאי קבלה'],
    ['colman_business', 'מנהל עסקים – מכללת ניהול – לימודים אקדמיים: תנאי קבלה'],
  ])('uses the keeper title for alias %s', async (id, title) => {
    expect((await buildProgramMetadata(id)).title).toBe(title);
  });
});
