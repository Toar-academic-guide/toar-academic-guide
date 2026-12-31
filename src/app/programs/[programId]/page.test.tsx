// @vitest-environment jsdom

import { readFileSync } from 'node:fs';
import { haifaNursingPathways } from '@/data/haifaNursingPathways';

import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { InstitutionId } from '@/data/institutions';
import type { CatalogueProgram } from '@/types/catalogue';

vi.mock('server-only', () => ({}));
vi.mock('@/env', () => ({ getCatalogueSourceMode: () => 'static' }));

const hoisted = vi.hoisted(() => ({
  capture: vi.fn(),
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
}));

vi.mock('posthog-js', () => ({ default: { capture: hoisted.capture } }));

vi.mock('next/navigation', async () => {
  const actual = await vi.importActual<typeof import('next/navigation')>('next/navigation');
  return {
    ...actual,
    usePathname: () => '/',
    notFound: hoisted.notFound,
  };
});

vi.mock('@/context/AuthContext', () => ({
  useAuth: () => ({ loading: false, user: null }),
}));

vi.mock('@/server/catalogue/queries', () => ({
  listCataloguePrograms: vi.fn(),
  listCatalogueInstitutions: vi.fn(),
}));

import { getStaticCataloguePrograms, getStaticCatalogueInstitutions } from '@/lib/catalogueStatic';
import { listCataloguePrograms, listCatalogueInstitutions } from '@/server/catalogue/queries';
import repair from '@/data/admissions/catalogueContentRepair.json';
import { hasPublishedCompositeThreshold } from '@/lib/publishedCompositeThresholds';
import { DANON_BEGINNER_REQUIREMENT } from '@/data/admissions/danon';
import { csAnswer, csComparisonRows, csFaq, csOfficialUrls } from '@/data/csComparison';
import * as publicCataloguePages from '@/lib/publicCataloguePages';
import * as institutionLinks from '@/lib/institutionLinks';
import { datascienceReferences } from '@/data/datascienceReferences';
import { economicsComparison, economicsFaq } from '@/data/economicsComparison';
import { psychologyComparisonRows, psychologyFaq } from '@/data/psychologyComparison';
import { haifaPsychologyOfekUrl } from '@/components/seo/HaifaPsychologyOfek';
import { prepFundingUrl } from '@/components/seo/PrepGuide';
import { lawBarOutcomes } from '@/data/lawBarOutcomes';
import { nursingInstitutions, nursingSource, nursingTrackLabels } from '@/data/nursingInstitutions';

import { PAGE_CONTENT_DATES } from '@/lib/seo/pageContentDates';

import ProgramPage, { generateMetadata, revalidate } from './page';

