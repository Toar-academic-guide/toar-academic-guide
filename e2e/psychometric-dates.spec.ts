import { expect, test } from './fixtures';
import { psychometricDates } from '../src/data/psychometricDates';
import { getSittingStatuses } from '../src/lib/psychometricDates';

for (const width of [1280, 390]) {
  test(`official psychometric dates and registration status at ${width}px`, async ({
    page,
    baseURL,
  }) => {
    const origin = new URL(baseURL ?? 'http://localhost:3000').origin;
    await page.route('**/*', (route) =>
      new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
    );
    await page.route('**/api/enquiries**', (route) => route.abort());
    await page.setViewportSize({ width, height: 900 });
    const before = new Date();
    await page.goto('/psychometric-dates');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText('מועדי פסיכומטרי 2027');
    // Accept either side if Jerusalem midnight crossed the request; the server clock stays real.
    const statuses = getSittingStatuses(psychometricDates, before);
    const afterStatuses = getSittingStatuses(psychometricDates, new Date());
    const rows = main.getByRole('region', { name: 'מועדי הבחינה הקרובים' }).locator('tbody tr');
    const actualRows = await rows.allTextContents();
    const matches = (expected: typeof statuses) =>
      expected.length === actualRows.length &&
      expected.every(
        ({ sitting, hasEnded, registrationOpen, isNextOpen }, index) =>
          actualRows[index].includes(sitting.displayLabel) &&
          actualRows[index].includes('התקיים') === hasEnded &&
          actualRows[index].includes(sitting.regions.join(', ')) &&
          actualRows[index].includes(sitting.languages.join(', ')) &&
          actualRows[index].includes('ההרשמה נסגרה') === (!hasEnded && !registrationOpen) &&
          actualRows[index].includes('המועד הקרוב') === isNextOpen,
      );
    expect(matches(statuses) || matches(afterStatuses)).toBe(true);
    await expect(
      // Approved copy update, Amit via Jorje 2026-10-29 (sales-copy rows 41)
      main.getByRole('link', { name: 'יש לכם ציון? בדקו לאן אתם מתקבלים', exact: true }),
    ).toHaveAttribute('href', '/sekhem-calculator');
    await expect(page.locator('header nav a[href="/psychometric-dates"]')).toHaveCount(0);
    await expect(main).not.toContainText('סכם');
    await expect(main.getByRole('heading', { name: 'שאלות נפוצות' })).toBeVisible();
    await expect(main.getByRole('link', { name: 'בחינת אמירנט' })).toHaveAttribute(
      'href',
      '/amirnet',
    );
    for (const target of await main.locator('a:visible, summary:visible').all()) {
      const box = await target.boundingBox();
      expect(box!.width).toBeGreaterThanOrEqual(44);
      expect(box!.height).toBeGreaterThanOrEqual(44);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  });
}
