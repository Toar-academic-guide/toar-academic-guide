// @vitest-environment jsdom

import { render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
vi.mock('server-only', () => ({}));
vi.mock('@/components/WayPageShell', () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
import Page, { metadata } from './page';

afterEach(() => {
  vi.useRealTimers();
});

it('expires the December forecast in the visible FAQ and schema after January 20', () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime('2027-01-20T22:00:00Z');
  const { container } = render(<Page />);
  expect(container.textContent).not.toContain('20.1.2027');
});

it('renders the indexable calculator explanation and sends guests to the existing journey', () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime('2027-01-20T21:59:59Z');
  const { container } = render(<Page />);
  const main = screen.getByRole('main');
  expect(within(main).getByRole('heading', { level: 1 }).textContent).toBe(
    'לאן אני מתקבל/ת עם הציונים שלי?',
  );
  expect(within(main).getAllByRole('link', { name: /בדקו.*לאן אתם מתקבלים/ })).toHaveLength(2);
  expect(
    within(main)
      .getAllByRole('link', { name: /בדקו.*לאן אתם מתקבלים/ })
      .every((link) => link.getAttribute('href') === '/app/calculator'),
  ).toBe(true);
  expect(within(main).getAllByRole('listitem')).toHaveLength(4);
  const scores = within(main).getByText('הציונים שלי').closest('li')!;
  expect(scores.textContent).toContain('נבחנתם בדצמבר 2026 ואילך?');
  expect(scores.querySelector('a')?.getAttribute('href')).toBe(
    '/psychometric-two-domain#admissions',
  );
  expect(within(main).getByRole('table').textContent).toContain('680–699');
  expect(within(main).getByText('680–699').getAttribute('dir')).toBe('ltr');
  expect(within(main).getByRole('table').textContent).toContain('105 ומעלה');
  expect(within(main).queryByRole('link', { name: 'לימודים ללא פסיכומטרי' })).toBeNull();
  expect(main.textContent).not.toMatch(/מתואם|כל התארים|%|שנבדק|לא אומת|אומתו|בדקו באתר המוסד/);
  expect(metadata.alternates?.canonical).toBe('https://findmyway.co.il/calculator');
  expect(metadata.robots).toBeUndefined();

  const graph = JSON.parse(
    container.querySelector('script[type="application/ld+json"]')!.textContent!,
  )['@graph'];
  expect(
    graph.find((node: { '@type': string }) => node['@type'] === 'WebApplication').featureList,
  ).toEqual(['מה ללמוד', 'איפה ללמוד', 'הציונים שלי', 'האפשרויות שלי']);
  const faq = graph.filter((node: { '@type': string }) => node['@type'] === 'FAQPage');
  expect(faq).toHaveLength(1);
  const questions = faq[0].mainEntity;
  expect(questions).toHaveLength(7);
  expect(questions.at(-1).acceptedAnswer.text).toContain(
    'ציוני מועד דצמבר 2026 צפויים להתפרסם ב־20.1.2027, לפי מאל״ו.',
  );
  for (const item of questions) {
    const details = within(main).getByText(item.name).closest('details')!;
    expect(details.querySelector('p')!.textContent).toBe(item.acceptedAnswer.text);
  }
});
