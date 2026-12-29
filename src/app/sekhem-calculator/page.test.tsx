// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
vi.mock('server-only', () => ({}));
vi.mock('@/components/WayPageShell', () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock('@/server/catalogue/queries', async () => {
  const { getStaticCataloguePrograms, getStaticCatalogueInstitutions } =
    await import('@/lib/catalogueStatic');
  return {
    listCataloguePrograms: async () => ({ data: getStaticCataloguePrograms() }),
    listCatalogueInstitutions: async () => ({ data: getStaticCatalogueInstitutions() }),
  };
});
import Page, { metadata } from './page';
import alternatives from '@/data/admissionAlternatives.json';
import sitemap from '@/app/sitemap';
import { readFileSync } from 'node:fs';
import * as calculatorSupport from '@/lib/sekhemCalculatorSupport';
import { sekhemCalculatorLd, webApplicationLd } from '@/lib/seo/jsonLd';

const absentEvaluatorIds = [
  'bgu_engineering',
  'biu_engineering',
  'biu_prep',
  'haifa_engineering',
  'reichman_engineering',
  'tau_engineering',
  'huji_engineering',
  'huji_prep',
  'technion_engineering',
  'hit_engineering',
  'afeka_engineering',
];

it.each(absentEvaluatorIds)(
  'shows an unavailable state for absent evaluator programme %s without evaluating another programme',
  async (program) => {
    const { getStaticCataloguePrograms } = await import('@/lib/catalogueStatic');
    vi.spyOn(await import('@/server/catalogue/queries'), 'listCataloguePrograms').mockResolvedValue(
      {
        data: getStaticCataloguePrograms().filter((row) => !absentEvaluatorIds.includes(row.id)),
        meta: {},
      },
    );
    const fetcher = vi.fn<typeof fetch>(async () => Response.json({ data: { received: true } }));
    vi.stubGlobal('fetch', fetcher);
    try {
      render(await Page({ searchParams: Promise.resolve({ program }) }));
      // Approved copy update, Amit via Jorje 2026-10-29 (sales-copy rows 26)
      expect(screen.getByText('לתוכנית הזו: בדיקה אישית מול המוסד.')).toBeTruthy();
      expect(
        screen.getByRole('link', { name: 'לתנאי הקבלה של התוכנית' }).getAttribute('href'),
      ).toBe(`/programs/${program}`);
      // Approved copy update, Amit via Jorje 2026-10-29 (sales-copy rows 28)
      expect(screen.queryByRole('button', { name: 'חשבו את הסכם שלי' })).toBeNull();
      expect(screen.queryByText('חלק מהתוכניות לא חושבו. אפשר לנסות שוב.')).toBeNull();
      expect(fetcher).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  },
);

it('does not link an unknown unavailable programme to a nonexistent public page', async () => {
  render(await Page({ searchParams: Promise.resolve({ program: 'not_a_public_programme' }) }));
  // Approved copy update, Amit via Jorje 2026-10-29 (sales-copy rows 26)
  expect(screen.getByText('לתוכנית הזו: בדיקה אישית מול המוסד.')).toBeTruthy();
  expect(screen.queryByRole('link', { name: 'לתנאי הקבלה של התוכנית' })).toBeNull();
  expect(screen.getByRole('link', { name: 'יצירת קשר' }).getAttribute('href')).toBe('/contact');
  expect(screen.getByRole('link', { name: 'לחישוב תוכנית אחרת' }).getAttribute('href')).toBe(
    '/sekhem-calculator',
  );
  // Approved copy update, Amit via Jorje 2026-10-29 (sales-copy rows 28)
  expect(screen.queryByRole('button', { name: 'חשבו את הסכם שלי' })).toBeNull();
});

it('offers only programmes in the runtime evaluator catalogue and refreshes membership on the next render', async () => {
  const { getStaticCataloguePrograms } = await import('@/lib/catalogueStatic');
  const active = getStaticCataloguePrograms().filter((row) => !absentEvaluatorIds.includes(row.id));
  const query = vi.spyOn(await import('@/server/catalogue/queries'), 'listCataloguePrograms');
  const meta = { catalogueSourceMode: 'database', catalogueSource: 'database' } as const;
  query.mockResolvedValue({ data: active, meta });
  const view = render(await Page({ searchParams: Promise.resolve({}) }));
  const ids = () =>
    within(screen.getByLabelText('תוכנית לימודים'))
      .getAllByRole('option')
      .map((option) => (option as HTMLOptionElement).value.split('__')[0])
      .filter(Boolean);
  expect(ids().length).toBeGreaterThan(0);
  expect(ids().every((id) => active.some((row) => row.id === id))).toBe(true);
  expect(ids().filter((id) => absentEvaluatorIds.includes(id))).toEqual([]);
  expect(ids()).toContain('tau_law');
  const optionValues = within(screen.getByLabelText('תוכנית לימודים'))
    .getAllByRole('option')
    .map((option) => (option as HTMLOptionElement).value);
  expect(new Set(optionValues).size).toBe(optionValues.length);
  const offered = await calculatorSupport.loadSekhemCalculatorOfferings();
  for (const value of optionValues) {
    const [programId, institutionId] = value.split('__');
    if (institutionId)
      expect(
        offered.some((row) => row.programId === programId && row.institutionId === institutionId),
      ).toBe(true);
  }
  view.unmount();
  query.mockResolvedValue({ data: active.filter((row) => row.id !== 'tau_law'), meta });
  render(await Page({ searchParams: Promise.resolve({}) }));
  expect(ids()).not.toContain('tau_law');
});

it.each([
  ['tau', 'tau_economics'],
  ['bgu', 'bgu_psychology'],
  ['huji', 'huji_medicine'],
  ['haifa', 'haifa_cs'],
])('opens an editable programme for the %s institution link', async (institution, program) => {
  render(await Page({ searchParams: Promise.resolve({ institution }) }));
  const select = screen.getByLabelText('תוכנית לימודים') as HTMLSelectElement;
  expect(select.value).toBe(program);
  expect(select.closest('details')?.open).toBe(true);
});

it('keeps an explicit programme when an institution is also specified', async () => {
  render(await Page({ searchParams: Promise.resolve({ program: 'tau_cs', institution: 'tau' }) }));
  expect((screen.getByLabelText('תוכנית לימודים') as HTMLSelectElement).value).toBe('tau_cs');
});

it('renders an indexable public calculator with absolute title and canonical metadata', async () => {
  render(await Page({ searchParams: Promise.resolve({}) }));
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
    'מחשבון סכם וממוצע בגרות לפי מוסד',
  );
  expect(screen.getByRole('link', { name: 'מועדי הפסיכומטרי' }).getAttribute('href')).toBe(
    '/psychometric-dates',
  );
  expect(screen.getByRole('link', { name: 'ספי הקבלה להנדסת חשמל' }).getAttribute('href')).toBe(
    '/programs/ee',
  );
  expect(metadata.title).toEqual({
    absolute: 'מחשבון סכם וממוצע בגרות 2027 (כולל פסיכומטרי דו־תחומי) | MyWay',
  });
  expect(metadata.alternates?.canonical).toBe('https://findmyway.co.il/sekhem-calculator');
  expect(metadata.description).toBe(
    'חשבו סכם וממוצע בגרות לתשפ״ז–תשפ״ח לפי מוסד ותוכנית — כולל תמיכה בפסיכומטרי הדו־תחומי החדש ובשקלול אנגלית בטכניון. חינם וללא הרשמה.',
  );
  expect(metadata.openGraph?.title).toBe((metadata.title as { absolute: string }).absolute);
  expect(metadata.twitter?.title).toBe((metadata.title as { absolute: string }).absolute);
  expect(metadata.twitter?.description).toBe(metadata.description);
});
it('uses the same estimate description without formula claims in metadata and Open Graph', () => {
  expect(metadata.description).not.toContain('לפי נוסחאות');
  expect(metadata.openGraph?.description).not.toContain('לפי נוסחאות');
  expect(metadata.openGraph?.description).toBe(metadata.description);
});
it('has one sitemap entry with the authored date and one llms entry', async () => {
  const entries = (await sitemap()).filter(
    (row) => row.url === 'https://findmyway.co.il/sekhem-calculator',
  );
  expect(entries).toHaveLength(1);
  expect(entries[0].lastModified).toBe('2026-12-16');
  expect(
    readFileSync('public/llms.txt', 'utf8')
      .split('\n')
      .filter((line) => line.includes('/sekhem-calculator')),
  ).toHaveLength(1);
});
it('sets the Open Graph URL to the calculator canonical URL', () => {
  expect(metadata.openGraph?.url).toBe('https://findmyway.co.il/sekhem-calculator');
});
it('keeps the transfer guide as a secondary link after the calculator FAQ', async () => {
  render(await Page({ searchParams: Promise.resolve({}) }));
  expect(
    screen.getByRole('link', { name: 'כך מתכננים מעבר בין מוסדות לימוד' }).getAttribute('href'),
  ).toBe('/transfer');
});
it('supplies an existing canonical public programme page for every offered result', async () => {
  const { loadSekhemCalculatorOfferings } = await import('@/lib/sekhemCalculatorSupport');
  const { getPublicProgramPageData } = await import('@/lib/publicCataloguePages');
  const { canonicalProgramPath } = await import('@/lib/seo/programAliases');
  const offerings = await loadSekhemCalculatorOfferings();
  expect(offerings.length).toBeGreaterThan(0);
  for (const offering of offerings) {
    expect(offering).toHaveProperty('programPath', canonicalProgramPath(offering.programId));
    const page = await getPublicProgramPageData(offering.programId);
    expect(page?.program.id).toBe(offering.programId);
    expect(page?.program.type).toBe('academic');
    expect(page?.program.isListed).not.toBe(false);
  }
});
it('does not turn catalogue failure into static calculator data', async () => {
  const { listCataloguePrograms } = await import('@/server/catalogue/queries');
  vi.spyOn(
    await import('@/server/catalogue/queries'),
    'listCataloguePrograms',
  ).mockRejectedValueOnce(new Error('catalogue unavailable'));
  await expect(Page({ searchParams: Promise.resolve({}) })).rejects.toThrow(
    'catalogue unavailable',
  );
  expect(listCataloguePrograms).toBeDefined();
});

it('sends only active supported programmes in a full nine-subject run without a partial-failure warning', async () => {
  const { getStaticCataloguePrograms } = await import('@/lib/catalogueStatic');
  const queries = await import('@/server/catalogue/queries');
  const absentIds = [
    'bgu_engineering',
    'biu_engineering',
    'biu_prep',
    'haifa_engineering',
    'reichman_engineering',
    'tau_engineering',
    'huji_engineering',
    'huji_prep',
    'technion_engineering',
    'hit_engineering',
    'afeka_engineering',
  ];
  const active = getStaticCataloguePrograms().filter((program) => !absentIds.includes(program.id));
  vi.spyOn(queries, 'listCataloguePrograms').mockResolvedValue({ data: active, meta: {} });
  const sent: string[] = [];
  const fetcher = vi.fn<typeof fetch>(async (url, init) => {
    if (url === '/api/enquiries') return Response.json({ data: { received: true } });
    const ids = JSON.parse(String(init?.body)).degreeIds as string[];
    sent.push(...ids);
    return Response.json({
      data: { reports: {}, failedDegreeIds: ids.filter((id) => absentIds.includes(id)) },
    });
  });
  vi.stubGlobal('fetch', fetcher);
  try {
    render(await Page({ searchParams: Promise.resolve({}) }));
    const subjects = [
      ['מתמטיקה', 5, 92],
      ['אנגלית', 5, 95],
      ['הבעה עברית', 2, 88],
      ['תנ״ך', 2, 85],
      ['ספרות', 2, 90],
      ['היסטוריה / תע״י', 2, 87],
      ['אזרחות', 2, 93],
      ['פיזיקה', 5, 90],
      ['מדעי המחשב', 5, 94],
    ];
    for (let index = 0; index < subjects.length; index++) {
      if (index >= 4) fireEvent.click(screen.getByRole('button', { name: /הוספת מקצוע/ }));
      for (const [label, value] of [
        ['מקצוע', subjects[index][0]],
        ['יחידות', subjects[index][1]],
        ['ציון', subjects[index][2]],
      ])
        fireEvent.change(screen.getByLabelText(`${label} ${index + 1}`), {
          target: { value: String(value) },
        });
    }
    for (const [label, value] of [
      ['פסיכומטרי — ציון כללי', 700],
      ['מילולי', 130],
      ['כמותי', 140],
      ['אנגלית', 135],
    ])
      fireEvent.change(
        screen.getByLabelText(
          label === 'פסיכומטרי — ציון כללי' ? /פסיכומטרי — ציון כללי/ : String(label),
        ),
        { target: { value: String(value) } },
      );
    // Approved copy update, Amit via Jorje 2026-10-29 (sales-copy rows 28)
    fireEvent.click(screen.getByRole('button', { name: 'חשבו את הסכם שלי' }));
    await waitFor(() => expect(sent.length).toBeGreaterThan(0));
    await waitFor(() =>
      // Approved copy update, Amit via Jorje 2026-10-29 (sales-copy rows 28)
      expect(screen.getByRole('button', { name: 'חשבו את הסכם שלי' })).toHaveProperty(
        'disabled',
        false,
      ),
    );
    expect(sent.filter((id) => absentIds.includes(id))).toEqual([]);
    expect(screen.queryByText('חלק מהתוכניות לא חושבו. אפשר לנסות שוב.')).toBeNull();
    expect(fetcher).toHaveBeenCalled();
  } finally {
    vi.unstubAllGlobals();
  }
});

// Approved test update, Jorje 2026-10-29 (answer-block list + guarantee Q removal)
// Approved copy update, Amit via Jorje 2026-10-29 (sales-copy rows 30)
const answerHeadings = [
  'איך שיפור בפסיכומטרי משפיע על הסכם?',
  'איך ארבע יחידות במתמטיקה נכנסות לחישוב?',
  'נבחנתי בפסיכומטרי במתכונת החדשה. איזה ציון להזין?',
  'מהו ציון סכם?',
  'למה אותם ציונים נותנים סכם שונה במוסדות שונים?',
  'עברתם את סף הקבלה. מה עוד כדאי לבדוק?',
  'באילו תוכניות אפשר לבדוק את הסכם?',
];

it.each(answerHeadings)('renders the answer heading %s', async (name) => {
  render(await Page({ searchParams: Promise.resolve({}) }));
  expect(screen.getByRole('heading', { level: 2, name })).toBeTruthy();
});

// Approved test update, Jorje 2026-10-29 (answer-block list + guarantee Q removal)
// Approved test update, Jorje 2026-10-29 (answer-block copy swaps)
it('omits lists and institution names from the answer section with mocked offerings', async () => {
  const loader = vi.spyOn(calculatorSupport, 'loadSekhemCalculatorOfferings').mockResolvedValue([
    {
      programId: 'z_cs',
      programName: 'מדעי המחשב',
      institutionId: 'z',
      institutionName: 'תל אביב',
    },
    { programId: 'a_cs', programName: 'מדעי המחשב', institutionId: 'a', institutionName: 'אפקה' },
    { programId: 'a_ee', programName: 'הנדסת חשמל', institutionId: 'a', institutionName: 'אפקה' },
  ]);
  try {
    render(await Page({ searchParams: Promise.resolve({}) }));
    const section = screen.getByRole('region', { name: 'שאלות על מחשבון הסכם' });
    expect(within(section).queryByRole('list')).toBeNull();
    expect(within(section).queryAllByRole('listitem')).toHaveLength(0);
    const heading = within(section).getByRole('heading', {
      level: 2,
      name: 'באילו תוכניות אפשר לבדוק את הסכם?',
    });
    expect(heading.nextElementSibling?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'פתחו את ״בחירת תחום לימודים״ בטופס כדי לראות את התוכניות שאפשר לבדוק. רוצים לראות לאן מתקבלים בתוכניות שבחרתם? למחשבון סיכויי הקבלה',
    );
    for (const name of ['אפקה', 'תל אביב']) {
      expect(section.textContent).not.toContain(name);
    }
  } finally {
    loader.mockRestore();
  }
});

// Approved test update, Jorje 2026-10-29 (answer-block list + guarantee Q removal)
// Approved test update, Jorje 2026-10-29 (answer-block copy swaps)
it('omits lists and every real catalogue institution name from the answer section', async () => {
  const offerings = await calculatorSupport.loadSekhemCalculatorOfferings();
  const institutionNames = [...new Set(offerings.map((offering) => offering.institutionName))];
  expect(institutionNames.length).toBeGreaterThan(0);
  render(await Page({ searchParams: Promise.resolve({}) }));
  const section = screen.getByRole('region', { name: 'שאלות על מחשבון הסכם' });
  expect(within(section).queryByRole('list')).toBeNull();
  expect(within(section).queryAllByRole('listitem')).toHaveLength(0);
  const heading = within(section).getByRole('heading', {
    level: 2,
    name: 'באילו תוכניות אפשר לבדוק את הסכם?',
  });
  expect(heading.nextElementSibling?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
    'פתחו את ״בחירת תחום לימודים״ בטופס כדי לראות את התוכניות שאפשר לבדוק. רוצים לראות לאן מתקבלים בתוכניות שבחרתם? למחשבון סיכויי הקבלה',
  );
  for (const name of institutionNames) {
    expect(section.textContent).not.toContain(name);
  }
});

// Approved test update, Jorje 2026-10-29 (answer-block copy swaps)
it('explains how institutions weight the same inputs differently', async () => {
  render(await Page({ searchParams: Promise.resolve({}) }));
  const section = screen.getByRole('region', { name: 'שאלות על מחשבון הסכם' });
  const heading = within(section).getByRole('heading', {
    level: 2,
    name: 'למה אותם ציונים נותנים סכם שונה במוסדות שונים?',
  });
  expect(heading.nextElementSibling?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
    'כל מוסד קובע אילו בונוסים לתת למקצועות מוגברים וכמה משקל לתת לפסיכומטרי. למשל, ציון במתמטיקה ברמת חמש יחידות יכול להשפיע אחרת על הסכם בכל מוסד, גם כשהציון בתעודה זהה.',
  );
});

// Approved test update, Jorje 2026-10-29 (answer-block copy swaps)
it.each([undefined, 'not_a_public_programme'])(
  'keeps the answer block free of estimate and guarantee wording for programme %s',
  async (program) => {
    render(await Page({ searchParams: Promise.resolve({ program }) }));
    const section = screen.getByRole('region', { name: 'שאלות על מחשבון הסכם' });
    for (const phrase of ['הערכה', 'מבטיח', 'הבטחה']) {
      const originalAnswers = answerHeadings
        .map((name) => within(section).getByRole('heading', { name }).parentElement?.textContent)
        .join(' ');
      expect(originalAnswers).not.toContain(phrase);
    }
  },
);

// Approved test update, Jorje 2026-10-29 (answer-block list + guarantee Q removal)
it('keeps the answer section free of numbers and unsupported admission promises', async () => {
  render(await Page({ searchParams: Promise.resolve({}) }));
  const section = screen.getByRole('region', { name: 'שאלות על מחשבון הסכם' });
  const text = answerHeadings
    .map((name) => within(section).getByRole('heading', { name }).parentElement?.textContent)
    .join(' ');
  expect(text).not.toMatch(/[0-9]/);
  for (const phrase of ['לפי הנוסחה של כל מוסד', 'כל המוסדות', 'תתקבל']) {
    expect(text).not.toContain(phrase);
  }
  expect(document.body.textContent).not.toMatch(/אין כאן הבטחת קבלה|שיפור בציון אינו מבטיח קבלה/);
  expect(text).not.toContain('הערכה בלבד');
});

// Approved test update, Jorje 2026-10-29 (answer-block list + guarantee Q removal)
it('renders the FAQ below the unavailable block for an unknown programme', async () => {
  render(await Page({ searchParams: Promise.resolve({ program: 'not_a_public_programme' }) }));
  // Approved copy update, Amit via Jorje 2026-10-29 (sales-copy rows 26)
  const unavailable = screen.getByText('לתוכנית הזו: בדיקה אישית מול המוסד.');
  for (const name of answerHeadings) {
    const heading = screen.getByRole('heading', { level: 2, name });
    expect(unavailable.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  }
});

// Approved test update, Jorje 2026-10-29 (answer-block list + guarantee Q removal)
it('keeps the score helper below the general score and links the factual FAQ to the same table', async () => {
  render(await Page({ searchParams: Promise.resolve({}) }));
  const helper = document.querySelector('#psychometric-total + #psychometric-score-help');
  expect(helper?.textContent).toContain('נבחנתם בדצמבר 2026 ואילך?');
  expect(helper?.querySelector('a')?.getAttribute('href')).toBe(
    '/psychometric-two-domain#admissions',
  );
  const answer = screen.getByRole('heading', {
    name: 'נבחנתי בפסיכומטרי במתכונת החדשה. איזה ציון להזין?',
  }).nextElementSibling!;
  expect(answer.textContent).toContain('בטכניון מחשבים ציון רב־תחומי');
  expect(answer.textContent).not.toMatch(/מחשבון|הזינו|תזינו/);
  expect(
    within(answer as HTMLElement)
      .getByRole('link', { name: 'איזה ציון נחשב' })
      .getAttribute('href'),
  ).toBe('/psychometric-two-domain#admissions');
});

it('renders the visible answer headings in order', async () => {
  render(await Page({ searchParams: Promise.resolve({}) }));
  const section = screen.getByRole('region', { name: 'שאלות על מחשבון הסכם' });
  const headings = within(section)
    .getAllByRole('heading', { level: 2 })
    .filter((heading) => !heading.classList.contains('sr-only'));
  expect(headings).toHaveLength(10);
  expect(headings.map((heading) => heading.textContent)).toEqual([
    ...answerHeadings,
    ...alternatives.thresholds.faq.map((item) => item.question),
  ]);
  expect(section.textContent).not.toContain('האם התוצאה מבטיחה קבלה?');
});

// Approved test update, Jorje 2026-10-29 (answer-block list + guarantee Q removal)
it.each([undefined, 'not_a_public_programme'])(
  'publishes exactly the visible questions and answers for programme %s',
  async (program) => {
    const { container } = render(await Page({ searchParams: Promise.resolve({ program }) }));
    const nodes = Array.from(
      container.querySelectorAll('main script[type="application/ld+json"]'),
    ).flatMap((script) => JSON.parse(script.textContent!)['@graph']);
    const faq = nodes.filter((node) => node['@type'] === 'FAQPage');
    expect(faq).toHaveLength(1);
    expect(faq[0].mainEntity).toEqual(
      [...answerHeadings, ...alternatives.thresholds.faq.map((item) => item.question)].map(
        (name) => ({
          '@type': 'Question',
          name,
          acceptedAnswer: {
            '@type': 'Answer',
            text: screen.getByRole('heading', { name }).nextElementSibling?.textContent,
          },
        }),
      ),
    );
  },
);

it.each([undefined, 'not_a_public_programme'])(
  'renders page-level WebApplication JSON-LD alongside the FAQ for programme %s',
  async (program) => {
    const { container } = render(await Page({ searchParams: Promise.resolve({ program }) }));
    const scripts = Array.from(
      container.querySelectorAll('main script[type="application/ld+json"]'),
    );
    expect(scripts.length).toBeGreaterThan(0);
    const graphs = scripts.map((script) => JSON.parse(script.textContent!));
    const nodes = graphs.flatMap((graph) => graph['@graph']);
    expect(nodes).toContainEqual(
      expect.objectContaining({
        '@type': 'WebApplication',
        '@id': 'https://findmyway.co.il/sekhem-calculator#webapp',
      }),
    );
    expect(nodes).toContainEqual(expect.objectContaining({ '@type': 'FAQPage' }));
  },
);

it('describes the calculator application with canonical site relationships and no FAQPage', () => {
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
    publisher: { '@id': 'https://findmyway.co.il/#organization' },
    isPartOf: { '@id': 'https://findmyway.co.il/#website' },
  });
  expect(JSON.stringify(application)).not.toContain('FAQPage');
});

