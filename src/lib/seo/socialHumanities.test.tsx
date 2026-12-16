import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import ProgramPage, { generateMetadata } from '@/app/programs/[programId]/page';
import { getStaticCatalogueInstitutions, getStaticCataloguePrograms } from '@/lib/catalogueStatic';
import { listCataloguePrograms } from '@/server/catalogue/queries';
import type { CatalogueProgram } from '@/types/catalogue';

vi.mock('server-only', () => ({}));
vi.mock('@/components/WayPageShell', () => ({
  default: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock('@/server/catalogue/queries', () => ({
  listCataloguePrograms: vi.fn(),
  listCatalogueInstitutions: async () => ({ data: getStaticCatalogueInstitutions(), meta: {} }),
}));

const props = { params: Promise.resolve({ programId: 'social_humanities' }) };
const programs = getStaticCataloguePrograms();
const achva = programs.find(({ id }) => id === 'achva_social_humanities')!;

async function renderHub(rows: CatalogueProgram[]) {
  vi.mocked(listCataloguePrograms).mockResolvedValue({ data: rows, meta: {} });
  const html = renderToStaticMarkup(await ProgramPage(props));
  const metadata = await generateMetadata(props);
  expect(metadata.openGraph).toMatchObject({
    title: metadata.title,
    description: metadata.description,
  });
  return { html, metadata };
}

describe('multidisciplinary BA subject hub', () => {
  it('renders only the listed Achva card, the approved answer and matching ItemList', async () => {
    const { html, metadata } = await renderHub(programs);
    expect(metadata.title).toBe('תואר רב תחומי (B.A.) — תנאי קבלה ומוסדות');
    expect(metadata.description).toBe(
      'תואר רב תחומי (B.A.) במדעי החברה והרוח: תנאי קבלה במכללה האקדמית אחוה, ממוצע בגרות בלי פסיכומטרי ובדיקת סיכויי קבלה בחינם ב-MyWay.',
    );
    const text = html.replace(/<[^>]+>/g, '');
    expect(text).toContain('תואר רב תחומי במדעי החברה והרוח (B.A.)');
    expect(text).toContain(
      'תואר רב תחומי (B.A.) מאפשר לכם ללמוד כמה תחומים במדעי הרוח והחברה ולא רק חוג אחד, ולבחור בעצמכם את השילוב שמתאים לתחומי העניין שלכם. לכל מוסד יש תנאי קבלה משלו, ויש מסלולי קבלה על סמך ממוצע בגרות, בלי פסיכומטרי. בטבלה תמצאו לכל מוסד את הסכם או ציון ההתאמה, את ממוצע הבגרות הנדרש ואת המסלולים האחרים.',
    );
    expect(html.match(/<tr\b/g)).toHaveLength(2);
    expect(html).toContain('href="/programs/achva_social_humanities"');
    expect(text).toContain('סכם או פסיכומטרי 400');
    expect(text).toContain('ממוצע בגרות 75 לפחות עם 4 יחידות באנגלית');
    expect(html.match(/<tbody.*?<\/tbody>/)?.[0]).toContain('מכינה קדם־אקדמית');
    expect(html).not.toMatch(/FAQPage|Course|מקור|באתר המכללה|נבדק|שאלות נפוצות/);
    const graph = JSON.parse(
      html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)![1],
    )['@graph'];
    expect(graph).toEqual([
      {
        '@type': 'ItemList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: achva.institution,
            url: 'https://findmyway.co.il/programs/achva_social_humanities',
          },
        ],
      },
    ]);
    for (const path of [
      '/without-psychometric',
      '/programs/prep',
      '/programs/sociology',
      '/programs/political_science',
      '/programs/general_academic',
      '/calculator',
    ]) {
      expect(html).toContain(`href="${path}"`);
    }
  });

  it('uses the actual card notes and gates the approved three and five institution descriptions on membership', async () => {
    function card(
      id: 'tau' | 'haifa' | 'bgu' | 'huji',
      admissionRequirements: string[] = [],
    ): CatalogueProgram {
      const institution = getStaticCatalogueInstitutions().find((item) => item.id === id)!;
      return {
        ...achva,
        id: id + '_social_humanities',
        institutionId: id,
        institution: institution.name,
        linkedInstitutionIds: [id],
        name: institution.name,
        institutionDetails: [],
        admissionRequirements,
      };
    }
    const three = [
      ...programs,
      card('tau', ['ציון התאמה 500 לפחות; פסיכומטרי (כללי) 450 ומעלה', 'ממוצע בגרות 102 ומעלה']),
      card('haifa', ['סכם 500 ומעלה (טווח המתנה 450–499)']),
    ];
    const { html, metadata } = await renderHub(three);
    expect(metadata.description).toBe(
      'תואר רב תחומי (B.A.) ב-3 מוסדות: תנאי קבלה באוניברסיטאות תל אביב וחיפה ובמכללה האקדמית אחוה, מסלולים בלי פסיכומטרי ובדיקת סיכויי קבלה בחינם ב-MyWay.',
    );
    expect(html.match(/<tr\b/g)).toHaveLength(4);
    expect(html).toContain('ציון התאמה 500 לפחות; פסיכומטרי (כללי) 450 ומעלה');
    expect(html).toContain('ממוצע בגרות 102 ומעלה');
    expect(html).toContain('<bdi dir="ltr">450–499</bdi>');
    const five = await renderHub([...three, card('bgu'), card('huji')]);
    expect(five.metadata.description).toBe(
      'תואר רב תחומי (B.A.) ב-5 מוסדות: תנאי קבלה באוניברסיטאות תל אביב, חיפה, בן-גוריון והעברית ובמכללה האקדמית אחוה, מסלולים בלי פסיכומטרי ובדיקה חינמית ב-MyWay.',
    );
    const partial = await renderHub([...programs, card('bgu'), card('huji')]);
    expect(partial.metadata.description).toContain('ב-3 מוסדות');
    expect(partial.metadata.description).not.toMatch(/תל אביב|חיפה/);
  });
});
