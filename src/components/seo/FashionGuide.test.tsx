// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import FashionGuide from './FashionGuide';
import { applyFashionCopy, getFashionFaq, getFashionTableRows } from '@/data/fashionGuide';
import { getStaticCataloguePrograms } from '@/lib/catalogueStatic';
import ProgramPage, { generateMetadata } from '@/app/programs/[programId]/page';
import { buildCatalogueSeed } from '@/db/seeds/catalogueSeed';
import type {
  AdmissionRequirementRow,
  InstitutionRow,
  ProgramInstitutionRow,
  ProgramRow,
} from '@/db/types';
import { serializeProgramRow } from '@/server/catalogue/serializers';

vi.mock('server-only', () => ({}));
vi.mock('@/components/WayPageShell', () => ({
  default: ({ children }: { children: React.ReactNode }) => children,
}));

afterEach(() => {
  vi.useRealTimers();
});

describe('FashionGuide and fashion programme pages (#614)', () => {
  it('renders the /programs/fashion hub copy, empty cells, links, and matching JSON-LD before 20.1.2027', () => {
    const before = new Date('2026-12-29T10:00:00Z');
    render(<FashionGuide now={before} />);

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('לימודי עיצוב אופנה');
    expect(
      screen.getByRole('heading', { level: 2, name: 'איך מתקבלים ללימודי עיצוב אופנה?' }),
    ).toBeTruthy();
    const answerText = screen
      .getByRole('heading', { level: 2, name: 'איך מתקבלים ללימודי עיצוב אופנה?' })
      .nextElementSibling?.textContent?.trim();
    expect(answerText).toBe(
      'רוצים ללמוד עיצוב אופנה? הקבלה נשענת על תיק עבודות, מיונים וראיון, ובחלק מהמסלולים אפשר להתקבל ללא פסיכומטרי על סמך תעודת בגרות. כאן מחכים לכם שלבי המיון, משך הלימודים ומועדי תשפ״ח במקום אחד, כדי שתשוו בין המסלולים, תתכוננו נכון ותגיעו מוכנים לכל שלב. בדקו עכשיו את סיכויי הקבלה שלכם.',
    );
    expect(answerText).not.toMatch(/שנקר|בצלאל|חיפה/);
    expect(screen.getByRole('link', { name: 'סיכויי הקבלה שלכם' }).getAttribute('href')).toBe(
      '/calculator',
    );
    expect(screen.queryByRole('link', { name: 'איך מחשבון סיכויי הקבלה עובד' })).toBeNull();

    const rows = screen.getAllByRole('row').slice(1);
    expect(rows).toHaveLength(3);
    expect(within(rows[0]).getByRole('link').getAttribute('href')).toBe(
      '/programs/shenkar_fashion',
    );
    expect(within(rows[1]).getByRole('link').getAttribute('href')).toBe(
      '/programs/bezalel_fashion',
    );
    expect(within(rows[2]).getByRole('link').getAttribute('href')).toBe('/programs/haifa_fashion');

    const shenkarCells = rows[0].querySelectorAll('td');
    const shenkarDegreeBdi = shenkarCells[0].querySelector('bdi[dir="ltr"]');
    expect(shenkarDegreeBdi?.textContent).toBe('(Bachelor of Fashion Design)');
    expect(shenkarDegreeBdi?.className).toContain('inline-block');
    expect(shenkarCells[2].textContent).toBe('');
    const bezalelCells = rows[1].querySelectorAll('td');
    expect(bezalelCells[1].textContent).toBe('');
    expect(bezalelCells[2].textContent).toBe('');
    expect(bezalelCells[4].textContent).toContain('20.1.2027');

    const mainText = screen.getByRole('main').textContent ?? '';
    for (const banned of ['מבחן כניסה', 'מבחן תפירה', 'טרם פורסם', 'לא פורסם', 'מקור']) {
      expect(mainText).not.toContain(banned);
    }

    expect(screen.getByRole('link', { name: 'לימודים בלי פסיכומטרי' }).getAttribute('href')).toBe(
      '/without-psychometric',
    );
    expect(
      screen.getByRole('link', { name: 'לימודי עיצוב תעשייתי: תנאי קבלה' }).getAttribute('href'),
    ).toBe('/programs/industrial_design');
    expect(
      screen.getByRole('link', { name: 'לימודי עיצוב גרפי ותקשורת חזותית' }).getAttribute('href'),
    ).toBe('/programs/graphic_design');

    const html = renderToStaticMarkup(<FashionGuide now={before} />);
    const scripts = [
      ...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),
    ];
    expect(scripts).toHaveLength(1);
    const payload = JSON.parse(scripts[0][1]) as { '@graph': Record<string, unknown>[] };
    const types = payload['@graph'].map((node) => node['@type']);
    expect(types).toEqual(['BreadcrumbList', 'ItemList', 'FAQPage']);
    expect(types).not.toContain('Event');

    const faqLd = payload['@graph'][2] as {
      mainEntity: { name: string; acceptedAnswer: { text: string } }[];
    };
    const visibleFaq = getFashionFaq(before);
    expect(faqLd.mainEntity.map((q) => [q.name, q.acceptedAnswer.text])).toEqual(
      visibleFaq.map((q) => [q.question, q.answer]),
    );
  });

  it('drops the Bezalel deadline on and after 20.1.2027 in Israel time', async () => {
    const beforeIst = new Date('2027-01-19T21:59:00Z');
    const onCutoffIst = new Date('2027-01-19T22:00:00Z');

    expect(getFashionTableRows(beforeIst)[1].dates).toContain('20.1.2027');
    expect(getFashionTableRows(onCutoffIst)[1].dates).toBe('');
    expect(getFashionFaq(onCutoffIst)[2].answer).not.toContain('בצלאל');
    expect(getFashionFaq(onCutoffIst)[2].answer).not.toContain('20.1.2027');

    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(onCutoffIst);
    const meta = await generateMetadata({
      params: Promise.resolve({ programId: 'bezalel_fashion' }),
    });
    expect(meta.description).toBe(
      'קבלה לצורפות ואופנה בבצלאל (B.F.A.): תיק עבודות, בחינות מעשיות, תרגילי בית וראיונות אישיים. בדקו את הסיכויים שלכם ב-MyWay.',
    );
    expect(meta.openGraph?.description).toBe(meta.description);
    expect(meta.twitter?.description).toBe(meta.description);

    const { unmount } = render(
      await ProgramPage({ params: Promise.resolve({ programId: 'bezalel_fashion' }) }),
    );
    expect(screen.getByRole('main').textContent).not.toContain('20.1.2027');
    unmount();
  });

  it('overrides metadata without disclaimer and renders approved headings, requirements, and hub links', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-29T10:00:00Z'));

    const cases = [
      {
        id: 'fashion',
        title: 'לימודי אופנה ועיצוב אופנה: תנאי קבלה ומועדי מיון תשפ״ח | MyWay',
        description:
          'כל מה שצריך כדי להתקבל ללימודי אופנה ועיצוב אופנה: שלבי המיון, תיק עבודות, משך הלימודים ומועדי תשפ״ח בשנקר, בבצלאל ובאוניברסיטת חיפה. השוו ובדקו סיכויים.',
        h1: 'לימודי עיצוב אופנה',
      },
      {
        id: 'shenkar_fashion',
        title: 'עיצוב אופנה בשנקר: תנאי קבלה ומועדי מיון תשפ״ח | MyWay',
        description:
          'תנאי קבלה לעיצוב אופנה בשנקר: זכאות לתעודת בגרות ומיונים, הגשת תיק עבודות ותרגיל בית ב־4.3.2027 וראיון ב־22–25.3.2027. 4 שנות לימוד. בדקו את הסיכויים שלכם.',
        h1: 'עיצוב אופנה בשנקר',
      },
      {
        id: 'bezalel_fashion',
        title: 'צורפות ואופנה בבצלאל (B.F.A.): תנאי קבלה והרשמה תשפ״ח | MyWay',
        description:
          'קבלה לצורפות ואופנה בבצלאל (B.F.A.): תיק עבודות, בחינות מעשיות, תרגילי בית וראיונות, וההרשמה לתשפ״ח נסגרת ב־20.1.2027. בדקו את הסיכויים שלכם ב-MyWay.',
        h1: 'צורפות ואופנה בבצלאל',
      },
      {
        id: 'haifa_fashion',
        title: 'עיצוב אופנה באוניברסיטת חיפה (B.Des.): תנאי קבלה | MyWay',
        description:
          'תנאי קבלה לעיצוב אופנה באוניברסיטת חיפה (B.Des.): אפשרות קבלה ללא פסיכומטרי, מבחן מעשי ב־25.02.2027 וראיון ותיק עבודות ב־07.03.2027. ארבע שנות לימוד.',
        h1: 'עיצוב אופנה באוניברסיטת חיפה',
      },
    ];

    for (const item of cases) {
      const meta = await generateMetadata({ params: Promise.resolve({ programId: item.id }) });
      expect(meta.title).toEqual({ absolute: item.title });
      expect(meta.description).toBe(item.description);
      expect(meta.openGraph?.description).toBe(item.description);
      expect(meta.twitter?.description).toBe(item.description);
      expect(meta.description).not.toContain('התנאים המחייבים באתר המוסד');
      expect(meta.openGraph?.description).not.toContain('התנאים המחייבים באתר המוסד');
      expect(meta.twitter?.description).not.toContain('התנאים המחייבים באתר המוסד');

      const { unmount } = render(
        await ProgramPage({ params: Promise.resolve({ programId: item.id }) }),
      );
      const main = screen.getByRole('main');
      expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(item.h1);
      expect(main.textContent).not.toContain('מבחן כניסה');
      expect(main.textContent).not.toContain('מבחן תפירה');
      if (item.id !== 'fashion') {
        expect(
          within(main)
            .getByRole('link', { name: 'כל המסלולים ללימודי עיצוב אופנה' })
            .getAttribute('href'),
        ).toBe('/programs/fashion');
        expect(main.querySelector('a[href^="http"]')).toBeNull();
      }
      unmount();
    }
  });

  it('replaces stale DB fashion requirements via serializer and keeps haifa_fashion in static catalogue', () => {
    const haifa = getStaticCataloguePrograms().find((p) => p.id === 'haifa_fashion');
    expect(haifa).toMatchObject({
      id: 'haifa_fashion',
      name: 'עיצוב אופנה',
      awardedCredential: 'B.Des.',
      institutionId: 'haifa',
      category: 'אמנות ועיצוב',
      admissionType: 'requirements',
    });
    expect(haifa?.institutionDetails?.[0].durationYears).toBe(4);

    const staleShenkar = applyFashionCopy({
      id: 'shenkar_fashion',
      name: 'עיצוב אופנה',
      institution: 'שנקר – הנדסה. עיצוב. אמנות',
      institutionId: 'shenkar',
      type: 'academic',
      category: 'אמנות ועיצוב',
      profileScore: { AN: 1, TE: 2, CR: 5, SO: 1, LE: 3, OR: 2, DI: 1, ER: 1 },
      admissionType: 'requirements',
      admissionRequirements: ['מבחן כניסה – יצירה וחשיבה עיצובית'],
    });
    expect(staleShenkar.admissionRequirements.join(' ')).not.toContain('מבחן כניסה');

    const seed = buildCatalogueSeed();
    const serialized = serializeProgramRow({
      program: seed.programs.find((p) => p.id === 'bezalel_fashion')! as ProgramRow,
      relations: seed.programInstitutions.filter(
        (r) => r.programId === 'bezalel_fashion',
      ) as ProgramInstitutionRow[],
      requirements: seed.admissionRequirements
        .filter((r) => r.programId === 'bezalel_fashion')
        .map((r) => ({
          ...r,
          durationYears: 4,
          admissionRequirements: ['מבחן תפירה ועיצוב בסיסי'],
          specificAdmissionNotes: ['מבחן תפירה ועיצוב בסיסי'],
        })) as AdmissionRequirementRow[],
      thresholds: [],
      sourceUrls: [],
      institutionsById: new Map(
        seed.institutions.map((i) => [i.id, i as unknown as InstitutionRow]),
      ),
    });
    expect(serialized.awardedCredential).toBe('B.F.A.');
    expect(serialized.institutionDetails?.[0].durationYears).toBeNull();
    expect(serialized.admissionRequirements.join(' ')).not.toContain('מבחן תפירה');
  });
});
