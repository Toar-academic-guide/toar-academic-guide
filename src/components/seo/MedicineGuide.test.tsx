// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import ProgramPage, { generateMetadata } from '@/app/programs/[programId]/page';
import {
  MEDICINE_HUB_LINK_LABEL,
  medicineFaq,
  medicineMeta,
  medicineTableRows,
} from '@/data/medicineGuide';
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

describe('MedicineGuide and medicine child pages (#615)', () => {
  it('renders /programs/medicine metadata, answer block, 3 questions, 5-row table, links, and matching JSON-LD', async () => {
    const meta = await generateMetadata({ params: Promise.resolve({ programId: 'medicine' }) });
    expect(meta.title).toBe(medicineMeta.title);
    expect(`${meta.title} | MyWay`).toBe(
      'לימודי רפואה: כמה פסיכומטרי צריך, תנאי קבלה והרשמה תשפ״ח | MyWay',
    );
    expect(meta.openGraph?.title).toBe(medicineMeta.ogTitle);
    expect(meta.description).toBe(medicineMeta.description);
    expect(meta.openGraph?.description).toBe(medicineMeta.description);
    expect(meta.twitter?.description).toBe(medicineMeta.description);
    expect(meta.description).not.toContain('התנאים המחייבים באתר המוסד');

    const { unmount } = render(
      await ProgramPage({ params: Promise.resolve({ programId: 'medicine' }) }),
    );
    const main = screen.getByRole('main');
    expect(screen.getByRole('heading', { level: 1 }).textContent?.trim()).toBe('רפואה');

    const h2s = screen.getAllByRole('heading', { level: 2 }).map((el) => el.textContent?.trim());
    for (const heading of [
      'כמה פסיכומטרי צריך לרפואה?',
      'כמה שנים לומדים רפואה?',
      'מתי נרשמים ללימודי רפואה לתשפ״ח?',
      'הרשמה לרפואה שש־שנתית — תשפ״ח',
      'שאלות נפוצות על לימודי רפואה',
    ]) {
      expect(h2s).toContain(heading);
    }

    const answer = main.querySelector('p')?.parentElement?.querySelector('p:last-of-type');
    expect(answer?.textContent).toBe(
      'חולמים להיות רופאים? כאן מחכות לכם התשובות לשאלות הכי חשובות בדרך לרפואה: כמה פסיכומטרי צריך, כמה שנים נמשכים הלימודים ומתי נרשמים לשנת הלימודים תשפ״ח. השוו את תנאי הקבלה ואת חלונות ההרשמה, הכניסו את הציונים שלכם למחשבון סיכויי הקבלה וגלו מיד איפה אתם עומדים.',
    );
    expect(answer?.textContent).not.toMatch(/תל אביב|טכניון|העברית|בר[-־]אילן|בן[-־]גוריון|אריאל/);

    const table = screen.getByRole('table', { name: 'הרשמה לרפואה שש־שנתית — תשפ״ח' });
    const rows = within(table).getAllByRole('row').slice(1);
    expect(rows).toHaveLength(5);
    expect(
      within(rows[0])
        .getAllByRole('cell')
        .every((td) => td.textContent === ''),
    ).toBe(true);
    expect(within(rows[1]).getAllByRole('cell')[0].textContent).toBe('31.01.2027 בשעה 10:00');
    expect(within(rows[1]).getAllByRole('cell')[1].textContent).toBe('');
    expect(within(rows[1]).getAllByRole('cell')[2].textContent).toBe('');
    expect(within(rows[2]).getAllByRole('cell')[0].textContent).toBe('');
    expect(within(rows[2]).getAllByRole('cell')[1].textContent).toBe('30.04.2027');
    expect(within(rows[2]).getAllByRole('cell')[2].textContent).toBe('אפריל 2027');
    expect(within(rows[3]).getAllByRole('cell')[0].textContent).toBe('01.01.2027');
    expect(within(rows[3]).getAllByRole('cell')[1].textContent).toBe('28.02.2027 בחצות');
    expect(within(rows[3]).getAllByRole('cell')[2].textContent).toBe('מרץ/אפריל');
    expect(within(rows[4]).getAllByRole('cell')[0].textContent).toBe('31.01.2027');
    expect(table.textContent).not.toContain('אריאל');

    const text = main.textContent ?? '';
    for (const banned of [
      'מועדי ההרשמה והבחינות לתשפ״ח יעודכנו באתר האוניברסיטה',
      'אלה תנאי סף לרישום ולהמשך המיון, ואינם מבטיחים קבלה לרפואה',
      'עדכנו אותי כשיתפרסמו תנאי הקבלה',
      'לאתר המוסד',
      'טרם פורסם',
      'לא פורסם',
    ]) {
      expect(text).not.toContain(banned);
    }
    expect(main.querySelector('a[href="/registration-dates"]')).toBeNull();
    expect(main.querySelector('a[href="/programs/nursing"]')).not.toBeNull();
    expect(main.querySelector('a[href="/psychometric-dates"]')).not.toBeNull();
    expect(main.querySelector('a[href="/sekhem-calculator"]')).not.toBeNull();
    expect(main.querySelector('a[href="/calculator"]')).not.toBeNull();
    unmount();

    const html = renderToStaticMarkup(
      await ProgramPage({ params: Promise.resolve({ programId: 'medicine' }) }),
    );
    const scripts = [
      ...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),
    ];
    expect(scripts).toHaveLength(1);
    const payload = JSON.parse(scripts[0][1]) as { '@graph': Record<string, unknown>[] };
    const types = payload['@graph'].map((node) => node['@type']);
    expect(types).toContain('EducationalOccupationalProgram');
    expect(types).toContain('BreadcrumbList');
    expect(types).toContain('ItemList');
    expect(types).toContain('FAQPage');
    expect(types).not.toContain('Event');

    const list = payload['@graph'].find((node) => node['@type'] === 'ItemList') as {
      itemListElement: { position: number; url: string }[];
    };
    expect(list.itemListElement.map((e) => [e.position, new URL(e.url).pathname])).toEqual(
      medicineTableRows.map((row, idx) => [idx + 1, row.href]),
    );

    const faqLd = payload['@graph'].find((node) => node['@type'] === 'FAQPage') as {
      mainEntity: { name: string; acceptedAnswer: { text: string } }[];
    };
    expect(faqLd.mainEntity.map((q) => [q.name, q.acceptedAnswer.text])).toEqual(
      medicineFaq.map((q) => [q.question, q.answer]),
    );
  });

  it('cleans disclaimer/CTA/source links and adds hub back-link on all 5 medicine child pages', async () => {
    for (const id of [
      'tau_medicine',
      'technion_medicine',
      'huji_medicine',
      'biu_medicine',
      'bgu_medicine',
    ]) {
      const meta = await generateMetadata({ params: Promise.resolve({ programId: id }) });
      expect(meta.description, id).not.toContain('התנאים המחייבים באתר המוסד');
      expect(meta.openGraph?.description, id).not.toContain('התנאים המחייבים באתר המוסד');
      expect(meta.twitter?.description, id).not.toContain('התנאים המחייבים באתר המוסד');

      const { unmount } = render(await ProgramPage({ params: Promise.resolve({ programId: id }) }));
      const main = screen.getByRole('main');
      expect(main.textContent, id).not.toContain('עדכנו אותי כשיתפרסמו תנאי הקבלה');
      expect(main.textContent, id).not.toContain('לאתר המוסד');
      expect(main.querySelector('a[href^="http"]'), id).toBeNull();
      expect(
        within(main).getByRole('link', { name: MEDICINE_HUB_LINK_LABEL }).getAttribute('href'),
      ).toBe('/programs/medicine');

      if (id === 'tau_medicine') {
        expect(main.textContent).not.toContain(
          'מועדי ההרשמה והבחינות לתשפ״ח יעודכנו באתר האוניברסיטה',
        );
      }
      if (id === 'biu_medicine') {
        expect(main.textContent).not.toContain('ההרשמה לתשפ״ח טרם החלה');
        expect(main.textContent).toContain(
          'ההרשמה לתשפ״ח לתוכנית השש־שנתית: 01.01.2027–28.02.2027.',
        );
      }
      unmount();
    }
  });

  it('strips the removed BIU disclaimer sentence from medicine:biu in DB serialization', () => {
    const seed = buildCatalogueSeed();
    const serialized = serializeProgramRow({
      program: seed.programs.find((p) => p.id === 'medicine')! as ProgramRow,
      relations: seed.programInstitutions.filter(
        (r) => r.programId === 'medicine',
      ) as ProgramInstitutionRow[],
      requirements: seed.admissionRequirements
        .filter((r) => r.programId === 'medicine')
        .map((r) =>
          r.institutionId === 'biu'
            ? {
                ...r,
                specificAdmissionNotes: [
                  'לתוכנית השש־שנתית: פסיכומטרי ישראלי 680 לפחות ובגרות משוקללת 101 לפחות.',
                  'אלה תנאי סף לרישום ולהמשך המיון, ואינם מבטיחים קבלה לרפואה.',
                ],
              }
            : r,
        ) as AdmissionRequirementRow[],
      thresholds: [],
      sourceUrls: [],
      institutionsById: new Map(
        seed.institutions.map((i) => [i.id, i as unknown as InstitutionRow]),
      ),
    });
    const biuDetail = serialized.institutionDetails?.find((d) =>
      d.institutionName.includes('בר-אילן'),
    );
    expect(biuDetail?.specificAdmissionNotes.join(' ')).not.toContain(
      'אלה תנאי סף לרישום ולהמשך המיון, ואינם מבטיחים קבלה לרפואה.',
    );
  });
});
