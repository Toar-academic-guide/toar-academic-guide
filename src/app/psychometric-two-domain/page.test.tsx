// @vitest-environment jsdom

import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { twoDomainNiteUrls } from '@/data/twoDomainNiteUrls';
import { twoDomainPolicyUrls } from '@/data/twoDomainPolicyUrls';
import Page, { metadata } from './page';

vi.mock('@/components/PublicNavBar', () => ({ default: () => null }));
vi.mock('@/components/WayBackdrop', () => ({ default: () => null }));

function renderPage() {
  const root = document.createElement('div');
  root.innerHTML = renderToStaticMarkup(<Page />);
  return root;
}

describe('psychometric score choice guide', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime('2026-12-16T12:00:00Z');
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders the institution comparison and short answer in server HTML', () => {
    const root = renderPage();
    const table = root.querySelector('table[aria-labelledby="admissions"]');
    expect(table).not.toBeNull();
    expect(Array.from(table!.querySelectorAll('tbody th'), (th) => th.textContent)).toEqual([
      'אוניברסיטת בן־גוריון בנגב',
      'אוניברסיטת תל אביב',
      'הטכניון',
      'האוניברסיטה העברית',
      'אוניברסיטת חיפה',
    ]);
    expect(table?.querySelectorAll('time')).toHaveLength(0);
    expect(table?.textContent).not.toMatch(/נבדק בתאריך/);
    expect(root.textContent).not.toMatch(/נבדק בתאריך/);
    const answer = root.querySelector('#admissions-answer')?.textContent?.trim().split(/\s+/);
    expect(answer?.length).toBeGreaterThanOrEqual(30);
    expect(answer?.length).toBeLessThanOrEqual(60);
    expect(metadata.alternates?.canonical).toBe('https://findmyway.co.il/psychometric-two-domain');
  });

  it('keeps the verified BGU and TAU score rules separate from semester validity', () => {
    const root = renderPage();
    const rows = Array.from(root.querySelectorAll('table[aria-labelledby="admissions"] tbody tr'));
    const bgu = rows.find((row) => row.textContent?.includes('בן־גוריון'));
    expect(bgu?.textContent).toContain('לפני דצמבר 2026');
    expect(bgu?.textContent).toContain('אין צורך להיבחן שוב רק בגלל השינוי');
    expect(bgu?.querySelector('a')).toBeNull();
    const tau = rows.find((row) => row.textContent?.includes('תל אביב'));
    expect(tau?.textContent).toContain('הגבוה מבין שלושת הציונים');
    expect(tau?.textContent).toContain('פיילוט לשנתיים');
    expect(tau?.querySelector('a')).toBeNull();
    expect(twoDomainPolicyUrls).toMatchObject({
      bgu: 'https://www.bgu.ac.il/welcome/blog/articles/new-psychometry/',
      tauPolicy: 'https://go.tau.ac.il/he/psychometric-test',
      tauPsychometric: 'https://go.tau.ac.il/he/ba/psycho',
    });
    expect(bgu?.textContent).not.toContain('תשפ״ז');
    expect(tau?.textContent).not.toContain('תשפ״ז');
    expect(root.querySelector('#admissions')?.parentElement?.textContent).not.toContain('בר־אילן');
  });

  it('distinguishes Technion, HUJI and Haifa without a conversion or source links', () => {
    const root = renderPage();
    const rows = Array.from(root.querySelectorAll('table[aria-labelledby="admissions"] tbody tr'));
    expect(rows[2].textContent).toContain('מילולי וכמותי מאותו מועד');
    expect(rows[2].textContent).toContain('104 לפחות, ובמסלולי הרפואה 120 לפחות');
    expect(rows[2].textContent).toContain('אביב תשפ״ז');
    expect(rows[3].textContent).toContain('הגבוה מבין הציונים המתאימים לחוג');
    expect(rows[4].textContent).toContain('למי שנבחנו בשתיהן: הגבוה מבין שלושת הציונים');
    expect(rows[4].textContent).toContain('בסמסטר ב׳ תשפ״ז: הציון התלת־תחומי');
    expect(root.textContent).not.toMatch(/עוד לא פורסם|לא נמצא כלל|שנבדק|65\.3|475 -|0\.4/);
    expect(twoDomainPolicyUrls.technion).toContain('admissions.technion.ac.il');
    expect(twoDomainPolicyUrls.huji).toMatch(/^https:\/\/info\.huji\.ac\.il\//);
    expect(twoDomainPolicyUrls.haifa).toMatch(/^https:\/\/admissions\.haifa\.ac\.il\//);
    expect(root.textContent).toContain('אפשר להיבחן בפסיכומטרי במועדים רצופים?');
    expect(root.querySelector('a[href^="https://"]')).toBeNull();
    expect(twoDomainNiteUrls.announcement).toMatch(/nite\.org\.il/);
  });

  it('leads with the format and score calculation, then mirrors all six visible FAQs', () => {
    const root = renderPage();
    const lead = root.querySelector('article header p')!.textContent!;
    expect(lead.trim().split(/\s+/).length).toBeGreaterThanOrEqual(40);
    expect(lead.trim().split(/\s+/).length).toBeLessThanOrEqual(60);
    expect(lead).toMatch(/דצמבר 2026.*מילולית.*כמותית.*200–800.*אמירנט/);
    expect(root.querySelector('#changes')?.parentElement?.textContent).toContain(
      'משך הבחינה הוא 150 דקות (כשעתיים וחצי), ללא הפסקות מתוכננות.',
    );
    expect(root.querySelector('#scores + p')?.textContent).toMatch(
      /במשקל שווה.*25%.*לא ממוצע פשוט.*המיקום היחסי/,
    );
    const headings = Array.from(root.querySelectorAll('[aria-labelledby="questions"] h3'));
    expect(headings).toHaveLength(6);
    expect(headings[3].textContent).toBe('כמה זמן נמשכת הבחינה הפסיכומטרית החדשה?');
    expect(headings[3].nextElementSibling?.textContent).toBe(
      '150 דקות, כשעתיים וחצי ברצף ובלי הפסקות. בפנים: מטלת כתיבה, שני פרקי חשיבה מילולית, שני פרקי חשיבה כמותית ופרק ניסיוני אחד שלא נכנס לציון. האנגלית כבר לא שם: נבחנים בה בנפרד באמירנט.',
    );
    expect(headings[4].nextElementSibling?.textContent).toContain('נוסחאות שונות');
    expect(headings[5].nextElementSibling?.textContent).toContain('20.1.2027');
    const faq = Array.from(root.querySelectorAll('script[type="application/ld+json"]'))
      .flatMap((script) => JSON.parse(script.textContent!)['@graph'])
      .filter((node) => node['@type'] === 'FAQPage');
    expect(faq).toHaveLength(1);
    expect(faq[0].mainEntity).toEqual(
      headings.map((heading) => ({
        '@type': 'Question',
        name: heading.textContent,
        acceptedAnswer: { '@type': 'Answer', text: heading.nextElementSibling!.textContent },
      })),
    );
  });

  it('retires the forecast from both FAQ surfaces after January 20 in Jerusalem', () => {
    vi.setSystemTime('2027-01-20T22:00:00Z');
    expect(renderPage().textContent).not.toContain('20.1.2027');
  });
});