describe('ProgramPage', () => {
  it.each([
    'haifa_fine_arts',
    'shenkar_fine_arts',
    'tau_multidisciplinary_arts',
    'bezalel_fine_arts',
    'minshar_fine_arts',
  ])('keeps %s admissions sources internal and links back to the art guide', async (programId) => {
    render(await ProgramPage({ params: Promise.resolve({ programId }) }));
    const main = screen.getByRole('main');
    expect(
      within(main).getByRole('link', { name: 'כל המוסדות ללימודי אמנות' }).getAttribute('href'),
    ).toBe('/programs/fine_arts');
    expect(main.querySelector('a[href^="http"], a[href*="calculator"]')).toBeNull();
  });

  it('isolates the engineering atuda year range in its inbound link', async () => {
    render(await ProgramPage({ params: Promise.resolve({ programId: 'engineering' }) }));
    const link = screen.getByRole('link', {
      name: /עתודה אקדמית: מגמות הנדסה, תוכניות עילית ומועדי\s2027–2028/,
    });
    expect(link.getAttribute('href')).toBe('/atuda');
    const year = link.querySelector('bdi[dir="ltr"]');
    expect(year?.textContent).toBe('2027–2028');
    expect(year?.parentElement?.className).toContain('whitespace-nowrap');
    expect(year?.parentElement?.textContent).toMatch(/ומועדי\u00A02027–2028/);
    const label = year?.parentElement?.parentElement;
    expect(label?.tagName).toBe('SPAN');
    expect(label?.parentElement).toBe(link);
    expect(label?.classList.contains('whitespace-nowrap')).toBe(false);
    expect(label?.textContent).toMatch(/עילית ומועדי\u00A02027–2028/);
    expect(link.textContent).toMatch(/ומועדי\u00A02027–2028/);
    expect(link.textContent).not.toMatch(/ומועדי2027/);
    const calculator = screen.getByRole('link', { name: 'בדקו מסלולים נתמכים' });
    expect(calculator.getAttribute('href')).toBe('/calculator');
    expect(calculator.parentElement).toBe(link.parentElement);
    expect(link.parentElement?.className).toContain('gap-x-6');
  });

  it.each([
    ['ee', 'לומדים חשמל בעתודה? מסלול ״דיגמא״ ותוכניות ״פסגות״ ו״רעמים״'],
    ['cs', 'מדעי המחשב בעתודה (מסלול ״אמירים״): מוסדות ומועדים'],
    ['softwareeng', 'הנדסת תוכנה בעתודה: מוסדות ותוכנית ״פסגות״'],
  ] as const)('keeps the %s atuda link from joining a word to a year', async (programId, name) => {
    render(await ProgramPage({ params: Promise.resolve({ programId }) }));
    const link = screen.getByRole('link', { name });
    expect(link.getAttribute('href')).toBe('/atuda');
    expect(link.textContent).not.toMatch(/[א-ת]\d/);
  });

  it.each([
    ['telhai_nursing', '/programs/nursing'],
    ['ono_socialwork', '/programs/social_work'],
    ['tlvyaffo_socialwork', '/programs/social_work'],
  ] as const)('permanently redirects %s to %s', async (programId, destination) => {
    await expect(ProgramPage({ params: Promise.resolve({ programId }) })).rejects.toMatchObject({
      digest: `NEXT_REDIRECT;replace;${destination};308;`,
    });
  });

  it('keeps the legacy Ono URL open with a link to Ono and no programme claims', async () => {
    const params = Promise.resolve({ programId: 'ono_medicine' });
    const { container } = render(await ProgramPage({ params }));
    const main = screen.getByRole('main');
    expect(within(main).getByRole('heading', { name: 'הלימודים בקריה האקדמית אונו' })).toBeTruthy();
    expect(within(main).getAllByRole('link')).toHaveLength(1);
    expect(
      within(main).getByRole('link', { name: 'למסלולי הלימוד באונו' }).getAttribute('href'),
    ).toBe('/institutions/ono');
    expect(container.querySelector('script[type="application/ld+json"]')).toBeNull();
    expect(await generateMetadata({ params })).toMatchObject({
      robots: { index: false, follow: true },
    });
  });

  it('renders all first-time law results, 12 law links, and matching hub schema', async () => {
    const { container } = render(
      await ProgramPage({ params: Promise.resolve({ programId: 'law' }) }),
    );
    const institutions = screen.getByRole('heading', { name: 'מוסדות לימוד' }).closest('section')!;
    const institutionLinks = within(institutions)
      .getAllByRole('link')
      .filter((link) => link.getAttribute('href')?.startsWith('/programs/'));
    expect(institutionLinks.map((link) => link.getAttribute('href'))).toEqual([
      '/programs/tau_law',
      '/programs/huji_law',
      '/programs/haifa_law',
      '/programs/biu_law',
      '/programs/reichman_law',
      '/programs/colmgmt_law',
      '/programs/ono_law',
      '/programs/sapir_law',
      '/programs/peres_law',
      '/programs/ramat_gan_law',
      '/programs/netanya_law',
      '/programs/shaare_mishpat_law',
    ]);
    const section = container.querySelector('#bar-pass-rates')!;
    expect(section).toBeTruthy();
    expect(
      institutions.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    const table = within(section as HTMLElement).getByRole('table');
    expect(table.querySelectorAll('tbody tr')).toHaveLength(16);
    expect(table.querySelector('caption')?.textContent).toBe(lawBarOutcomes.caption);
    expect(table.querySelector('caption a')).toBeNull();
    expect(
      within(table).getByRole('rowheader', { name: 'אוניברסיטת רייכמן' }).parentElement
        ?.textContent,
    ).toContain('37');
    for (const name of [
      'עולים מחו"ל',
      'ישראלי שלמד בחו"ל',
      'המכללה האקדמית צפת',
      'המרכז האקדמי כרמל',
    ]) {
      expect(within(table).getByRole('rowheader', { name }).querySelector('a')).toBeNull();
    }
    expect(section.textContent).toContain(lawBarOutcomes.total);
    const graph = JSON.parse(
      container.querySelector('script[type="application/ld+json"]')!.textContent!,
    )['@graph'];
    const faq = graph.find((node: { '@type': string }) => node['@type'] === 'FAQPage');
    const dataset = graph.find((node: { '@type': string }) => node['@type'] === 'Dataset');
    const programme = graph.find(
      (node: { '@type': string }) => node['@type'] === 'EducationalOccupationalProgram',
    );
    expect(faq.mainEntity[0].name).toBe(lawBarOutcomes.question);
    expect(faq.mainEntity[0].acceptedAnswer.text).toBe(lawBarOutcomes.answer);
    expect(dataset.description).toBe(table.querySelector('caption')?.textContent);
    expect(dataset.datePublished).toBe('2026-07-16');
    expect(programme.provider).toHaveLength(12);
    expect(await generateMetadata({ params: Promise.resolve({ programId: 'law' }) })).toMatchObject(
      {
        title: 'לימודי משפטים: תנאי קבלה וסיכויי קבלה',
        description:
          'משפטים ב-12 מוסדות לימוד: תנאי קבלה, שיעורי מעבר בבחינת הלשכה במועד קיץ 2026, ובדיקת סיכויי קבלה ב-MyWay. התנאים המחייבים באתר המוסד.',
        alternates: { canonical: '/programs/law' },
      },
    );
  });

  it.each(lawBarOutcomes.rows.filter((row) => 'programId' in row))(
    'renders the dated law outcome after admissions on $programId',
    async (row) => {
      if (!('programId' in row)) return;
      const { container } = render(
        await ProgramPage({ params: Promise.resolve({ programId: row.programId }) }),
      );
      const admission = screen.getByRole('heading', { name: 'תנאי קבלה' }).closest('section')!;
      const line = screen.getByText(/בחינת ההסמכה בכתב של לשכת עורכי הדין/).closest('section')!;
      expect(
        admission.compareDocumentPosition(line) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
      expect(line.textContent).toContain(
        `${row.passed} עוברים מתוך ${row.candidates} נבחנים, שיעור מעבר ${row.rate}%`,
      );
      expect(within(line).getByRole('link', { name: 'עמוד משפטים' }).getAttribute('href')).toBe(
        '/programs/law#bar-pass-rates',
      );
      const graph = JSON.parse(
        container.querySelector('script[type="application/ld+json"]')!.textContent!,
      )['@graph'];
      expect(graph.some((node: { '@type': string }) => node['@type'] === 'FAQPage')).toBe(false);
    },
  );
  it.each([
    ['cs', 26, 29, 14, "האונ' העברית בירושלים", 'האקדמית רמת גן', 'המרכז האקדמי למשפט ולעסקים'],
    ['psychology', 16, 26, 8, "האונ' העברית בירושלים", 'מכללת אחוה', "האונ' העברית בירושלים"],
  ])(
    'renders the %s graduate outcomes table in the server page',
    async (programId, rows, missing, links, first, last, flagged) => {
      const { container } = render(await ProgramPage({ params: Promise.resolve({ programId }) }));
      const section = container.querySelector('#graduate-outcomes');
      expect(section).not.toBeNull();
      const table = within(section as HTMLElement).getByRole('table');
      expect(within(table).getAllByRole('row')).toHaveLength(rows + 1);
      expect(within(table).getAllByRole('cell', { name: 'אין נתון' })).toHaveLength(missing);
      const institutions = within(table).getAllByRole('rowheader');
      expect(institutions[0].textContent).toBe(first);
      expect(institutions.at(-1)?.textContent).toBe(last);
      expect(institutions.filter((institution) => institution.querySelector('a'))).toHaveLength(
        links,
      );
      expect(
        within(table)
          .getByRole('rowheader', { name: flagged })
          .closest('tr')
          ?.querySelectorAll('sup'),
      ).toHaveLength(2);
      expect(
        within(table).getByRole('columnheader', { name: 'ממוצע פסיכומטרי של המתקבלים' }),
      ).toBeTruthy();
      const reichman = within(table).getByRole('rowheader', { name: "אונ' רייכמן" }).closest('tr')!;
      expect(within(reichman).getAllByRole('cell')[1].textContent).toBe('אין נתון');
      expect(section?.textContent).toContain('שני עמודים רשמיים בעבודאטה מציגים מידע סותר');
      expect(section?.textContent).not.toContain('מקור:');
      expect(section?.textContent).toContain('2023');
      expect(section?.textContent).toContain('2024');
      expect(section?.textContent).toContain('ממוצע המתקבלים אינו סף קבלה');
      expect(section?.textContent).not.toMatch(/נבדק|עודכן/);
      expect(
        [...table.querySelectorAll('thead bdi[dir="ltr"]')].map((node) => node.textContent),
      ).toEqual(['5–6', '3–4']);
    },
  );

  it.each([
    ['beit_berl_ai_education', 'בינה מלאכותית וחינוך (B.A.)', '(B.A.)'],
    ['david_yellin_non_formal_education', 'חינוך בלתי פורמלי במסלול העל־יסודי (B.Ed.)', '(B.Ed.)'],
  ])(
    'preserves the qualification punctuation in %s headings and related links',
    async (programId, name, qualification) => {
      const { container } = render(await ProgramPage({ params: Promise.resolve({ programId }) }));
      const heading = screen.getByRole('heading', { level: 1, name });
      const relatedLink = container.querySelector('section[aria-labelledby="related-title"] > a');
      expect(heading.querySelector('bdi[dir="ltr"]')?.textContent).toBe(qualification);
      expect(relatedLink?.querySelector('bdi[dir="ltr"]')?.textContent).toBe(qualification);
      expect(heading.closest('[dir="rtl"]')?.className).toContain('text-right');
    },
  );

  it.each([
    ['technion_ee', 91.5],
    ['technion_me', 87],
  ] as const)(
    'renders %s winter cutoff before other requirements and spring availability',
    async (programId, cutoff) => {
      render(await ProgramPage({ params: Promise.resolve({ programId }) }));
      const winter = screen.getAllByRole('listitem')[0];
      expect(winter.textContent).toBe(`בחורף תשפ"ז: סכם ${cutoff}`);
      expect(winter.closest('[dir="rtl"]')?.className).toContain('text-right');
      if (programId === 'technion_ee') {
        const spring = screen.getByText(
          'באביב תשפ"ז, על בסיס מקום פנוי: סכם 94 — מספר המקומות מצומצם',
        );
        expect(
          winter.compareDocumentPosition(spring) & Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
        expect(
          screen.queryByText('באביב תשפ"ז: 94 — על בסיס מקום פנוי, מספר המקומות מצומצם'),
        ).toBeNull();
      } else {
        expect(screen.queryByText(/באביב תשפ/)).toBeNull();
      }
      expect(screen.queryByRole('link', { name: 'הטכניון' })).toBeNull();
    },
  );

  beforeEach(() => {
    hoisted.capture.mockReset();
    vi.mocked(listCataloguePrograms).mockResolvedValue({
      data: getStaticCataloguePrograms(),
      meta: {},
    });
    vi.mocked(listCatalogueInstitutions).mockResolvedValue({
      data: getStaticCatalogueInstitutions(),
      meta: {},
    });
  });

  const educationSubjects = ['special_education', 'early_childhood', 'non_formal_education'];
  it.each([
    [
      'special_education',
      5,
      [/דוד ילין.*95.*540/, /אוניברסיטת חיפה.*B\.A\..*לא.*95.*600.*570–599/],
    ],
    ['early_childhood', 7, [/דוד ילין.*92.*540/, /אורנים.*92.*525/, /לוינסקי.*92.*540.*550/]],
    ['non_formal_education', 4, [/חמדת.*92.*525/, /דוד ילין.*רביעית.*לא פורסם.*ועדת קבלה/]],
  ] as const)(
    'renders the %s admissions comparison and matching structured data',
    async (programId, count, conditions) => {
      const params = Promise.resolve({ programId });
      const { container } = render(await ProgramPage({ params }));
      const main = screen.getByRole('main');
      const rows = [...main.querySelectorAll('tbody tr')];
      expect(rows).toHaveLength(count);
      for (const pattern of [...conditions, /בית ברל.*85/, /סמינר הקיבוצים.*85.*524/]) {
        expect(
          rows.some((row) => pattern.test(row.textContent!)),
          String(pattern),
        ).toBe(true);
      }
      if (programId === 'special_education')
        expect((await generateMetadata({ params })).title).toMatch(/B\.Ed\..*B\.A\./);
      if (programId === 'non_formal_education') {
        expect(rows.find((row) => row.textContent?.includes('דוד ילין'))?.textContent).not.toMatch(
          /92|95|540/,
        );
      }
      const words = main.querySelector('p')!.textContent!.trim().split(/\s+/).length;
      expect(words).toBeGreaterThanOrEqual(40);
      expect(words).toBeLessThanOrEqual(60);
      expect(main.textContent).not.toMatch(/מקור|נבדק|מינימום ארצי|Mario/);
      for (const id of ['education', ...educationSubjects.filter((id) => id !== programId)]) {
        expect(main.querySelector(`a[href="/programs/${id}"]`)).toBeTruthy();
      }
      expect(main.querySelector('a[href="/without-psychometric"]')).toBeTruthy();
      const graph = JSON.parse(
        container.querySelector('script[type="application/ld+json"]')!.textContent!,
      )['@graph'];
      const schema = (type: string) =>
        graph.find((item: { '@type': string }) => item['@type'] === type);
      const questions = [...main.querySelectorAll('h3')];
      expect(questions).toHaveLength(3);
      expect(schema('FAQPage').mainEntity).toEqual(
        questions.map((question) => ({
          '@type': 'Question',
          name: question.textContent,
          acceptedAnswer: { '@type': 'Answer', text: question.nextElementSibling!.textContent },
        })),
      );
      expect(
        schema('BreadcrumbList').itemListElement.map(
          ({ item }: { item: string }) => new URL(item).pathname,
        ),
      ).toEqual(['/', '/programs/education', `/programs/${programId}`]);
      const links = [...main.querySelectorAll('tbody a')];
      expect(links).toHaveLength(programId === 'early_childhood' ? 3 : 2);
      expect(
        schema('ItemList').itemListElement.map(({ url }: { url: string }) => new URL(url).pathname),
      ).toEqual(links.map((link) => link.getAttribute('href')));
      if (programId !== 'non_formal_education') {
        const nav = within(main).getByRole('navigation', { name: 'מסלולים קרובים' });
        expect(nav.querySelectorAll('a[href="/programs/special_early_childhood"]')).toHaveLength(1);
      }
    },
  );

  it('renders the /programs/special_early_childhood hub verbatim with table, FAQs, schema and metadata', async () => {
    expect(revalidate).toBe(3600);
    expect(PAGE_CONTENT_DATES['/programs/special_early_childhood']).toBe('2026-12-29');
    expect(readFileSync('public/llms.txt', 'utf8')).toContain(
      '- [חינוך מיוחד בגיל הרך (B.Ed.)](https://findmyway.co.il/programs/special_early_childhood): תנאי קבלה בבית ברל, לוינסקי־וינגייט, אורנים וסמינר הקיבוצים',
    );

    const params = Promise.resolve({ programId: 'special_early_childhood' });
    const metadata = await generateMetadata({ params });
    const expectedTitle = 'חינוך מיוחד בגיל הרך: תואר B.Ed. ותנאי קבלה בלי פסיכומטרי';
    const expectedDescription =
      'רוצים לעבוד בגני ילדים בחינוך המיוחד? השוו תנאי קבלה ל-B.Ed. בחינוך מיוחד בגיל הרך, עם ממוצע בגרות 85 עד 92 בלי פסיכומטרי, ובדקו את הסיכויים שלכם בחינם.';
    expect(metadata.title).toBe(expectedTitle);
    expect(metadata.description).toBe(expectedDescription);
    expect(metadata.description).not.toContain('התנאים המחייבים');
    expect(metadata.alternates?.canonical).toBe('/programs/special_early_childhood');
    expect(metadata.robots).toBeUndefined();
    expect(metadata.openGraph).toMatchObject({
      title: expectedTitle,
      description: expectedDescription,
      url: '/programs/special_early_childhood',
    });
    expect(metadata.twitter).toMatchObject({
      title: expectedTitle,
      description: expectedDescription,
    });

    const { container } = render(await ProgramPage({ params }));
    const main = screen.getByRole('main');
    expect(main.querySelector('h1')?.textContent).toBe('לימודי חינוך מיוחד בגיל הרך (B.Ed.)');

    const answerH2 = within(main).getByRole('heading', {
      level: 2,
      name: 'איך לומדים חינוך מיוחד בגיל הרך?',
    });
    const expectedAnswer =
      'חינוך מיוחד בגיל הרך הוא תואר B.Ed. שמכשיר אתכם לעבוד בגני ילדים בחינוך המיוחד, ובחלק מהמסלולים גם בגן הרגיל: בסיום מקבלים תואר ותעודת הוראה לגילי הגן. בכל המכללות שבטבלה אפשר להתקבל בלי פסיכומטרי, עם ממוצע בגרות של 85 עד 92, לפי המכללה. הכניסו את הציונים שלכם למחשבון ותראו איפה אתם עומדים.';
    const answerParagraph = answerH2.nextElementSibling!;
    expect(answerParagraph.tagName).toBe('P');
    expect(answerParagraph.textContent).toBe(expectedAnswer);
    expect(expectedAnswer.split(/\s+/).length).toBeGreaterThanOrEqual(40);
    expect(expectedAnswer.split(/\s+/).length).toBeLessThanOrEqual(60);
    const calcLink = within(answerParagraph as HTMLElement).getByRole('link', { name: 'למחשבון' });
    expect(calcLink.getAttribute('href')).toBe('/calculator');

    const tableH2 = within(main).getByRole('heading', {
      level: 2,
      name: 'תנאי קבלה לחינוך מיוחד בגיל הרך לפי מכללה',
    });
    expect(
      answerParagraph.compareDocumentPosition(tableH2) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    const table = within(main).getByRole('table', {
      name: 'תנאי קבלה לחינוך מיוחד בגיל הרך לפי מכללה',
    });
    const headers = [...table.querySelectorAll('thead th')].map((th) => th.textContent);
    expect(headers).toEqual([
      'מוסד',
      'תואר',
      'תעודת הוראה',
      'בלי פסיכומטרי',
      'עם פסיכומטרי',
      'עוד תנאים',
    ]);

    const expectedRows = [
      {
        inst: 'בית ברל',
        href: '/programs/beit_berl_special_early_childhood',
        cells: [
          'B.Ed. (נתיב משולב)',
          'כן, לגן בחינוך המיוחד ובחינוך הרגיל (לידה עד 6)',
          'ממוצע בגרות 85 ומעלה',
          'לא פורסם',
          'מגיל 30 אפשר גם בלי בגרות, אחרי תוכנית ההכנה של המכללה',
        ],
      },
      {
        inst: 'לוינסקי־וינגייט',
        href: null,
        cells: [
          'B.Ed. בגיל הרך עם התמחות בחינוך מיוחד ורגיל (4 שנים)',
          'כן, לגיל הרך בחינוך המיוחד ובחינוך הרגיל (לידה עד 6)',
          'ממוצע בגרות 92 ומעלה',
          'ציון התאמה 540 ומעלה בתנאי המסלול, לעומת 550 ומעלה בתנאי הקמפוס',
          '4 יח״ל לפחות באנגלית וועדת קבלה',
        ],
      },
      {
        inst: 'אורנים',
        href: null,
        cells: [
          'B.Ed. בחינוך מיוחד לגיל הרך',
          'כן, בחינוך המיוחד ובחינוך הרגיל (גילאי 3–6)',
          'ממוצע בגרות או מכינה 92 ומעלה, 4 יח״ל באנגלית ומקצוע מוגבר של 5 יח״ל',
          'ציון משולב 525 ומעלה',
          'אמירנט לפני תחילת הלימודים למי שנרשמים בלי פסיכומטרי',
        ],
      },
      {
        inst: 'סמינר הקיבוצים',
        href: null,
        cells: [
          'B.Ed.',
          'כן',
          'ממוצע בגרות 85 ומעלה',
          'ציון משולב 524 ומעלה',
          'מיון נוסף בכל מסלול ואמירנט למי שנרשמים בלי פסיכומטרי',
        ],
      },
    ];
    const bodyRows = [...table.querySelectorAll('tbody tr')];
    expect(bodyRows).toHaveLength(4);
    for (const [index, expectedRow] of expectedRows.entries()) {
      const row = bodyRows[index];
      const rowHeader = row.querySelector('th')!;
      expect(rowHeader.textContent).toBe(expectedRow.inst);
      const rowLink = rowHeader.querySelector('a');
      if (expectedRow.href) {
        expect(rowLink?.getAttribute('href')).toBe(expectedRow.href);
      } else {
        expect(rowLink).toBeNull();
      }
      const cellValues = [...row.querySelectorAll('td')].map(
        (td) => td.querySelector('span:last-child')?.textContent ?? td.textContent,
      );
      expect(cellValues).toEqual(expectedRow.cells);
    }

    const faqHeading = within(main).getByRole('heading', {
      level: 2,
      name: 'שאלות נפוצות על לימודי חינוך מיוחד בגיל הרך',
    });
    const faqSection = faqHeading.closest('section')!;
    const expectedFaq: [string, string][] = [
      [
        'מה ההבדל בין חינוך מיוחד בגיל הרך לחינוך מיוחד?',
        'חינוך מיוחד בגיל הרך מכשיר אתכם לעבודה בגני ילדים, עד גיל 6. מסלול החינוך המיוחד מכשיר להוראה בבית הספר, ובחלק מהמכללות לגילי 6–21.',
      ],
      [
        'אפשר ללמוד חינוך מיוחד בגיל הרך בלי פסיכומטרי?',
        'כן. בכל המכללות שבטבלה אפשר להתקבל בלי פסיכומטרי: בבית ברל ובסמינר הקיבוצים עם ממוצע בגרות מ־85, ובלוינסקי־וינגייט ובאורנים מ־92.',
      ],
      [
        'מקבלים גם תעודת הוראה לגן הרגיל?',
        'כן, ברוב המסלולים. בבית ברל, בלוינסקי־וינגייט ובאורנים מקבלים תעודת הוראה גם לחינוך המיוחד וגם לחינוך הרגיל בגילי הגן.',
      ],
    ];
    const faqQuestions = [...faqSection.querySelectorAll('h3')];
    expect(faqQuestions.map((q) => [q.textContent, q.nextElementSibling!.textContent])).toEqual(
      expectedFaq,
    );
    expect(
      faqQuestions[0].nextElementSibling!.querySelector('a[href="/programs/special_education"]'),
    ).toBeTruthy();
    expect(faqSection.querySelector('a[href="/programs/special_early_childhood"]')).toBeNull();

    const relatedNav = within(main).getByRole('navigation', { name: 'מסלולים קרובים' });
    expect(
      [...relatedNav.querySelectorAll('a')].map((a) => [a.getAttribute('href'), a.textContent]),
    ).toEqual([
      ['/programs/education', 'כל מסלולי החינוך וההוראה'],
      ['/programs/early_childhood', 'חינוך לגיל הרך'],
      ['/programs/special_education', 'חינוך מיוחד'],
      ['/without-psychometric', 'תארים בלי פסיכומטרי'],
      ['/calculator', 'בדקו את הסיכויים שלכם'],
    ]);

    const graph = JSON.parse(
      container.querySelector('script[type="application/ld+json"]')!.textContent!,
    )['@graph'];
    const schema = (type: string) =>
      graph.find((item: { '@type': string }) => item['@type'] === type);
    expect(graph.map((node: { '@type': string }) => node['@type'])).toEqual([
      'BreadcrumbList',
      'ItemList',
      'FAQPage',
    ]);
    expect(
      schema('BreadcrumbList').itemListElement.map(
        ({ item }: { item: string }) => new URL(item).pathname,
      ),
    ).toEqual(['/', '/programs/education', '/programs/special_early_childhood']);
    expect(schema('ItemList').itemListElement).toEqual([
      {
        '@type': 'ListItem',
        position: 1,
        name: 'בית ברל – חינוך מיוחד בגיל הרך',
        url: 'https://findmyway.co.il/programs/beit_berl_special_early_childhood',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'לוינסקי־וינגייט – חינוך מיוחד בגיל הרך',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: 'אורנים – חינוך מיוחד בגיל הרך',
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: 'סמינר הקיבוצים – חינוך מיוחד בגיל הרך',
      },
    ]);
    expect(schema('FAQPage').mainEntity).toEqual(
      expectedFaq.map(([question, answer]) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    );

    expect(main.querySelector('a[href^="http"]')).toBeNull();
    expect(main.textContent).not.toMatch(/מקור|נבדק|שבדקנו|עודכן|התנאים המחייבים באתר המוסד|שלך/);
  });

  it('renders the sourced nursing hub with 15 programme rows and matching FAQ schema', async () => {
    const params = Promise.resolve({ programId: 'nursing' });
    const { container } = render(await ProgramPage({ params }));
    const heading = screen.getByRole('heading', { name: 'סיעוד', level: 1 });
    expect(heading.nextElementSibling?.textContent).toContain('ברשימת משרד הבריאות יש 15 מסגרות');
    expect(heading.nextElementSibling?.textContent).toContain('ב-13 מהן יש גם מסלול הסבת אקדמאים');
    expect(heading.nextElementSibling?.textContent).toContain(
      'ובאוניברסיטת תל אביב ובאוניברסיטה העברית גם עתודה אקדמית (פסגה)',
    );
    expect(heading.nextElementSibling?.textContent).not.toMatch(/ארבע שנים|4 שנים/);
    const table = screen.getByRole('table', { name: /כל המוסדות ברשימת משרד הבריאות/ });
    const rows = within(table).getAllByRole('row').slice(1);
    expect(rows).toHaveLength(15);

    for (const [index, row] of rows.entries()) {
      const source = nursingInstitutions[index];
      expect(within(row).getByRole('rowheader').textContent).toBe(source.institution);
      expect(within(row).getAllByRole('cell')[0].textContent).toBe(
        source.tracks.map((track) => nursingTrackLabels[track]).join(' · '),
      );
      expect(within(row).queryByRole('link', { name: 'לאתר המוסד' })).toBeNull();
      expect(within(row).queryByRole('link', { name: 'ידיעון האוניברסיטה (PDF)' })).toBeNull();
      if (source.programId) {
        const programme = await publicCataloguePages.getPublicProgramPageData(source.programId);
        expect(programme?.program.isListed).not.toBe(false);
        expect(programme?.program.name).toBe('סיעוד');
        expect(within(row).getByRole('link', { name: 'עמוד המסלול' }).getAttribute('href')).toBe(
          `/programs/${source.programId}`,
        );
      }
    }

    const tau = within(rows[0]).getByRole('link', { name: 'תנאי קבלה בעמוד הזה' });
    expect(tau.getAttribute('href')).toBe('#tau');
    expect(container.querySelector('#tau h3')?.textContent).toBe('אוניברסיטת תל אביב');
    expect(table.closest('section')?.querySelector(`a[href="${nursingSource.url}"]`)).toBeNull();
    expect(table.textContent).not.toMatch(/\d|נבדק|עודכן/);
    expect(container.innerHTML).not.toMatch(/telhai_nursing|תל[- ]חי/);

    const regions = screen.getByRole('region', { name: 'איפה לומדים סיעוד לפי אזור' });
    expect(table.closest('section')?.nextElementSibling).toBe(regions);
    expect(screen.getByRole('link', { name: 'לימודי סיעוד לפי אזור' }).getAttribute('href')).toBe(
      '#by-region',
    );
    expect(regions.id).toBe('by-region');
    const campuses = [...regions.querySelectorAll('tbody tr')];
    expect(campuses).toHaveLength(15);
    expect(campuses.flatMap((row, index) => (row.id ? [[index, row.id]] : []))).toEqual([
      [0, 'north'],
      [4, 'sharon'],
      [6, 'center'],
      [11, 'jerusalem'],
      [13, 'south'],
    ]);
    expect(campuses[3].textContent).toContain('נצרת');
    expect(campuses[3].querySelector('a')).toBeNull();
    expect(campuses[4].textContent).toContain('עמק חפר');
    expect(campuses[4].textContent).toContain('לניאדו, נתניה');
    expect(
      within(regions).getByRole('link', { name: 'המכללה האקדמית רמת גן' }).getAttribute('href'),
    ).toBe('/institutions/israel_academic');
    expect(regions.querySelectorAll('a[href^="/"]')).toHaveLength(14);
    expect(regions.textContent).not.toMatch(/מקור|נבדק|עודכן|ללא בגרות/);

    const metadata = await generateMetadata({ params });
    expect(metadata.title).toBe('לימודי סיעוד: איפה לומדים ותנאי קבלה');
    expect(metadata.openGraph?.title).toBe(metadata.title);
    expect(metadata.description).toContain('כל 15 המסגרות');
    expect(metadata.alternates?.canonical).toBe('/programs/nursing');

    const graph = JSON.parse(
      container.querySelector('script[type="application/ld+json"]')!.textContent!,
    )['@graph'];
    const faq = graph.filter((node: { '@type': string }) => node['@type'] === 'FAQPage');
    expect(faq).toHaveLength(1);
    expect(faq[0]['@id']).toBe('https://findmyway.co.il/programs/nursing#faq');
    expect(faq[0].mainEntity).toHaveLength(6);
    expect(faq[0].mainEntity[4].name).toBe('איפה לומדים סיעוד בצפון?');
    expect(faq[0].mainEntity[5].acceptedAnswer.text).toContain('שישה בתי חולים להכשרה');
    const pathways = container.querySelector('#haifa-nursing-pathways')!;
    expect(pathways.querySelector('h2')?.textContent).toBe(haifaNursingPathways.heading);
    expect(pathways.querySelector('h2 + p')?.textContent).toBe(haifaNursingPathways.answer);
    expect(pathways.querySelectorAll('h3')).toHaveLength(2);
    expect([...pathways.querySelectorAll('li')].map((x) => x.textContent)).toEqual([
      ...haifaNursingPathways.mechinaEntry,
      ...haifaNursingPathways.degreeEntry,
      ...haifaNursingPathways.healthTrack,
    ]);
    expect(pathways.textContent).toContain('120 ומעלה');
    expect(pathways.textContent).toContain('115 ומעלה');
    expect(pathways.textContent).not.toMatch(/מקור|נבדק|עודכן|האוניברסיטה הפתוחה|ההרשמה פתוחה/);
    expect(pathways.querySelectorAll('a[href^="http"]')).toHaveLength(0);
    expect(pathways.querySelector('a')?.getAttribute('href')).toBe('/programs/haifa_nursing');
    expect(
      [...container.querySelectorAll('a[href="#haifa-nursing-pathways"]')].map(
        (x) => x.textContent,
      ),
    ).toEqual(['בוגרי מגמת בריאות', 'מכינת המדעים של האוניברסיטה']);
    expect(pathways.nextElementSibling?.id).toBe('faq');
    expect(
      faq[0].mainEntity.flatMap((item: { name: string; acceptedAnswer: { text: string } }) => [
        item.name,
        item.acceptedAnswer.text,
      ]),
    ).toEqual(
      [...container.querySelectorAll('#faq dt, #faq dd')].map((entry) => entry.textContent),
    );
  });

  it.each(['medicine', 'physiotherapy', 'occupational_therapy'])(
    'links from the %s subject to the nursing guide',
    async (programId) => {
      const { container } = render(await ProgramPage({ params: Promise.resolve({ programId }) }));
      const related = within(container.querySelector('main')!).getByRole('link', {
        name: 'לימודי סיעוד: איפה לומדים ותנאי קבלה',
      });
      expect(related.getAttribute('href')).toBe('/programs/nursing');
    },
  );

  it.each(nursingInstitutions.flatMap(({ programId }) => (programId ? [programId] : [])))(
    'links from the %s programme requirements to the nursing guide',
    async (programId) => {
      const { container } = render(await ProgramPage({ params: Promise.resolve({ programId }) }));
      const requirements = within(container)
        .getByRole('heading', { name: 'תנאי קבלה' })
        .closest('section')!;
      const hub = within(requirements).getByRole('link', { name: 'כל המוסדות ללימודי סיעוד' });
      expect(hub.getAttribute('href')).toBe('/programs/nursing');
    },
  );

  it('compares the current economics programmes and mirrors the visible FAQ in structured data', async () => {
    const params = Promise.resolve({ programId: 'economics' });
    const { container } = render(await ProgramPage({ params }));
    const main = screen.getByRole('main');
    const rows = [...main.querySelectorAll('tbody tr')];
    expect(rows).toHaveLength(8);
    for (const row of rows) {
      const path = row.querySelector('th a')!.getAttribute('href')!;
      const entry = economicsComparison[path];
      expect(entry.sourceUrl).toMatch(/^https:\/\//);
      expect(entry.checkedAt).toMatch(/^2026-\d\d-\d\d$/);
      expect([...row.querySelectorAll('td')].map((cell) => cell.textContent)).toEqual(entry.cells);
    }
    expect(main.querySelector('table bdi[dir=ltr]')?.textContent).toBe('640–659');
    expect(main.textContent).not.toMatch(/מקור|לא פורסם|מובטח|לאתר המוסד|נבדק/);
    expect(main.querySelectorAll('a[href="/sekhem-calculator"]')).toHaveLength(2);
    const metadata = await generateMetadata({ params });
    expect(metadata.description).toContain(`ב-${rows.length} מוסדות`);
    const graph = JSON.parse(
      container.querySelector('script[type="application/ld+json"]')!.textContent!,
    )['@graph'];
    expect(graph).toContainEqual(
      expect.objectContaining({
        '@type': 'WebPage',
        name: `${metadata.title} | MyWay`,
        dateModified: '2026-12-10',
      }),
    );
    const faq = graph.filter((node: { '@type': string }) => node['@type'] === 'FAQPage');
    expect(faq).toHaveLength(1);
    expect(faq[0].mainEntity).toEqual(
      economicsFaq.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    );
    expect([...main.querySelectorAll('dt, dd')].map((node) => node.textContent)).toEqual(
      economicsFaq.flatMap(({ question, answer }) => [question, answer]),
    );
  });

  it('keeps the BGU economics alternative and conditional math exemption on both pages', async () => {
    for (const programId of ['economics', 'bgu_economics']) {
      const page = render(await ProgramPage({ params: Promise.resolve({ programId }) }));
      const text = page.container.querySelector('main')!.textContent;
      expect(text).toContain('סכם כמותי 640 ופסיכומטרי 570');
      expect(text).toContain('ממוצע בגרות 107 ומתמטיקה 5 יחידות בציון 75 או 4 יחידות בציון 85');
      expect(text).toContain(
        '130 בפרק הכמותי מחליף את דרישת המתמטיקה בתנאי שיש ציון עובר ב-4 או 5 יחידות',
      );
      expect(text).not.toContain('מתמטיקה — מומלץ');
      page.unmount();
    }
  });

  it('renders the sourced nine-row psychology comparison and matching visible FAQ schema', async () => {
    const { container } = render(
      await ProgramPage({ params: Promise.resolve({ programId: 'psychology' }) }),
    );
    const table = screen.getByRole('table', { name: /תנאי קבלה לתואר ראשון/ });
    const rows = within(table).getAllByRole('row').slice(1);
    expect(rows).toHaveLength(9);
    for (const [index, row] of rows.entries()) {
      const source = psychologyComparisonRows[index];
      expect(within(row).getByRole('link', { name: source.institution }).getAttribute('href')).toBe(
        `/programs/${source.programId}`,
      );
      expect(row.textContent).not.toContain(source.checkedDate);
      expect(within(row).queryByRole('link', { name: 'לאתר המוסד' })).toBeNull();
    }
    expect(table.textContent).toContain('מסלול אופק ללא פסיכומטרי');
    const huji = rows.find((row) => row.textContent?.includes('האוניברסיטה העברית בירושלים'))!;
    const hujiBagrut = huji.querySelectorAll('td')[1];
    expect(hujiBagrut.textContent).toContain('113');
    expect(hujiBagrut.textContent).toContain('109.5');
    expect(hujiBagrut.textContent).not.toContain('—');
    expect(table.textContent).toContain('ציון התאמה: סף קבלה 660, סף דחייה 659');
    expect(container.textContent).not.toMatch(/נכון ל/);
    expect(table.textContent).toContain('מדעי ההתנהגות (B.A.)');
    const ariel = rows.find((row) => row.textContent?.includes('אוניברסיטת אריאל'))!;
    expect(ariel.textContent).not.toMatch(/לא אומת|בדקו באתר המוסד/);
    expect(ariel.textContent).toContain('משולב 580');
    expect(ariel.querySelectorAll('td')[1].textContent).toContain('בגרות 97 לפחות');
    expect(ariel.querySelector('bdi[dir="ltr"]')).not.toBeNull();
    expect(
      within(table)
        .getByRole('link', { name: 'הקריה האקדמית אונו — מדעי ההתנהגות (B.A.)' })
        .querySelector('bdi[dir="ltr"]')?.textContent,
    ).toBe('(B.A.)');
    expect(screen.queryByRole('heading', { name: 'מוסדות לימוד' })).toBeNull();
    const graph = JSON.parse(
      container.querySelector('script[type="application/ld+json"]')!.textContent!,
    )['@graph'];
    const psychologyProgram = graph.find(
      (node: { '@type': string }) => node['@type'] === 'EducationalOccupationalProgram',
    );
    expect(psychologyProgram.provider).toHaveLength(8);
    expect(
      psychologyProgram.provider.some((provider: { name: string }) =>
        provider.name.includes('אונו'),
      ),
    ).toBe(false);
    const faq = graph.find((node: { '@type': string }) => node['@type'] === 'FAQPage');
    expect(
      faq.mainEntity.map((item: { name: string; acceptedAnswer: { text: string } }) => [
        item.name,
        item.acceptedAnswer.text,
      ]),
    ).toEqual(psychologyFaq.map(({ question, answer }) => [question, answer]));
    const visibleFaq = screen.getByRole('heading', { name: 'שאלות נפוצות' }).closest('section')!;
    expect([...visibleFaq.querySelectorAll('dt, dd')].map((node) => node.textContent)).toEqual(
      psychologyFaq.flatMap(({ question, answer }) => [question, answer]),
    );
  });

  it('keeps the Ono programme degree identity and Haifa conditional Ofek route visible', async () => {
    const ono = render(
      await ProgramPage({ params: Promise.resolve({ programId: 'ono_psychology' }) }),
    );
    expect(screen.getByRole('heading', { level: 1, name: 'מדעי ההתנהגות (B.A.)' })).toBeTruthy();
    expect(ono.container.textContent).toContain('לא תואר ראשון בפסיכולוגיה');
    ono.unmount();
    render(await ProgramPage({ params: Promise.resolve({ programId: 'haifa_psychology' }) }));
    const ofek = screen
      .getByRole('heading', { name: 'מסלול אופק בפסיכולוגיה — ללא פסיכומטרי' })
      .closest('section')!;
    expect(ofek.textContent).toContain('לומדים על תנאי');
    expect(ofek.textContent).toContain('2–3 קורסים בציון 75 לפחות');
    expect(ofek.querySelector('bdi[dir="ltr"]')?.textContent).toBe('2–3');
    expect(ofek.querySelector('a')).toBeNull();
    expect(haifaPsychologyOfekUrl).toMatch(/^https:\/\/admissions\.haifa\.ac\.il\//);
    const related = screen.getByRole('heading', { name: 'מסלולים נוספים' }).closest('section')!;
    expect(within(related).queryByRole('link', { name: /אונו/ })).toBeNull();
  });

  it('serves the sourced Ono page through the existing static route fallback when the active catalogue lacks it', async () => {
    vi.mocked(listCataloguePrograms).mockResolvedValue({
      data: getStaticCataloguePrograms().filter((program) => program.id !== 'ono_psychology'),
      meta: { catalogueSource: 'database' },
    });
    render(await ProgramPage({ params: Promise.resolve({ programId: 'ono_psychology' }) }));
    expect(screen.getByRole('heading', { level: 1, name: 'מדעי ההתנהגות (B.A.)' })).toBeTruthy();
    expect(screen.getByText(/לא תואר ראשון בפסיכולוגיה/)).toBeTruthy();
  });

  it('corrects the stale Ono psychology label in DB-mode presentation without claiming Ono awards a psychology BA', async () => {
    vi.mocked(listCataloguePrograms).mockResolvedValue({
      data: getStaticCataloguePrograms().map((program) =>
        program.id === 'ono_psychology'
          ? { ...program, name: 'פסיכולוגיה', admissionRequirements: ['תנאים ישנים'] }
          : program,
      ),
      meta: { catalogueSource: 'database' },
    });
    const ono = render(
      await ProgramPage({ params: Promise.resolve({ programId: 'ono_psychology' }) }),
    );
    expect(screen.getByRole('heading', { level: 1, name: 'מדעי ההתנהגות (B.A.)' })).toBeTruthy();
    expect(ono.container.textContent).not.toContain('תנאים ישנים');
    ono.unmount();
    const hub = render(await ProgramPage({ params: Promise.resolve({ programId: 'psychology' }) }));
    const graph = JSON.parse(
      hub.container.querySelector('script[type="application/ld+json"]')!.textContent!,
    )['@graph'];
    const psychologyProgram = graph.find(
      (node: { '@type': string }) => node['@type'] === 'EducationalOccupationalProgram',
    );
    expect(psychologyProgram.provider).toHaveLength(8);
    expect(
      psychologyProgram.provider.some((provider: { name: string }) =>
        provider.name.includes('אונו'),
      ),
    ).toBe(false);
  });

  it('shows seven prep comparisons with BIU, Ruppin and SCE filled, engineering mechina section, and 4-item FAQ schema', async () => {
    const params = Promise.resolve({ programId: 'prep' });
    const metadata = await generateMetadata({ params });
    expect(metadata.title).toBe('מכינה קדם־אקדמית ומכינה להנדסה: השוואה ותנאי קבלה');
    expect(metadata.openGraph?.title).toBe('מכינה קדם־אקדמית ומכינה להנדסה: השוואה ותנאי קבלה');
    expect(metadata.description).toBe(
      'בחרו את המכינה הקדם־אקדמית שתכין אתכם לתואר. השוו תחומי לימוד, משך לימודים ותנאי קבלה, כולל מכינות להנדסה, ומצאו את המסלול שלכם.',
    );
    expect(metadata.openGraph?.description).toBe(metadata.description);
    expect(metadata.twitter?.description).toBe(metadata.description);
    expect(metadata.alternates?.canonical).toBe('/programs/prep');

    const { container } = render(await ProgramPage({ params }));
    const main = screen.getByRole('main');
    const h1 = within(main).getByRole('heading', {
      level: 1,
      name: 'מכינה קדם־אקדמית: מה כל מכינה מחליפה, ומה צריך כדי להיכנס',
    });
    const answerBlock = h1.nextElementSibling!;
    expect(answerBlock.tagName).toBe('P');
    expect(answerBlock.textContent).toBe(
      'בחרו מכינה קדם־אקדמית שתכין אתכם לתואר שאתם רוצים. במכינה תבנו בסיס לימודי חזק ותרכשו הרגלי למידה אקדמיים. בטבלה תשוו בין המכינות לפי התחומים, משך הלימודים, מה תעודת המכינה מחליפה ומה נדרש כדי להיכנס. מצאו את המסלול שלכם והתחילו את הדרך לתואר.',
    );
    const answerWords = answerBlock.textContent!.trim().split(/\s+/).length;
    expect(answerWords).toBeGreaterThanOrEqual(40);
    expect(answerWords).toBeLessThanOrEqual(60);

    const table = screen.getByRole('table', { name: 'השוואת מכינות' });
    expect(within(table).getAllByRole('row')).toHaveLength(8);
    expect(within(table).getByText('תעודת הבגרות')).toBeTruthy();
    expect(within(table).getByText('500 לפחות בפסיכומטרי או במימ״ד')).toBeTruthy();

    const cellValues = (id: string) =>
      [
        ...table.querySelector(`a[href="/programs/${id}"]`)!.closest('tr')!.querySelectorAll('td'),
      ].map((cell) =>
        [...cell.childNodes]
          .filter((node) => !(node instanceof HTMLElement && node.classList.contains('md:hidden')))
          .map((node) => node.textContent)
          .join(''),
      );

    expect(cellValues('biu_prep')).toEqual([
      'תעודת הבגרות בלבד בקבלה לתואר ראשון באוניברסיטת בר־אילן ובאוניברסיטת תל־אביב. המכינה אינה מחליפה את הפסיכומטרי.',
      '',
      'מדעי החברה והרוח, מדעי הטבע והחיים, הנדסה ומדעים מדויקים',
      '9 חודשים (11.10.2026–31.07.2027, כולל בחינות)',
    ]);
    const prepBdiTexts = [...main.querySelectorAll('bdi[dir="ltr"]')].map(
      (node) => node.textContent,
    );
    expect(prepBdiTexts).toContain('11.10.2026–31.07.2027');
    expect(prepBdiTexts).toContain('55–64');
    expect(cellValues('ruppin_prep')).toEqual([
      '',
      'קבלה למכינה ללא פסיכומטרי',
      'הנדסה ומדעים; ניהול, כלכלה ומדעי החברה',
      '8 חודשים (שנתית) או 21 שבועות (סמסטריאלית, מפברואר)',
    ]);
    expect(cellValues('sce_prep')).toEqual([
      '',
      '500 לפחות בפסיכומטרי או בפסיכוטכני',
      'הנדסה',
      '9 חודשים (מכינה דו־סמסטריאלית)',
    ]);
    const sapirCells = [
      ...table
        .querySelector('a[href="/programs/sapir_prep"]')!
        .closest('tr')!
        .querySelectorAll('td'),
    ];
    expect(sapirCells).toHaveLength(4);
    expect(sapirCells.every((cell) => cell.innerHTML === '')).toBe(true);

    const comparisonSection = table.closest('section')!;
    const engineeringHeading = within(main).getByRole('heading', {
      level: 2,
      name: 'מכינה להנדסה',
    });
    expect(engineeringHeading.id).toBe('engineering');
    const engineeringSection = engineeringHeading.closest('section')!;
    expect(engineeringSection.getAttribute('aria-labelledby')).toBe('engineering');
    const fundingSection = within(main)
      .getByRole('heading', { level: 2, name: 'סיוע במימון המכינה' })
      .closest('section')!;
    expect(comparisonSection.nextElementSibling).toBe(engineeringSection);
    expect(engineeringSection.nextElementSibling).toBe(fundingSection);

    const engAnswer = engineeringHeading.nextElementSibling!;
    expect(engAnswer.tagName).toBe('P');
    expect(engAnswer.textContent).toBe(
      'מחפשים מכינה להנדסה? מכינה להנדסה מכינה אתכם לדרישות האקדמיות של לימודי הנדסה ומחזקת את הבסיס הלימודי שלכם לפני התואר. ברשימה כאן תמצאו מסלולי מכינה להנדסה, ותשוו בין משך הלימודים ובין הדרישות בפסיכומטרי. בחרו מסלול, בדקו את תנאי הקבלה והתקדמו בדרך שלכם להנדסה.',
    );
    const engWords = engAnswer.textContent!.trim().split(/\s+/).length;
    expect(engWords).toBeGreaterThanOrEqual(40);
    expect(engWords).toBeLessThanOrEqual(60);

    const engItems = within(engineeringSection).getAllByRole('listitem');
    expect(engItems).toHaveLength(5);
    expect(
      engItems.map((item) => {
        const anchor = item.querySelector('a')!;
        return [anchor.getAttribute('href'), anchor.textContent];
      }),
    ).toEqual([
      ['/programs/huji_prep', 'מכינה למדעים מדויקים ולהנדסה באוניברסיטה העברית'],
      ['/programs/biu_prep', 'מכינה להנדסה ולמדעים מדויקים באוניברסיטת בר־אילן'],
      ['/programs/braude_prep', 'מכינה ייעודית להנדסה באורט בראודה'],
      ['/programs/ruppin_prep', 'מכינה להנדסה ולמדעים במרכז האקדמי רופין'],
      ['/programs/sce_prep', 'מכינה דו־סמסטריאלית להנדסה ב-SCE'],
    ]);
    expect(engineeringSection.querySelector('a[href="/programs/telhai_prep"]')).toBeNull();
    expect(engineeringSection.querySelector('a[href="/programs/sapir_prep"]')).toBeNull();
    expect(
      within(engineeringSection)
        .getByRole('link', { name: 'תחומי לימודי ההנדסה והמוסדות שמציעים אותם' })
        .getAttribute('href'),
    ).toBe('/programs/engineering');

    expect(
      screen.getByRole('link', { name: 'חישוב סכם מהבגרות והפסיכומטרי' }).getAttribute('href'),
    ).toBe('/sekhem-calculator');
    expect(screen.queryByText(/ציון מכינה במחשבון/)).toBeNull();
    expect(container.textContent).not.toMatch(
      /מקור|נבדק|שבדקנו|עודכן לאחרונה|התנאים המחייבים באתר המוסד/,
    );
    expect(
      screen.queryByRole('link', { name: 'תנאי הזכאות ואופן ההגשה באתר משרד הביטחון' }),
    ).toBeNull();
    expect(prepFundingUrl).toMatch(/mod\.gov\.il/);
    expect(container.textContent).toContain('80%');

    const graph = JSON.parse(
      container.querySelector('script[type="application/ld+json"]')!.textContent!,
    )['@graph'];
    const faqs = graph.filter((node: { '@type': string }) => node['@type'] === 'FAQPage');
    expect(faqs).toHaveLength(1);
    expect(faqs[0].mainEntity).toHaveLength(4);
    const visibleFaq = screen
      .getByRole('heading', { level: 2, name: 'שאלות נפוצות על מכינות קדם־אקדמיות' })
      .closest('section')!;
    expect(visibleFaq.querySelector('h2')?.id).toBe('prep-faq');
    expect([...visibleFaq.querySelectorAll('dt, dd')].map((node) => node.textContent)).toEqual(
      faqs[0].mainEntity.flatMap((item: { name: string; acceptedAnswer: { text: string } }) => [
        item.name,
        item.acceptedAnswer.text,
      ]),
    );
  });

  it('renders prep child admission content, updated meta descriptions, and internal links across all 7 prep pages', async () => {
    const expectedDescriptions: Record<string, string> = {
      huji_prep:
        'המכינה הקדם־אקדמית באוניברסיטה העברית מחליפה את תעודת הבגרות ונמשכת כ־9 חודשים. הכירו את המסלולים ותנאי הכניסה ובחרו את הדרך שלכם לתואר.',
      biu_prep:
        'המכינה הקדם־אקדמית באוניברסיטת בר־אילן מחליפה את תעודת הבגרות. בחרו אחד משלושה מסלולים של 9 חודשים, או התחילו בקדם־מכינה.',
      braude_prep:
        'המכינה הייעודית להנדסה באורט בראודה מחליפה את תעודת הבגרות ומכינה אתכם ללימודי הנדסה. בדקו את תנאי הקבלה והתחילו את הדרך לתואר.',
      ruppin_prep:
        'התחילו מכינה קדם־אקדמית ברופין ללא פסיכומטרי: 8 חודשים במסלול השנתי או 21 שבועות במסלול של פברואר. בדקו את תנאי הקבלה ובחרו מסלול.',
      sapir_prep:
        'מתעניינים במכינה קדם־אקדמית במכללה האקדמית ספיר? השאירו פרטים לשיחה עם המוסד, והשוו בין המכינות הקדם־אקדמיות ב-MyWay כדי לבחור את הדרך שלכם לתואר.',
      telhai_prep:
        'המכינה הקדם־אקדמית בתל־חי מחליפה את תעודת הבגרות לצורך קבלה לפקולטה למדעי הרוח והחברה. הכירו את תנאי הקבלה והתחילו את הדרך שלכם לתואר.',
      sce_prep:
        'המכינה הדו־סמסטריאלית להנדסה ב-SCE מכינה אתכם ללימודי הנדסה במשך 9 חודשים, באשדוד ובבאר שבע. בדקו את תנאי הקבלה ומועדי הפתיחה.',
    };
    const expectedLinks: Record<string, { href: string; anchor: string; sentence: string }> = {
      huji_prep: {
        href: '/programs/prep#engineering',
        anchor: 'השוואת מכינות להנדסה',
        sentence: 'מתכוונים ללמוד הנדסה? עברו אל השוואת מכינות להנדסה ובחרו את המסלול שלכם.',
      },
      biu_prep: {
        href: '/programs/prep#engineering',
        anchor: 'השוואת מכינות להנדסה',
        sentence: 'מתכוונים ללמוד הנדסה? עברו אל השוואת מכינות להנדסה ובחרו את המסלול שלכם.',
      },
      braude_prep: {
        href: '/programs/prep#engineering',
        anchor: 'השוואת מכינות להנדסה',
        sentence: 'מתכוונים ללמוד הנדסה? עברו אל השוואת מכינות להנדסה ובחרו את המסלול שלכם.',
      },
      ruppin_prep: {
        href: '/programs/prep#engineering',
        anchor: 'השוואת מכינות להנדסה',
        sentence: 'מתכוונים ללמוד הנדסה? עברו אל השוואת מכינות להנדסה ובחרו את המסלול שלכם.',
      },
      telhai_prep: {
        href: '/programs/prep#engineering',
        anchor: 'השוו את המכינות להנדסה',
        sentence: 'מחפשים מכינה להנדסה? השוו את המכינות להנדסה.',
      },
      sce_prep: {
        href: '/programs/prep#engineering',
        anchor: 'השוואת מכינות להנדסה',
        sentence: 'מתכוונים ללמוד הנדסה? עברו אל השוואת מכינות להנדסה ובחרו את המסלול שלכם.',
      },
      sapir_prep: {
        href: '/programs/prep',
        anchor: 'השוואת מכינות קדם־אקדמיות לפי תחום ומשך לימודים',
        sentence: 'בוחרים מכינה לתואר? כאן תמצאו השוואת מכינות קדם־אקדמיות לפי תחום ומשך לימודים.',
      },
    };

    for (const [programId, expectedDesc] of Object.entries(expectedDescriptions)) {
      const params = Promise.resolve({ programId });
      const metadata = await generateMetadata({ params });
      expect(metadata.description, programId).toBe(expectedDesc);
      expect(metadata.openGraph?.description, programId).toBe(expectedDesc);
      expect(metadata.twitter?.description, programId).toBe(expectedDesc);
      expect(JSON.stringify(metadata), programId).not.toContain('התנאים המחייבים באתר המוסד');

      const { container, unmount } = render(await ProgramPage({ params }));
      const html = container.innerHTML;
      expect(html, programId).not.toContain('התנאים המחייבים באתר המוסד');
      expect(container.textContent, programId).not.toMatch(/מקור|נבדק|שבדקנו/);
      const graph = JSON.parse(
        container.querySelector('script[type="application/ld+json"]')!.textContent!,
      )['@graph'];
      expect(
        graph.some((node: { '@type': string }) => node['@type'] === 'FAQPage'),
        programId,
      ).toBe(false);

      const allPrepsLink = screen.getByRole('link', { name: 'השוואת כל המכינות' });
      expect(allPrepsLink.getAttribute('href')).toBe('/programs/prep');
      const linkParagraph = allPrepsLink.nextElementSibling!;
      expect(linkParagraph.tagName).toBe('P');
      expect(linkParagraph.textContent).toBe(expectedLinks[programId].sentence);
      const inlineLink = within(linkParagraph as HTMLElement).getByRole('link', {
        name: expectedLinks[programId].anchor,
      });
      expect(inlineLink.getAttribute('href')).toBe(expectedLinks[programId].href);

      if (['biu_prep', 'ruppin_prep', 'sce_prep'].includes(programId)) {
        const h1 = screen.getByRole('heading', { level: 1 });
        const answer = h1.nextElementSibling!;
        expect(answer.tagName).toBe('P');
        const words = answer.textContent!.trim().split(/\s+/).length;
        expect(words, programId).toBeGreaterThanOrEqual(40);
        expect(words, programId).toBeLessThanOrEqual(60);
        const contentBox = container.querySelector(`[data-prep-content="${programId}"]`)!;
        expect(contentBox, programId).toBeTruthy();
        expect(
          contentBox.compareDocumentPosition(allPrepsLink) & Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
        if (programId === 'biu_prep') {
          expect(container.textContent).not.toContain('עדכנו אותי כשיתפרסמו תנאי הקבלה');
          expect(contentBox.textContent).toContain('תעודת הבגרות בלבד');
          expect(contentBox.textContent).toContain('המכינה אינה מחליפה את הפסיכומטרי.');
          expect(contentBox.textContent).toContain('תנאי קבלה לקדם־מכינה');
          expect(contentBox.textContent).toContain('ציון 105 במבחן יע״ל');
          const bdiTexts = [...contentBox.querySelectorAll('bdi[dir="ltr"]')].map(
            (node) => node.textContent,
          );
          expect(bdiTexts).toContain('11.10.2026–31.07.2027');
          expect(bdiTexts).toContain('30–38');
        }
        if (programId === 'ruppin_prep') {
          expect(contentBox.textContent).toContain('תנאי קבלה למכינה השנתית, תשפ״ח');
          expect(contentBox.textContent).toContain('תנאי קבלה למכינה הסמסטריאלית, פברואר 2027');
          expect(contentBox.textContent).toContain(
            'מהמכינה השנתית לתואר בהנדסה או במדעי המחשב, תשפ״ט',
          );
          expect(contentBox.textContent).toContain('ציון 60 לפחות באנגלית');
        }
        if (programId === 'sce_prep') {
          expect(contentBox.textContent).toContain('תנאי קבלה למכינה הדו־סמסטריאלית');
          expect(contentBox.textContent).toContain('אשדוד או באר שבע.');
          expect(contentBox.textContent).toContain('אמירנט (אמיר״ם בעבר)');
          const bdiTexts = [...contentBox.querySelectorAll('bdi[dir="ltr"]')].map(
            (node) => node.textContent,
          );
          expect(bdiTexts).toContain('55–64');
        }
      } else {
        expect(container.querySelector(`[data-prep-content]`)).toBeNull();
      }
      unmount();
    }

    for (const [programId, path] of [
      ['huji_prep', 'mechina.huji.ac.il/'],
      ['braude_prep', 'w3.braude.ac.il/department/mechina/'],
      ['telhai_prep', 'www.telhai.ac.il/%D7%9E%D7%9B%D7%99%D7%A0%D7%94_'],
    ]) {
      const { unmount } = render(await ProgramPage({ params: Promise.resolve({ programId }) }));
      expect(screen.getByRole('link', { name: 'לאתר המוסד' }).getAttribute('href')).toContain(path);
      unmount();
    }
    const sapir = render(
      await ProgramPage({ params: Promise.resolve({ programId: 'sapir_prep' }) }),
    );
    expect(screen.queryByRole('link', { name: 'לאתר המוסד' })).toBeNull();
    expect(sapir.container.querySelector('[data-prep-content]')).toBeNull();
    sapir.unmount();
  });

  it('links from /programs/engineering to the engineering mechina section in the exact placement', async () => {
    render(await ProgramPage({ params: Promise.resolve({ programId: 'engineering' }) }));
    const cyberParagraph = screen
      .getByRole('link', { name: 'לעמוד אבטחת מידע וסייבר' })
      .closest('p')!;
    const prepParagraph = cyberParagraph.nextElementSibling!;
    expect(prepParagraph.tagName).toBe('P');
    expect(prepParagraph.textContent).toBe(
      'רוצים להכין את עצמכם לתואר? קראו על מכינה להנדסה: השוואת מסלולים ותנאי קבלה.',
    );
    expect(
      within(prepParagraph as HTMLElement)
        .getByRole('link', { name: 'מכינה להנדסה: השוואת מסלולים ותנאי קבלה' })
        .getAttribute('href'),
    ).toBe('/programs/prep#engineering');
    expect(prepParagraph.nextElementSibling?.tagName).toBe('H2');
    expect(prepParagraph.nextElementSibling?.textContent).toBe('הנדסת תוכנה או מדעי המחשב?');
  });
  it('renders Danon’s culinary programme link and the existing beginner note', async () => {
    render(await ProgramPage({ params: Promise.resolve({ programId: 'danon_culinary' }) }));
    expect(screen.getByRole('link', { name: 'לאתר המוסד' }).getAttribute('href')).toBe(
      'https://www.danon.org.il/cuisine/?utm_source=myway&utm_medium=referral',
    );
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      DANON_BEGINNER_REQUIREMENT,
    ]);
    expect(screen.queryByText(/עודכן לאחרונה:/)).toBeNull();
    expect(screen.queryByRole('link', { name: 'בדקו אם אתם מתקבלים' })).toBeNull();
    expect(screen.getByRole('link', { name: 'מה מתאים לי?' })).toBeTruthy();
  });

  it('omits the removed Ono note rather than rendering an empty list item', async () => {
    const { container } = render(
      await ProgramPage({ params: Promise.resolve({ programId: 'ono_law' }) }),
    );
    // Approved copy update, Amit via Jorje 2026-10-29 (sales-copy rows 39)
    expect(
      screen.queryByText(
        'המחשבון בודק רק ממוצע בגרות ופסיכומטרי. מסלול גיל 30+, תואר קודם ואפיק המעבר לא נבדקים בו.',
      ),
    ).toBeNull();
    // Approved copy update, Amit via Jorje 2026-10-29 (sales-copy rows 39)
    expect([...container.querySelectorAll('li')].every((item) => item.textContent?.trim())).toBe(
      true,
    );
    expect(screen.getByText(/אפיק מעבר לאקדמיה:/)).toBeTruthy();
  });
  it('renders public program content and links into app routes', async () => {
    const program = getStaticCataloguePrograms()[0];

    render(await ProgramPage({ params: Promise.resolve({ programId: program.id }) }));

    expect(screen.getByRole('heading', { name: program.name })).toBeTruthy();
    // Approved copy update, Amit via Jorje 2026-10-29 (sales-copy rows 37)
    expect(screen.getByRole('link', { name: 'בדקו מסלולים נתמכים' }).getAttribute('href')).toBe(
      `/app/calculator?program=${encodeURIComponent(program.id)}`,
    );
    // Approved copy update, Amit via Jorje 2026-10-29 (sales-copy rows 38)
    expect(screen.getByRole('link', { name: 'מה מתאים לי?' }).getAttribute('href')).toBe(
      '/app/assessment',
    );
    expect(screen.queryByText('savedProgramIds')).toBeNull();
  });

  const educationTracks = [
    'early_childhood',
    'special_early_childhood',
    'primary_education',
    'secondary_education',
    'special_education',
    'non_formal_education',
    'english_teaching',
    'art_teaching',
    'art_education',
  ];

  it('explains teaching degrees, links every education track and publishes the visible FAQ', async () => {
    const params = Promise.resolve({ programId: 'education' });
    const { container } = render(await ProgramPage({ params }));
    const metadata = await generateMetadata({ params });
    expect(metadata.title).toBe('מה זה תואר B.Ed.? מסלולי חינוך והוראה ותנאי קבלה');
    expect(metadata.openGraph?.title).toBe(metadata.title);
    expect(metadata.alternates?.canonical).toBe('/programs/education');
    const main = screen.getByRole('main');
    expect(main.querySelector('h1')?.textContent).toBe('לימודי חינוך והוראה: B.Ed. ו-B.A.');
    const headings = [...main.querySelectorAll('h2')];
    expect(headings.map((heading) => heading.textContent?.trim())).toEqual([
      'מה זה תואר B.Ed.?',
      'בחרו מסלול לפי גיל',
      'מוסדות לימוד',
      'שאלות נפוצות על לימודי הוראה',
    ]);
    const answer = headings[0].nextElementSibling!.textContent!;
    expect(answer).toMatch(/B\.Ed\..*תעודת הוראה.*B\.A\./);
    const count = answer.trim().split(/\s+/).length;
    expect(count).toBeGreaterThanOrEqual(40);
    expect(count).toBeLessThanOrEqual(60);
    const tracks = within(main).getByRole('navigation', { name: 'בחרו מסלול לפי גיל' });
    expect([...tracks.querySelectorAll('a')].map((link) => link.getAttribute('href'))).toEqual(
      educationTracks.map((id) => '/programs/' + id),
    );
    expect(main.querySelector('a[href="/without-psychometric"]')).not.toBeNull();
    expect(main.querySelector('a[href^="http"]')).toBeNull();
    expect(main.textContent).not.toMatch(/מקור|נבדק|עודכן|מינימום ארצי|רישיון/);
    const graph = JSON.parse(
      container.querySelector('script[type="application/ld+json"]')!.textContent!,
    )['@graph'];
    expect(graph.map((node: { '@type': string }) => node['@type'])).toEqual(
      expect.arrayContaining(['BreadcrumbList', 'EducationalOccupationalProgram']),
    );
    const questions = [...headings[3].parentElement!.querySelectorAll('h3')];
    expect(questions).toHaveLength(3);
    const faq = graph.filter((node: { '@type': string }) => node['@type'] === 'FAQPage');
    expect(faq).toHaveLength(1);
    expect(faq[0].mainEntity).toEqual(
      questions.map((question) => ({
        '@type': 'Question',
        name: question.textContent,
        acceptedAnswer: { '@type': 'Answer', text: question.nextElementSibling!.textContent },
      })),
    );
  });

  it.each(educationTracks)('links %s back to the education guide once', async (programId) => {
    render(await ProgramPage({ params: Promise.resolve({ programId }) }));
    const links = screen.getByRole('main').querySelectorAll('a[href="/programs/education"]');
    expect(links).toHaveLength(1);
    expect(links[0].textContent).toBe('כל מסלולי החינוך וההוראה');
  });

  it('renders the approved data science comparison before institution cards with its metadata', async () => {
    const { container } = render(
      await ProgramPage({ params: Promise.resolve({ programId: 'datascience' }) }),
    );
    const heading = screen.getByRole('heading', { level: 1, name: /לימודי מדעי הנתונים/ });
    expect(heading.textContent).toBe('לימודי מדעי הנתונים (B.Sc.)');
    const answer = heading.nextElementSibling!;
    expect(answer.tagName).toBe('P');
    expect(answer.textContent).not.toMatch(/\d/);
    expect(answer.textContent.split(/\s+/)).toHaveLength(50);
    const comparison = screen
      .getByRole('heading', {
        name: 'מדעי הנתונים או מדעי המחשב — מה מתאים לכם?',
      })
      .closest('section')!;
    expect(comparison.textContent).toContain(
      'רוצים לבנות תוכנות ומערכות, או להפיק תובנות מנתונים?',
    );
    const table = within(comparison).getByRole('table');
    expect(within(table).getAllByRole('row')).toHaveLength(4);
    expect(
      within(table).getByRole('rowheader', { name: 'נושאים שכדאי לחפש בתוכנית' }),
    ).toBeTruthy();
    expect(
      within(comparison)
        .getByRole('link', { name: 'השוו תוכניות במדעי המחשב' })
        .getAttribute('href'),
    ).toBe('/programs/cs');
    expect(
      within(comparison)
        .getByRole('link', { name: 'בדקו את הציונים שלכם במחשבון הסכם' })
        .getAttribute('href'),
    ).toBe('/sekhem-calculator');
    expect(
      within(comparison).queryByRole('link', { name: 'על ההבדל בין התחומים — האקדמית גליל מערבי' }),
    ).toBeNull();
    expect(
      within(comparison).queryByRole('link', {
        name: 'מדע הנתונים — המסלול האקדמי המכללה למינהל',
      }),
    ).toBeNull();
    expect(datascienceReferences.galilee).toMatch(/wgalil\.ac\.il/);
    expect(datascienceReferences.colman).toMatch(/colman\.ac\.il/);
    expect(screen.queryByRole('link', { name: 'בדקו אם אתם מתקבלים' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'חשבו סכם לתוכנית הזו' })).toBeNull();
    const institutions = screen.getByRole('heading', { name: 'מוסדות לימוד' });
    expect(
      comparison.compareDocumentPosition(institutions) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(container.querySelectorAll('script[type="application/ld+json"]')).toHaveLength(1);
    expect(
      await generateMetadata({ params: Promise.resolve({ programId: 'datascience' }) }),
    ).toMatchObject({
      title: 'לימודי מדעי הנתונים: איפה לומדים ותנאי קבלה',
      description:
        'לימודי מדעי הנתונים: סף הקבלה, אפיקים בלי פסיכומטרי ודרישות מתמטיקה באוניברסיטת תל אביב, באוניברסיטה העברית, בטכניון ובבן-גוריון, וההבדל ממדעי המחשב.',
      alternates: { canonical: '/programs/datascience' },
    });
  });

  it('maps the data science degree catalogue to the table, cards, metadata and FAQ', async () => {
    const programs = getStaticCataloguePrograms();
    const institutions = getStaticCatalogueInstitutions();
    const additions: [InstitutionId, string, string[]][] = [
      ['haifa', 'haifa_datascience', ['סכם 700 לפחות; ציונים 680–699 נמצאים בטווח ההמתנה.']],
      [
        'afeka',
        'afeka_datascience',
        [
          'קבלה על סמך פסיכומטרי: פסיכומטרי 620 לפחות (שקלול רב-תחומי או דגש כמותי) וציון 115 לפחות בחלק הכמותי; מתמטיקה 4 יחידות בציון 80 לפחות, 5 יחידות בציון 70 לפחות או מכינה במתמטיקה בציון 70 לפחות.',
          'קבלה על סמך פסיכומטרי עם מקצוע מדעי מוגבר: פסיכומטרי 600 לפחות (שקלול רב-תחומי או דגש כמותי) וציון 115 לפחות בחלק הכמותי, עם אותן דרישות מתמטיקה ומקצוע מדעי מוגבר.',
        ],
      ],
      [
        'sapir',
        'sapir_datascience',
        [
          'קבלה מן המניין: תעודת בגרות מלאה, ציון 90 לפחות בבגרות במתמטיקה ב-5 יחידות, וראיון קבלה.',
        ],
      ],
      [
        'colman',
        'colmgmt_datascience',
        [
          'קבלה אוטומטית, מסלול בגרות: ממוצע בגרות משוקלל 85 לפחות, מתמטיקה 5 יחידות בציון 70 לפחות או 4 יחידות בציון 80 לפחות, ומעבר מבדק פנימי.',
        ],
      ],
    ];
    for (const [institutionId, id, admissionRequirements] of additions) {
      programs.push({
        id,
        institutionId,
        linkedInstitutionIds: [institutionId],
        institution: institutions.find((row) => row.id === institutionId)!.name,
        name: 'מדעי הנתונים',
        type: 'academic',
        category: 'מדעי המחשב',
        profileScore: programs.find((row) => row.id === 'datascience')!.profileScore,
        admissionType: 'requirements',
        admissionRequirements,
      });
    }
    vi.mocked(listCataloguePrograms).mockResolvedValue({
      data: programs,
      meta: { catalogueSource: 'database' },
    });
    const params = Promise.resolve({ programId: 'datascience' });
    const { container } = render(await ProgramPage({ params }));
    const main = screen.getByRole('main');
    const table = within(main).getByRole('table', { name: 'השוואת תנאי הקבלה למדעי הנתונים' });
    const expected = programs.filter(
      (p) => p.type === 'academic' && p.id.endsWith('_datascience') && p.isListed !== false,
    );
    const rows = Array.from(table.querySelectorAll('tbody tr'));
    expect(rows).toHaveLength(expected.length);
    const paths = expected.map((p) => '/programs/' + p.id).sort();
    for (const section of [
      table,
      ...['מוסדות לימוד', 'תנאי קבלה'].map((name) =>
        within(main).getByRole('heading', { name }).closest('section')!,
      ),
    ]) {
      expect(
        Array.from(section.querySelectorAll('a[href^="/programs/"]'), (a) =>
          a.getAttribute('href'),
        ).sort(),
      ).toEqual(paths);
    }
    const cells = (id: string) =>
      Array.from(
        table.querySelector(`a[href="/programs/${id}_datascience"]`)!.closest('tr')!.cells,
        (c) => c.textContent,
      );
    expect(cells('tau')[2]).toContain('689 (סף דחייה 688)');
    expect(cells('tau')[3]).toBe('');
    expect(cells('huji')[1]).toBe('סטטיסטיקה ומדע הנתונים');
    expect(cells('huji')[2]).toContain('20.750');
    expect(cells('technion').slice(1, 3)).toEqual(['הנדסת נתונים ומידע', 'סכם 91, חורף תשפ״ז']);
    expect(cells('bgu')[1]).toBe('מדעי המחשב – מגמת מדעי הנתונים');
    expect(cells('bgu')[2]).toContain('720 ופסיכומטרי 600');
    expect(cells('haifa')[2]).toContain('700');
    expect(cells('afeka')[2]).toMatch(/620.*600.*115/);
    expect(cells('sapir')[4]).toContain('90');
    expect(cells('colmgmt')[3]).toContain('85');
    expect(main.textContent).not.toMatch(/ITC|652|678|635|לא פורסם|מקור|לאתר המוסד/);
    expect(main.querySelector('a[href^="http"]')).toBeNull();
    expect(main.querySelector('a[href="/without-psychometric"]')).toBeTruthy();
    const graph = JSON.parse(
      container.querySelector('script[type="application/ld+json"]')!.textContent,
    )['@graph'];
    expect(JSON.stringify(graph)).not.toMatch(/itc_data_science|Israel Tech Challenge/);
    expect(graph[0].provider).toHaveLength(expected.length);
    expect(graph[0].provider).toContainEqual(
      expect.objectContaining({
        hasOfferCatalog: expect.objectContaining({
          itemListElement: expect.arrayContaining([
            expect.objectContaining({
              name: 'מדעי המחשב – מגמת מדעי הנתונים',
              url: expect.stringMatching(/\/programs\/bgu_datascience$/),
            }),
          ]),
        }),
      }),
    );
    const faq = within(main).getByRole('heading', { name: 'שאלות נפוצות' }).parentElement!;
    const questions = Array.from(faq.querySelectorAll('h3'));
    expect(questions).toHaveLength(2);
    expect(graph.filter((item: Record<string, string>) => item['@type'] === 'FAQPage')).toEqual([
      {
        '@type': 'FAQPage',
        mainEntity: questions.map((q) => ({
          '@type': 'Question',
          name: q.textContent,
          acceptedAnswer: { '@type': 'Answer', text: q.nextElementSibling!.textContent },
        })),
      },
    ]);
    const meta = await generateMetadata({ params });
    expect(meta.description).toContain(`ב-${expected.length} תוכניות`);
    expect(meta.description!.length).toBeLessThanOrEqual(160);
    expect(
      await generateMetadata({ params: Promise.resolve({ programId: 'colmgmt_datascience' }) }),
    ).toMatchObject({ title: expect.stringMatching(/: תנאי קבלה$/) });
  });

  it.each([
    ['huji_datascience', 'סטטיסטיקה ומדע הנתונים', '20.750'],
    ['technion_datascience', 'הנדסת נתונים ומידע', 'סכם 91'],
    ['bgu_datascience', 'מדעי המחשב – מגמת מדעי הנתונים', 'סכם כמותי 720'],
  ])('shows the correct %s programme and its requirements', async (programId, name, score) => {
    render(await ProgramPage({ params: Promise.resolve({ programId }) }));
    expect(screen.getByRole('heading', { level: 1, name })).toBeTruthy();
    const main = screen.getByRole('main');
    expect(main.textContent).toContain(score);
    expect(main.textContent).not.toMatch(/ITC|מתמטיקה — חובה|635|678|לאתר המוסד/);
  });

  it('matches the EE table to its ordered schema without ranking, FAQ or the old TAU calculator route', async () => {
    const params = Promise.resolve({ programId: 'ee' });
    const { container } = render(await ProgramPage({ params }));
    expect(screen.queryByRole('link', { name: 'בדקו אם אתם מתקבלים' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'חשבו סכם לתוכנית הזו' })).toBeNull();
    const table = screen.getByRole('table', { name: /איפה לומדים הנדסת חשמל/ });
    const rows = Array.from(table.querySelectorAll('tbody tr'));
    const ids = [
      'technion',
      'tau',
      'bgu',
      'biu',
      'ariel',
      'afeka',
      'huji',
      'hit',
      'braude',
      'sce',
      'jct',
    ];
    expect(rows.map((row) => row.querySelector('a')?.getAttribute('href'))).toEqual(
      ids.map((id) => `/programs/${id}_ee`),
    );
    expect(rows[1].textContent).toContain('5 יח״ל בציון 90 לפחות, או 4 יח״ל בציון 95');
    expect(rows[3].textContent).toContain('5 יח"ל מתמטיקה ופיזיקה — חובה');
    expect(rows[6].textContent).toContain('114 (ראויים לקידום 110.5)');
    expect(rows[6].textContent).toContain('23.750');
    expect(rows[9].textContent).toContain('מעל 75');
    expect(container.querySelector('main')?.textContent).not.toMatch(
      /שאלות נפוצות|מקור:|נבדק ב|הכי קל/,
    );
    const graph = JSON.parse(
      container.querySelector('script[type="application/ld+json"]')!.textContent!,
    )['@graph'];
    expect(graph.map((item: { '@type': string }) => item['@type'])).toEqual([
      'EducationalOccupationalProgram',
      'BreadcrumbList',
      'ItemList',
    ]);
    expect(graph[2].itemListElement).toEqual(
      ids.map((id, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: rows[i].querySelector('a')!.textContent,
        url: `https://findmyway.co.il/programs/${id}_ee`,
      })),
    );
    expect((await generateMetadata({ params })).description).toContain('ב-11 מוסדות');
  });

  it.each([
    ['huji_ee', '23.750'],
    ['hit_ee', '102'],
    ['braude_ee', 'ממוצע בגרות 95'],
    ['sce_ee', 'מעל 80'],
    ['jct_ee', '80 לקבלה תקינה'],
  ])('publishes %s with its own requirements and all EE siblings', async (programId, threshold) => {
    const { container } = render(await ProgramPage({ params: Promise.resolve({ programId }) }));
    expect(container.querySelector('main')?.textContent).toContain(threshold);
    expect(container.querySelectorAll('[aria-labelledby="related-title"] li a')).toHaveLength(10);
    expect(container.querySelector('main a[href^="/enquiry"]')).toBeNull();
  });

  it('renders the reciprocal comparison only on the CS hub', async () => {
    render(await ProgramPage({ params: Promise.resolve({ programId: 'cs' }) }));
    const comparison = screen
      .getByRole('heading', {
        name: 'מתלבטים בין מדעי המחשב למדעי הנתונים?',
      })
      .closest('section')!;
    expect(comparison.textContent).toContain(
      'מדעי המחשב מתמקדים בפיתוח תוכנה, אלגוריתמים ומערכות. במדעי הנתונים הדגש הוא על ניתוח מידע, סטטיסטיקה ולמידת מכונה. השוו את תוכני הלימוד ואת תנאי הקבלה בשני התחומים.',
    );
    expect(
      within(comparison)
        .getByRole('link', { name: 'להשוואה עם מדעי הנתונים' })
        .getAttribute('href'),
    ).toBe('/programs/datascience');
    expect(within(comparison).getByRole('link', { name: 'הנדסת חשמל' }).getAttribute('href')).toBe(
      '/programs/ee',
    );
    expect(await generateMetadata({ params: Promise.resolve({ programId: 'cs' }) })).toMatchObject({
      title: 'לימודי מדעי המחשב: תנאי קבלה וסיכויי קבלה',
      description: expect.stringContaining('ספי הקבלה למדעי המחשב'),
      alternates: { canonical: '/programs/cs' },
    });
  });

  it.each([
    [
      'tlvyaffo_cs',
      'מחפשים מדעי המחשב באוניברסיטת תל אביב? זה עמוד אחר.',
      'לתנאי הקבלה באוניברסיטת תל אביב ←',
      '/programs/tau_cs',
    ],
    [
      'tau_cs',
      'מחפשים מדעי המחשב באקדמית תל אביב-יפו?',
      'לתנאי הקבלה באקדמית תל אביב-יפו ←',
      '/programs/tlvyaffo_cs',
    ],
  ])(
    'links to the other Tel Aviv CS programme directly below the %s heading',
    async (programId, prompt, name, href) => {
      render(await ProgramPage({ params: Promise.resolve({ programId }) }));
      const line = screen.getByRole('heading', { level: 1 }).nextElementSibling;
      expect(line?.textContent).toBe(`${prompt} ${name}`);
      const link = screen.getByRole('link', { name });
      expect(line?.contains(link)).toBe(true);
      expect(link.getAttribute('href')).toBe(href);
    },
  );

  it('renders the sourced CS table, preserves 15 cards, and matches visible FAQ to JSON-LD', async () => {
    const { container } = render(
      await ProgramPage({ params: Promise.resolve({ programId: 'cs' }) }),
    );
    const answer = screen.getByText(csAnswer);
    const table = screen.getByRole('table', {
      name: 'ספי קבלה למדעי המחשב לפי מוסד ומסלול קבלה',
    });
    expect(answer.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const rows = within(table).getAllByRole('row').slice(1);
    expect(rows).toHaveLength(11);
    for (const [index, row] of rows.entries()) {
      const source = csComparisonRows[index];
      expect(within(row).getByRole('link', { name: source.institution }).getAttribute('href')).toBe(
        `/programs/${source.programId}`,
      );
      expect(within(row).queryByRole('link', { name: 'אתר המוסד' })).toBeNull();
      expect(row.textContent).not.toContain(source.checkedDate);
      expect(row.textContent).toContain(source.value);
    }
    expect(container.querySelector('#cs-thresholds')).toBeTruthy();
    const cards = screen.getByRole('heading', { name: 'מוסדות לימוד' }).nextElementSibling!;
    expect(cards.children).toHaveLength(15);
    expect(
      screen.getByRole('heading', { name: 'מתלבטים בין מדעי המחשב למדעי הנתונים?' }),
    ).toBeTruthy();
    expect(table.textContent).not.toContain('108');
    const outcomes = container.querySelector('#graduate-outcomes')!;
    const tau = within(outcomes as HTMLElement)
      .getByRole('rowheader', { name: "אונ' תל אביב" })
      .closest('tr')!;
    expect(within(tau).getAllByRole('cell')[3].textContent).toBe('108');
    expect(container.querySelector('main')!.textContent).toContain('ממוצע בגרות 104');
    const graph = JSON.parse(
      container.querySelector('script[type="application/ld+json"]')!.textContent!,
    )['@graph'];
    const faq = graph.find((node: { '@type': string }) => node['@type'] === 'FAQPage');
    expect(faq['@id']).toBe('https://findmyway.co.il/programs/cs#cs-faq');
    expect(
      faq.mainEntity.map((item: { name: string; acceptedAnswer: { text: string } }) => [
        item.name,
        item.acceptedAnswer.text,
      ]),
    ).toEqual(csFaq.map(({ question, answer }) => [question, answer]));
    const visibleFaq = container.querySelector('#cs-faq')!;
    expect([...visibleFaq.querySelectorAll('dt, dd')].map((node) => node.textContent)).toEqual(
      csFaq.flatMap(({ question, answer }) => [question, answer]),
    );
    expect(
      within(visibleFaq as HTMLElement)
        .getByRole('link', { name: 'בלי פסיכומטרי' })
        .getAttribute('href'),
    ).toBe('/without-psychometric');
  });

  it('uses direct official admissions links on the CS hub and links all eight child pages back', async () => {
    const hub = render(await ProgramPage({ params: Promise.resolve({ programId: 'cs' }) }));
    const admissionSection = screen.getByRole('heading', { name: 'תנאי קבלה' }).closest('section')!;
    for (const [institution, source] of [
      ['tau', csOfficialUrls.tau],
      ['huji', csOfficialUrls.huji],
      ['technion', csOfficialUrls.technion],
    ] as const) {
      expect(
        admissionSection.querySelector(`a[href^="${source.replaceAll('"', '&quot;')}"]`),
        institution,
      ).toBeTruthy();
    }
    hub.unmount();
    for (const programId of new Set(csComparisonRows.map((row) => row.programId))) {
      const child = render(await ProgramPage({ params: Promise.resolve({ programId }) }));
      expect(
        screen
          .getByRole('link', { name: 'השוו את ספי הקבלה למדעי המחשב בכל המוסדות' })
          .getAttribute('href'),
      ).toBe('/programs/cs#cs-thresholds');
      child.unmount();
    }
  });

  it('calls notFound for unknown program IDs', async () => {
    await expect(
      ProgramPage({ params: Promise.resolve({ programId: 'missing-program' }) }),
    ).rejects.toThrow('NEXT_NOT_FOUND');
    expect(hoisted.notFound).toHaveBeenCalled();
  });

  it('keeps the full Haifa heading without an adjacent institution label and deduplicates metadata', async () => {
    const props = { params: Promise.resolve({ programId: 'haifa_engineering' }) };
    render(await ProgramPage(props));

    const heading = screen.getByRole('heading', {
      level: 1,
      name: 'הנדסה וטכנולוגיה - אוניברסיטת חיפה',
    });
    expect(heading.previousElementSibling?.textContent).toBe('הנדסה');
    expect(within(heading.parentElement!).queryByText('אוניברסיטת חיפה')).toBeNull();
    expect(await generateMetadata(props)).toMatchObject({
      title: 'הנדסה וטכנולוגיה – אוניברסיטת חיפה: תנאי קבלה',
      alternates: { canonical: '/programs/haifa_engineering' },
    });
  });

  it('shows existing institution requirements instead of a generic placeholder', async () => {
    const program = getStaticCataloguePrograms().find((entry) => entry.id === 'tau_ee')!;
    const note = program.institutionDetails![0].specificAdmissionNotes[0];

    render(await ProgramPage({ params: Promise.resolve({ programId: program.id }) }));

    expect(
      screen.getAllByRole('listitem', { hidden: true }).some((li) => li.textContent === note),
    ).toBe(true);
    expect(screen.queryByText('לפרטים על תנאי הקבלה, יש לבדוק באתר המוסד.')).toBeNull();
  });

  it('shows Communication’s sourced alternative routes and direct official link', async () => {
    render(await ProgramPage({ params: Promise.resolve({ programId: 'communication' }) }));

    const visibleNotes = screen.getAllByRole('listitem').map((li) => li.textContent);
    expect(visibleNotes).toContain('פסיכומטרי כללי 640 ומעלה וזכאות לבגרות.');
    expect(visibleNotes).toContain('ללא פסיכומטרי: ממוצע בגרות 102 ומעלה');
    expect(screen.getByText('כל התנאים ודרכי קבלה נוספות').closest('details')?.open).toBe(false);
    const tauRequirements = screen.getByRole('heading', {
      name: 'אוניברסיטת תל אביב',
    }).parentElement!;
    expect(
      within(tauRequirements).getByRole('link', { name: 'לאתר המוסד' }).getAttribute('href'),
    ).toBe(
      'https://go.tau.ac.il/he/social-sciences/ba/communications?v=requirements&utm_source=myway&utm_medium=referral',
    );
  });

  it('keeps each institution’s requirements with its own source', async () => {
    const program = getStaticCataloguePrograms().find((entry) => entry.id === 'communication')!;
    const institutions = getStaticCatalogueInstitutions().filter((entry) =>
      ['tau', 'bgu'].includes(entry.id),
    );
    const officialSources: Record<string, string> = {
      tau: 'https://go.tau.ac.il/he/social-sciences/ba/communications?v=requirements',
      bgu: 'https://www.bgu.ac.il/welcome/ba/',
    };
    vi.mocked(listCataloguePrograms).mockResolvedValue({
      data: [
        {
          ...program,
          institutionDetails: institutions.map((institution) => ({
            ...program.institutionDetails![0],
            institutionName: institution.name,
            specificAdmissionNotes: [`תנאי ${institution.id}`],
            programUrl: officialSources[institution.id],
          })),
        },
      ],
      meta: { catalogueSource: 'database' },
    });

    render(await ProgramPage({ params: Promise.resolve({ programId: program.id }) }));

    for (const institution of institutions) {
      const section = screen.getByRole('heading', { name: institution.name }).parentElement!;
      expect(within(section).getByText(`תנאי ${institution.id}`)).toBeTruthy();
      expect(within(section).getAllByRole('listitem')).toHaveLength(1);
      const expectedLink = new URL(officialSources[institution.id]);
      expectedLink.searchParams.set('utm_source', 'myway');
      expectedLink.searchParams.set('utm_medium', 'referral');
      expect(within(section).getByRole('link', { name: 'לאתר המוסד' }).getAttribute('href')).toBe(
        expectedLink.toString(),
      );
    }
  });

  it('shows the regular Haifa CS cutoff and links to the sekhem calculator', async () => {
    const { container } = render(
      await ProgramPage({ params: Promise.resolve({ programId: 'haifa_cs' }) }),
    );
    const items = screen.getAllByRole('listitem').map((item) => item.textContent);
    expect(items).toContain(
      'סכם 700 לפחות (תשפ״ז); ציונים 680–699 נמצאים בטווח ההמתנה ונבחנים בוועדת הקבלה החוגית.',
    );
    expect(screen.getByRole('link', { name: 'חשבו סכם לתוכנית הזו' }).getAttribute('href')).toBe(
      '/sekhem-calculator?program=haifa_cs',
    );
    expect(container.textContent).not.toMatch(
      /ציון פסיכומטרי מינימלי|ממוצע בגרות מינימלי|5 יח"ל מתמטיקה — חובה/,
    );
    expect(hasPublishedCompositeThreshold(items as string[])).toBe(true);
    expect(screen.queryByText(/עודכן לאחרונה/)).toBeNull();
    expect(container.textContent).not.toContain('30.10.2026');
  });

  it('shows the regular Haifa psychology floor and keeps Pasifas separate', async () => {
    render(await ProgramPage({ params: Promise.resolve({ programId: 'haifa_psychology' }) }));
    const items = screen.getAllByRole('listitem').map((item) => item.textContent);
    expect(items).toContain('סכם 650 לפחות; ציונים 630–649 נמצאים בטווח ההמתנה.');
    expect(items).toContain(
      'תוכנית פסיפס (מסלול נפרד עם החוג לפילוסופיה): סכם 680 לפחות + ראיון קבלה.',
    );
    expect(items.join(' ')).not.toMatch(
      /ציון פסיכומטרי מינימלי|ממוצע בגרות מינימלי|אופק|מילואים|תואר קודם|האוניברסיטה הפתוחה/,
    );
  });

  it.each(['afeka_ee', 'afeka_softwareeng', 'afeka_cs'])(
    'renders %s complete official route copy without the obsolete shell',
    async (programId) => {
      render(await ProgramPage({ params: Promise.resolve({ programId }) }));
      const items = screen.getAllByRole('listitem').map((item) => item.textContent);
      const program = getStaticCataloguePrograms().find((row) => row.id === programId)!;
      for (const note of program.admissionRequirements) expect(items).toContain(note);
      expect(items.join(' ')).toContain('כמותי 115 לפחות');
      expect(items.join(' ')).not.toMatch(
        /ממוצע בגרות מינימלי|ציון פסיכומטרי מינימלי|550|בדרך לאפקה|הנדסאי/,
      );
    },
  );

  describe('requirements source line', () => {
    it.each([
      ['ono_law', 'ono', 'https://www.ono.ac.il/curriculum/llb/', '23.10.2026'],
      [
        'afeka_ee',
        'afeka',
        'https://www.afeka.ac.il/candidate/candidate-information-bsc/undergraduates/',
        '24.10.2026',
      ],
      [
        'afeka_softwareeng',
        'afeka',
        'https://www.afeka.ac.il/candidate/candidate-information-bsc/admission-and-registration-in-science/',
        '24.10.2026',
      ],
      [
        'afeka_cs',
        'afeka',
        'https://www.afeka.ac.il/candidate/candidate-information-bsc/admission-and-registration-in-science/',
        '24.10.2026',
      ],
      [
        'colmgmt_cs',
        'colman',
        'https://www.colman.ac.il/academics/ba/b-a-admission/',
        '23.10.2026',
      ],
      [
        'haifa_psychology',
        'haifa',
        'https://admissions.haifa.ac.il/social-sciences/program/3268/',
        '24.10.2026',
      ],
    ] as const)(
      'renders the source for %s and withholds it on note drift',
      async (programId, institutionId, sourceUrl, date) => {
        const institution = getStaticCatalogueInstitutions().find(
          (item) => item.id === institutionId,
        )!;
        const { unmount } = render(await ProgramPage({ params: Promise.resolve({ programId }) }));

        expect(screen.queryByRole('link', { name: `אתר ${institution.name}` })).toBeNull();
        expect(screen.queryByText(/מקור/)).toBeNull();
        expect(screen.queryByText(/עודכן לאחרונה:/)).toBeNull();
        expect(screen.queryByText(date)).toBeNull();
        if (programId === 'colmgmt_cs') {
          expect(screen.getByRole('link', { name: 'לאתר המוסד' }).getAttribute('href')).toBe(
            'https://www.colman.ac.il/academics/ba/computer-science/?utm_source=myway&utm_medium=referral',
          );
        }
        unmount();

        const program = getStaticCataloguePrograms().find((item) => item.id === programId)!;
        vi.mocked(listCataloguePrograms).mockResolvedValue({
          data: [
            {
              ...program,
              institutionDetails: program.institutionDetails!.map((detail) => ({
                ...detail,
                specificAdmissionNotes: detail.specificAdmissionNotes.map((note) => `${note} `),
              })),
            },
          ],
          meta: { catalogueSource: 'database' },
        });
        render(await ProgramPage({ params: Promise.resolve({ programId }) }));
        expect(screen.queryByText(/עודכן לאחרונה:/)).toBeNull();
        expect(screen.queryByRole('link', { name: `אתר ${institution.name}` })).toBeNull();
      },
    );

    const entry = repair.requirements.find((row) => row.programId === 'bgu_psychology')!;
    const institution = getStaticCatalogueInstitutions().find((item) => item.id === 'bgu')!;
    const trackedSource = new URL(entry.sourceUrl);
    trackedSource.searchParams.set('utm_source', 'myway');
    trackedSource.searchParams.set('utm_medium', 'referral');

    it('renders the fetched source below the link row without the check date', async () => {
      render(await ProgramPage({ params: Promise.resolve({ programId: entry.programId }) }));

      expect(screen.queryByRole('link', { name: `אתר ${institution.name}` })).toBeNull();
      expect(screen.queryByText(/מקור/)).toBeNull();
      expect(screen.queryByText(/עודכן לאחרונה:/)).toBeNull();
      expect(screen.queryByText('21.10.2026')).toBeNull();
      expect(screen.getByRole('link', { name: 'לאתר המוסד' })).toBeTruthy();
    });

    it.each(['different notes', 'no entry'])('hides the entire line for %s', async (reason) => {
      const program = getStaticCataloguePrograms().find((item) => item.id === entry.programId)!;
      const changed = {
        ...program,
        id: reason === 'no entry' ? 'program_without_repair' : program.id,
        institutionDetails: program.institutionDetails!.map((detail) => ({
          ...detail,
          specificAdmissionNotes: reason === 'different notes' ? ['תנאי קבלה חדש'] : entry.notes,
        })),
      };
      vi.mocked(listCataloguePrograms).mockResolvedValue({ data: [changed], meta: {} });
      render(await ProgramPage({ params: Promise.resolve({ programId: changed.id }) }));

      expect(screen.queryByText(/עודכן לאחרונה:/)).toBeNull();
      expect(screen.queryByRole('link', { name: `אתר ${institution.name}` })).toBeNull();
    });

    it('omits the footer when the presentation helper rejects the fetched URL', async () => {
      const institutionLink = institutionLinks.institutionLink;
      vi.spyOn(institutionLinks, 'institutionLink').mockImplementation((url, id, options) =>
        url === entry.sourceUrl && options?.fallbackToWebsite === false
          ? undefined
          : institutionLink(url, id, options),
      );
      render(await ProgramPage({ params: Promise.resolve({ programId: entry.programId }) }));

      expect(screen.queryByText(/עודכן לאחרונה:/)).toBeNull();
      expect(screen.queryByText('21.10.2026')).toBeNull();
      expect(screen.queryByText(/מקור:/)).toBeNull();
      expect(screen.queryByRole('link', { name: `אתר ${institution.name}` })).toBeNull();
    });

    it('links the BGU comparison row to its own programme and official cycle source', async () => {
      render(await ProgramPage({ params: Promise.resolve({ programId: 'psychology' }) }));

      const row = within(
        screen.getByRole('table', { name: 'תנאי קבלה לתואר ראשון לפי מוסד' }),
      ).getByRole('rowheader', {
        name: 'אוניברסיטת בן־גוריון בנגב',
      }).parentElement!;
      expect(
        within(row).getByRole('link', { name: 'אוניברסיטת בן־גוריון בנגב' }).getAttribute('href'),
      ).toBe('/programs/bgu_psychology');
      expect(within(row).queryByRole('link', { name: 'לאתר המוסד' })).toBeNull();
      expect(row.textContent).not.toContain('14.11.2026');
      expect(row.textContent).not.toMatch(/עודכן לאחרונה|נבדק בתאריך/);
      expect(row.textContent).toContain('סכם 650 וגם פסיכומטרי 650');
    });

    it('keeps the line at the bottom when there is no link row', async () => {
      vi.spyOn(publicCataloguePages, 'getPublicProgramRequirementSources').mockResolvedValue({
        bgu: {
          program: getStaticCataloguePrograms().find((p) => p.id === entry.programId)!,
          sourceProgramId: entry.programId,
          requirements: entry.notes,
          checked: { date: '21.10.2026', sourceUrl: trackedSource.href },
        },
      });
      render(await ProgramPage({ params: Promise.resolve({ programId: entry.programId }) }));

      expect(screen.queryByRole('link', { name: `אתר ${institution.name}` })).toBeNull();
      expect(screen.queryByText(/מקור/)).toBeNull();
      expect(screen.queryByRole('link', { name: 'לאתר המוסד' })).toBeNull();
    });
  });

  describe('general nursing requirement sources', () => {
    const institutions = getStaticCatalogueInstitutions();
    const tau = institutions.find((item) => item.id === 'tau')!;
    const haifa = institutions.find((item) => item.id === 'haifa')!;
    const unknown = { ...tau, id: 'test_no_website' as InstitutionId, name: 'מוסד בדיקה' };
    const base = getStaticCataloguePrograms().find((item) => item.id === 'nursing')!;
    const haifaNotes = [
      'ביולוגיה — חובה',
      'ציון פסיכומטרי מינימלי: 580',
      'ממוצע בגרות מינימלי: 76',
    ];
    const tauNotes = ['תנאי הסיעוד הקיימים בתל אביב'];
    const makeDetail = (
      institutionName: string,
      specificAdmissionNotes: string[],
      programUrl = '',
    ) => ({
      ...base.institutionDetails![0],
      institutionName,
      specificAdmissionNotes,
      programUrl,
    });
    const general: CatalogueProgram = {
      ...base,
      institutionId: 'tau',
      linkedInstitutionIds: ['tau'],
      admissionRequirements: [],
      thresholds: { tau: 610, huji: 600 },
      institutionDetails: [
        makeDetail(tau.name, tauNotes),
        makeDetail(haifa.name, [], 'https://www.haifa.ac.il/general-only'),
        makeDetail(unknown.name, []),
      ],
    };
    const ownProgram = (institutionId: InstitutionId, notes: string[]): CatalogueProgram => ({
      ...base,
      id: `${institutionId}_nursing`,
      institutionId,
      linkedInstitutionIds: [institutionId],
      admissionRequirements: [],
      thresholds: undefined,
      institutionDetails: [
        makeDetail(
          institutions.find((item) => item.id === institutionId)!.name,
          notes,
          institutionId === 'haifa' ? 'https://www.haifa.ac.il/nursing' : '',
        ),
      ],
    });

    beforeEach(() => {
      vi.mocked(listCatalogueInstitutions).mockResolvedValue({
        data: [...institutions, unknown],
        meta: { catalogueSource: 'database' },
      });
      vi.mocked(listCataloguePrograms).mockResolvedValue({
        data: [
          general,
          ownProgram('tau', ['תנאי אחר שאין להציג במקום התנאים הקיימים']),
          ownProgram('haifa', haifaNotes),
          ownProgram('bgu', ['ראיון קבלה מחייב', 'ביולוגיה ברמה מקיפה — יתרון']),
          ownProgram('ariel', []),
        ],
        meta: { catalogueSource: 'database' },
      });
    });

    it('preserves TAU and renders each own page’s exact requirements and official URL', async () => {
      const view = render(await ProgramPage({ params: Promise.resolve({ programId: 'nursing' }) }));
      const block = (name: string) => within(screen.getByRole('heading', { name }).parentElement!);
      const bullets = (name: string) =>
        block(name)
          .getAllByRole('listitem')
          .map((li) => li.textContent);

      expect(bullets(tau.name)).toEqual(tauNotes);
      expect(block(tau.name).queryByRole('link', { name: 'לפרטים המלאים' })).toBeNull();
      expect(bullets(haifa.name)).toEqual(haifaNotes);
      expect(
        block(haifa.name).getByRole('link', { name: 'לפרטים המלאים' }).getAttribute('href'),
      ).toBe('/programs/haifa_nursing');
      expect(block(haifa.name).getByRole('link', { name: 'לאתר המוסד' }).getAttribute('href')).toBe(
        'https://www.haifa.ac.il/nursing?utm_source=myway&utm_medium=referral',
      );
      expect(bullets(institutions.find((item) => item.id === 'bgu')!.name)).toEqual([
        'ראיון קבלה מחייב',
        'ביולוגיה ברמה מקיפה — יתרון',
      ]);
      expect(screen.queryByText('לפרטים על תנאי הקבלה, יש לבדוק באתר המוסד.')).toBeNull();

      view.unmount();
      render(await ProgramPage({ params: Promise.resolve({ programId: 'haifa_nursing' }) }));
      expect(
        within(screen.getByRole('heading', { name: 'תנאי קבלה' }).parentElement!)
          .getAllByRole('listitem')
          .map((li) => li.textContent),
      ).toEqual(haifaNotes);
      expect(screen.queryByRole('link', { name: 'לפרטים המלאים' })).toBeNull();
    });

    it('shows short linked fallbacks without bullets when requirements are absent', async () => {
      render(await ProgramPage({ params: Promise.resolve({ programId: 'nursing' }) }));
      const block = (name: string) => within(screen.getByRole('heading', { name }).parentElement!);
      const ariel = block(institutions.find((item) => item.id === 'ariel')!.name);
      expect(ariel.queryByRole('list')).toBeNull();
      expect(ariel.getByRole('link', { name: 'לפרטים על המסלול' }).getAttribute('href')).toBe(
        '/programs/ariel_nursing',
      );
      expect(ariel.queryByRole('link', { name: 'לאתר המוסד' })).toBeNull();
      const huji = block(institutions.find((item) => item.id === 'huji')!.name);
      expect(huji.queryByRole('list')).toBeNull();
      expect(huji.getByText('תנאי הקבלה מפורטים באתר המוסד.', { exact: false })).toBeTruthy();
      expect(huji.getByRole('link', { name: 'לאתר המוסד' }).getAttribute('href')).toContain(
        'huji.ac.il',
      );
      const noWebsite = block(unknown.name);
      expect(noWebsite.queryByRole('list')).toBeNull();
      expect(noWebsite.getByRole('link', { name: 'לדף המוסד' }).getAttribute('href')).toBe(
        '/institutions/test_no_website',
      );
    });

    it('keeps the existing placeholder on an institution-specific page without requirements', async () => {
      render(await ProgramPage({ params: Promise.resolve({ programId: 'ariel_nursing' }) }));
      expect(
        within(screen.getByRole('heading', { name: 'תנאי קבלה' }).parentElement!).getByRole(
          'listitem',
        ).textContent,
      ).toBe('לפרטים על תנאי הקבלה, יש לבדוק באתר המוסד.');
      expect(screen.queryByRole('link', { name: 'לפרטים על המסלול' })).toBeNull();
    });

    it('hides the unlisted programme admission block', async () => {
      vi.mocked(listCataloguePrograms).mockResolvedValue({
        data: [{ ...general, isListed: false }],
        meta: {},
      });
      render(await ProgramPage({ params: Promise.resolve({ programId: 'nursing' }) }));
      // Approved copy update, Amit via Jorje 2026-10-29 (sales-copy rows 40)
      expect(screen.queryByText('אין כרגע מידע עדכני על המסלול.')).toBeNull();
      // Approved copy update, Amit via Jorje 2026-10-29 (sales-copy rows 40)
      expect(screen.queryByRole('heading', { name: 'תנאי קבלה' })).toBeNull();
      expect(screen.queryByRole('listitem')).toBeNull();
      expect(screen.queryByRole('link', { name: 'לפרטים המלאים' })).toBeNull();
    });
  });
});

it('tracks program page CTAs and official outbound links with only canonical IDs', async () => {
  render(await ProgramPage({ params: Promise.resolve({ programId: 'colmgmt_cs' }) }));
  const actions = [
    // Approved copy update, Amit via Jorje 2026-10-29 (sales-copy rows 16)
    ['קבלו שיחה מהמוסד', 'program_contact_cta_clicked'],
    ['לאתר המוסד', 'institution_site_clicked'],
    ['למחשבון המכללה', 'institution_calculator_clicked'],
  ];
  for (const [label, event] of actions) {
    const link = screen.getByRole('link', { name: label });
    link.addEventListener('click', (e) => e.preventDefault());
    fireEvent.click(link);
    expect(hoisted.capture).toHaveBeenCalledWith(event, {
      program_id: 'colmgmt_cs',
      institution_id: 'colman',
    });
  }
  expect(hoisted.capture.mock.calls).toHaveLength(3);
});

describe('Industrial engineering', () => {
  it('matches the visible comparison, linked cards and ItemList in catalogue-independent order', async () => {
    vi.mocked(listCataloguePrograms).mockResolvedValue({
      data: getStaticCataloguePrograms().reverse(),
      meta: {},
    });
    vi.mocked(listCatalogueInstitutions).mockResolvedValue({
      data: getStaticCatalogueInstitutions(),
      meta: {},
    });
    const params = Promise.resolve({ programId: 'industrial' });
    const { container } = render(await ProgramPage({ params }));
    const main = screen.getByRole('main');
    const answer = main.querySelector('h1 + p')?.textContent ?? '';
    expect(answer.split(/\s+/)).toHaveLength(60);
    expect(answer).toContain('ב־8 מוסדות, כולל רופין, HIT, שנקר ו־SCE.');
    const rows = [...main.querySelectorAll('tbody tr')];
    const ids = [
      'technion_industrial',
      'tau_industrial',
      'bgu_industrial',
      'ariel_industrial_eng',
      'ruppin_industrial_eng',
      'hit_industrial_eng',
      'shenkar_industrial_eng',
      'sce_industrial_eng',
    ];
    expect(rows.map((row) => row.querySelector('a')?.getAttribute('href'))).toEqual(
      ids.map((id) => '/programs/' + id),
    );
    expect(rows.map((row) => row.lastElementChild?.textContent)).toEqual([
      'חורף תשפ"ז',
      'סמסטר א׳ תשפ"ז',
      '',
      '',
      'תשפ״ז',
      '',
      '',
      '',
    ]);
    expect(rows[0].textContent).toMatch(/סכם 89.+מתמטיקה: 5 יחידות/);
    expect(rows[1].textContent).toMatch(/667.+פיזיקה והפסיכומטרי/);
    expect(rows[7].textContent).toMatch(/מעל 560.+מעל 70.+מעל 80/);
    expect((await generateMetadata({ params })).description).toContain('ב-8 מוסדות לימוד');
    const graph = [...container.querySelectorAll('script[type="application/ld+json"]')].flatMap(
      (s) => JSON.parse(s.textContent!)['@graph'],
    );
    expect(graph.map((node) => node['@type'])).not.toContain('FAQPage');
    expect(graph.find((node) => node['@type'] === 'ItemList').itemListElement).toEqual(
      rows.map((row, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: row.querySelector('a')!.textContent,
        url: 'https://findmyway.co.il/programs/' + ids[i],
      })),
    );
    for (const [i, programId] of ids.entries()) {
      const cardParams = Promise.resolve({ programId });
      const card = render(await ProgramPage({ params: cardParams }));
      const cardMain = card.container.querySelector('main')!;
      expect(cardMain.querySelector('a[href^="http"]')).toBeNull();
      for (const line of rows[i].querySelectorAll('td:first-of-type p'))
        expect(cardMain.textContent).toContain(line.textContent);
      expect(cardMain.querySelector('a[href="/programs/industrial"]')).toBeTruthy();
      if (i >= 4)
        expect((await generateMetadata({ params: cardParams })).description).not.toContain(
          'התנאים המחייבים',
        );
      card.unmount();
    }
  });
});
