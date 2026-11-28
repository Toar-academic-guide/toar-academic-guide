// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
vi.mock('@/context/AuthContext', () => ({ useAuth: () => ({ loading: false, user: null }) }));
vi.mock('next/navigation', () => ({ usePathname: () => '/registration-dates' }));
import Page, { metadata } from './page';
import SemesterValidity from '../psychometric-dates/SemesterValidity';
import {
  springRegistration,
  autumnRegistration,
  springProgrammeLists,
  registrationFaq,
} from '@/data/registrationDates';

it('renders the shared spring dates, source scope and deliberate unknowns in initial HTML', () => {
  const html = renderToStaticMarkup(<Page />);
  expect(html).toContain('מועדי הרשמה לתואר ראשון 2027');
  render(<Page />);
  const main = screen.getByRole('main');
  const rows = within(main).getAllByRole('table')[0].querySelectorAll('tbody tr');
  expect(rows).toHaveLength(6);
  for (const [i, row] of springRegistration.entries()) {
    expect(rows[i].textContent).toContain(row.institution);
    expect(rows[i].textContent).toContain(row.opens);
    for (const value of [row.closes, row.lastPsychometric, row.semesterStart])
      if (value) expect(rows[i].textContent).toContain(value);
    expect(row.sourceUrls.length).toBeGreaterThan(0);
    expect(row.checkedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  }
  expect(rows[3].querySelectorAll('td')[2].textContent).toBe('');
  expect(rows[5].querySelectorAll('td')[2].textContent).toBe('—');
  expect(rows[1].textContent).toContain('לא פורסם');
  expect(main.textContent).not.toMatch(/נבדק בתאריך|עודכן לאחרונה/);
  expect(autumnRegistration.map((row) => row.id)).toEqual(['technion', 'bgu', 'haifa-design']);
  expect(autumnRegistration[0].opens).toBeNull();
  const validity = renderToStaticMarkup(<SemesterValidity />);
  for (const row of springRegistration)
    for (const value of [row.opens, row.closes, row.semesterStart])
      if (value)
        expect(new DOMParser().parseFromString(validity, 'text/html').body.textContent).toContain(
          value,
        );
});
it('keeps spring examples historical and undergraduate, with official destinations and internal navigation', () => {
  render(<Page />);
  const section = screen.getByRole('region', { name: 'אפשר להתחיל תואר ראשון במרץ?' });
  expect(within(section).getAllByText('רשימת תשפ״ו — תואר ראשון')).toHaveLength(3);
  expect(section.textContent).not.toMatch(/תואר שני|מוסמך|תעודת הוראה|עיוני\/מחקרי/);
  for (const list of springProgrammeLists) {
    expect(list.degree).toBe('BA');
    expect(list.year).toBe('תשפ״ו');
    expect(section.querySelector(`a[href="${list.sourceUrl}"]`)).not.toBeNull();
    for (const item of list.items) expect(section.textContent).toContain(item);
  }
  expect(section.textContent).toContain('לבעלי רקע אקדמי בלבד');
  for (const href of [
    '/calculator',
    '/open-days',
    '/psychometric-dates#semester-validity',
    '/programs/huji_cs',
  ])
    expect(screen.getByRole('main').querySelector(`a[href="${href}"]`)).not.toBeNull();
});
it('has a self canonical and visible-matched FAQ without registration Event markup', () => {
  const { container } = render(<Page />);
  expect(metadata.alternates?.canonical).toBe('https://findmyway.co.il/registration-dates');
  const graph = JSON.parse(
    container.querySelector('script[type="application/ld+json"]')!.textContent!,
  )['@graph'];
  expect(graph.map((x: { '@type': string }) => x['@type'])).toEqual([
    'WebPage',
    'BreadcrumbList',
    'FAQPage',
  ]);
  const faq = graph.find((x: { '@type': string }) => x['@type'] === 'FAQPage');
  expect(faq.mainEntity).toHaveLength(4);
  for (const [i, item] of registrationFaq.entries()) {
    expect(faq.mainEntity[i].name).toBe(item.question);
    expect(faq.mainEntity[i].acceptedAnswer.text).toBe(item.answer);
    expect(container.textContent).toContain(item.question);
    expect(container.textContent).toContain(item.answer);
  }
});
