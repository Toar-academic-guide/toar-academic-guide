// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import BagrutImprovementPage, { metadata, revalidate } from './page';
import sitemap from '@/app/sitemap';
import { getStaticCatalogueInstitutions, getStaticCataloguePrograms } from '@/lib/catalogueStatic';

vi.mock('server-only', () => ({}));
vi.mock('@/components/WayPageShell', () => ({
  default: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock('@/server/catalogue/queries', () => ({
  listCataloguePrograms: vi.fn(async () => ({
    data: getStaticCataloguePrograms(),
    meta: { catalogueSource: 'static' },
  })),
  listCatalogueInstitutions: vi.fn(async () => ({
    data: getStaticCatalogueInstitutions(),
    meta: { catalogueSource: 'static' },
  })),
}));

describe('/bagrut-improvement (#616)', () => {
  it('uses 1-hour ISR and exact approved metadata', () => {
    expect(revalidate).toBe(3600);
    expect(metadata.title).toEqual({
      absolute: 'שיפור ציון בגרות 2027: איך נרשמים ומשפרים ציונים | MyWay',
    });
    expect(metadata.openGraph?.title).toBe('שיפור ציון בגרות 2027: איך נרשמים ומשפרים ציונים');
    expect(metadata.twitter?.title).toBe('שיפור ציון בגרות 2027: איך נרשמים ומשפרים ציונים');
    const description =
      'רוצים לשפר ציון בגרות? כך נרשמים נבחני משנה דרך בית הספר או כנבחנים אקסטרנים למועד קיץ 2027, מהו הציון הסופי בשיפור, ומתי בחינת האנגלית בעל פה.';
    expect(metadata.description).toBe(description);
    expect(metadata.openGraph?.description).toBe(description);
    expect(metadata.twitter?.description).toBe(description);
    expect(metadata.alternates).toEqual({
      canonical: 'https://findmyway.co.il/bagrut-improvement',
    });
  });

  it('renders H1, answer block, 4 H2 sections, 3 FAQs matching FAQPage JSON-LD, and outbound links with zero banned text', () => {
    render(<BagrutImprovementPage />);
    const main = screen.getByRole('main');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      'שיפור ציון בגרות: איך נרשמים למועד קיץ 2027?',
    );

    const h2s = screen.getAllByRole('heading', { level: 2 }).map((el) => el.textContent);
    expect(h2s).toEqual([
      'מי יכול לשפר ציון בגרות?',
      'איך נרשמים לשיפור בגרות למועד קיץ 2027?',
      'מה הציון הסופי כשמשפרים בגרות?',
      'בחינת האנגלית בעל פה בקיץ 2027: COBE ו־BOOST',
      'שאלות נפוצות על שיפור ציון בגרות',
    ]);

    expect(screen.getByRole('link', { name: 'מחשבון הסכם' }).getAttribute('href')).toBe(
      '/sekhem-calculator',
    );
    expect(
      screen.getByRole('link', { name: 'בדיקת סכם עם ציון הבגרות החדש' }).getAttribute('href'),
    ).toBe('/sekhem-calculator');
    expect(
      screen.getByRole('link', { name: 'קבלה ללימודים ללא פסיכומטרי' }).getAttribute('href'),
    ).toBe('/without-psychometric');
    expect(screen.getByRole('link', { name: 'מכינות קדם־אקדמיות' }).getAttribute('href')).toBe(
      '/programs/prep',
    );
    expect(main.querySelector('a[href="/bagrut-dates"]')).toBeNull();
    expect(main.querySelector('a[href="/amirnet"]')).toBeNull();
    expect(main.querySelector('a[href^="http"]')).toBeNull();

    const text = main.textContent ?? '';
    for (const banned of [
      'תשפ״ו',
      'תשפ״ד',
      '2024',
      '24–25.11',
      '1–2.12',
      '14.12.2026',
      '1.9–20.11',
      'הגבוה מביניהם',
      'הציון הגבוה',
      'לא פורסם',
      'טרם פורסם',
      'מקור',
      'טיוטה',
      'עודכנה',
    ]) {
      expect(text).not.toContain(banned);
    }

    const html = renderToStaticMarkup(<BagrutImprovementPage />);
    const scripts = [
      ...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g),
    ];
    expect(scripts).toHaveLength(1);
    const payload = JSON.parse(scripts[0][1]) as { '@graph': Record<string, unknown>[] };
    expect(payload['@graph'].map((node) => node['@type'])).toEqual([
      'WebPage',
      'BreadcrumbList',
      'FAQPage',
    ]);

    const faqLd = payload['@graph'][2] as {
      mainEntity: { name: string; acceptedAnswer: { text: string } }[];
    };
    const dts = [...main.querySelectorAll('dt')].map((el) => el.textContent);
    const dds = [...main.querySelectorAll('dd')].map((el) => el.textContent);
    expect(faqLd.mainEntity.map((q) => [q.name, q.acceptedAnswer.text])).toEqual(
      dts.map((q, i) => [q, dds[i]]),
    );
  });

  it('lists /bagrut-improvement in sitemap.xml with its authored content date', async () => {
    const entries = await sitemap();
    const match = entries.find(
      (entry) => entry.url === 'https://findmyway.co.il/bagrut-improvement',
    );
    expect(match).toMatchObject({
      url: 'https://findmyway.co.il/bagrut-improvement',
      lastModified: '2026-12-29',
    });
  });
});