it('preserves the complete homepage WebApplication node', () => {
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
    featureList: ['שאלון התאמה ללימודים', 'קטלוג מוסדות ומסלולי לימוד', 'בדיקת סיכויי קבלה אישית'],
  });
});

it('uses the sell-first description for every social snippet', () => {
  // Approved copy update, Amit via Jorje 2026-10-29 (sales-copy rows Extra)
  expect(metadata.twitter).toMatchObject({ description: metadata.description });
  // Approved copy update, Amit via Jorje 2026-10-29 (sales-copy rows Extra)
  expect(metadata.description).not.toContain('ומקבלים הערכה');
});
it('renders the approved subtitle and explanation in the existing FAQ slot', async () => {
  render(await Page({ searchParams: Promise.resolve({}) }));
  expect(
    screen.getByText('חשבו את הסכם שלכם ובדקו איך הוא משתווה לסף הקבלה לתוכנית שבחרתם.'),
  ).toBeTruthy();
  const heading = screen.getByRole('heading', { name: 'מהו ציון סכם?' });
  expect(heading.nextElementSibling?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
    'סכם הוא ציון שמשקלל את נתוני הקבלה שלכם, לרוב את ציוני הבגרות והפסיכומטרי. משווים אותו לסף שקבע החוג למסלול שבחרתם.',
  );
  expect(screen.queryByText('כל מוסד מחשב אותו אחרת, ואנחנו עושים בשבילכם את החשבון.')).toBeNull();
});

it('shows only active computed-average institutions and matches the visible new FAQ to schema', async () => {
  const { container } = render(await Page({ searchParams: Promise.resolve({}) }));
  const table = screen.getByRole('table', { name: 'ממוצע הבגרות שלכם לפי כל מוסד' });
  expect(within(table).getAllByRole('row')).toHaveLength(5);
  expect(within(table).queryByText('הטכניון')).toBeNull();
  expect(within(table).queryByText('אוניברסיטת רייכמן')).toBeNull();
  expect(within(table).queryByText('14.11.2026')).toBeNull();
  expect(table.textContent).not.toContain('נבדק בתאריך');
  expect(table.textContent).not.toContain('קישור רשמי');
  expect(within(table).queryByRole('link')).toBeNull();
  expect(screen.queryByRole('link', { name: 'איך אוניברסיטת חיפה מחשבת סכם' })).toBeNull();
  expect(screen.getByRole('link', { name: 'מסלולי קבלה ללא פסיכומטרי' }).getAttribute('href')).toBe(
    '/without-psychometric',
  );
  const objects = [...container.querySelectorAll('script[type="application/ld+json"]')].flatMap(
    (s) => {
      const json = JSON.parse(s.textContent!);
      return json['@graph'] ?? (Array.isArray(json) ? json : [json]);
    },
  );
  const faq = objects.find((x) => x['@type'] === 'FAQPage');
  for (const name of [
    'איך שיפור בפסיכומטרי משפיע על הסכם?',
    'איך ארבע יחידות במתמטיקה נכנסות לחישוב?',
  ]) {
    const question = screen.getByRole('heading', { name });
    expect(faq.mainEntity.find((x: { name: string }) => x.name === name).acceptedAnswer.text).toBe(
      question.parentElement?.querySelector('p')?.textContent,
    );
  }
});

it('removes a computed-average institution from the table when no active offering remains', async () => {
  const spy = vi.spyOn(calculatorSupport, 'loadSekhemCalculatorOfferings').mockResolvedValue([
    {
      programId: 'haifa_cs',
      institutionId: 'haifa',
      institutionName: 'אוניברסיטת חיפה',
      programName: 'מדעי המחשב',
    },
  ]);
  try {
    render(await Page({ searchParams: Promise.resolve({}) }));
    const table = screen.getByRole('table', { name: 'ממוצע הבגרות שלכם לפי כל מוסד' });
    expect(within(table).getAllByRole('row')).toHaveLength(2);
    expect(within(table).getByText('אוניברסיטת חיפה')).toBeTruthy();
  } finally {
    spy.mockRestore();
  }
});

it('distinguishes Technion winter thresholds from BGU registration opening', async () => {
  render(await Page({ searchParams: Promise.resolve({}) }));
  const section = screen.getByRole('region', { name: alternatives.thresholds.title });
  expect(section.textContent).toContain('בינואר 2027');
  expect(section.textContent).toContain('אוקטובר 2027');
  expect(section.textContent).toContain('31.1.2027');
  expect(section.textContent).toContain('זה מועד פתיחת הרשמה, לא מועד פרסום הספים');
  expect(section.querySelectorAll('a')).toHaveLength(0);
});
