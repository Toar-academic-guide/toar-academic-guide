import { expect, test } from './fixtures';

test.describe('durable URL model', () => {
  test('guest profile retains official decimal averages, false confirmations and zero after reload', async ({
    page,
  }) => {
    await page.goto('/app/profile');
    await page.getByLabel('ממוצע משוקלל כולל בונוסים', { exact: true }).fill('110.5');
    const universityAverage = page.getByLabel('ממוצע בגרות רשמי של אוניברסיטת תל אביב (50–130)');
    await expect(universityAverage).toBeHidden();
    await page.getByText('ממוצעים רשמיים ונתוני קבלה (רשות)', { exact: true }).click();
    await universityAverage.fill('112.5');
    await page.getByLabel('ממוצע בגרות או הנדסאי מוכר של בן־גוריון (50–130)').fill('110.25');
    await page.getByLabel('אישור תנאי הגשה לתל אביב').selectOption('false');
    await page.getByLabel('אישור דרישות שפה בבן־גוריון').selectOption('false');
    await page.getByLabel('ציון סיווג במתמטיקה של אוניברסיטת תל אביב (0–100)').fill('0');
    await page.getByText('נתונים להנדסה בבן־גוריון', { exact: true }).click();
    await page.getByLabel('אפיק בדיקה להנדסה בבן־גוריון').selectOption('engineering_score');
    await page.getByLabel('השלמת קורס פיזיקה מוכר בבן־גוריון').selectOption('false');
    await page.getByLabel('מוסד המכינה המוכרת להנדסה').selectOption('bgu');
    await page.getByLabel('שנת סיום המכינה (2018 ואילך)').fill('2026');
    await page.getByLabel('יחידות מתמטיקה במכינה (4 או 5)').fill('5');
    await page.getByLabel('ציון מתמטיקה במכינה', { exact: true }).fill('95');
    await page.getByLabel('יחידות פיזיקה במכינה (4 או 5)').fill('5');
    await page.getByLabel('ציון פיזיקה במכינה', { exact: true }).fill('90');
    await page.getByLabel('ממוצע מכינת בן־גוריון למדעים מדויקים והנדסה').fill('91.25');
    await page.getByLabel('תעודת הנדסאי מוסמך מוכרת בבן־גוריון').selectOption('true');
    await page.getByLabel('שעות מתמטיקה או אלגברה ליניארית בתעודת הנדסאי').fill('90');
    await page.getByLabel('ציון מתמטיקה בתעודת הנדסאי', { exact: true }).fill('96');
    await page.getByLabel('שעות פיזיקה בתעודת הנדסאי').fill('90');
    await page.getByLabel('ציון פיזיקה בתעודת הנדסאי', { exact: true }).fill('85');
    await page.getByLabel('כל נתוני ההנדסה הרלוונטיים הוזנו').check();
    await page.getByRole('button', { name: 'שמרו והמשיכו לשאלון ←' }).click();
    await expect(page).toHaveURL(/\/app\/assessment$/);
    await page.goto('/app/profile');
    await page.reload();
    await expect(page.getByLabel('ממוצע משוקלל כולל בונוסים', { exact: true })).toHaveValue(
      '110.5',
    );
    await expect(page.getByLabel('ממוצע בגרות רשמי של אוניברסיטת תל אביב (50–130)')).toHaveValue(
      '112.5',
    );
    await expect(page.getByLabel('ממוצע בגרות או הנדסאי מוכר של בן־גוריון (50–130)')).toHaveValue(
      '110.25',
    );
    await expect(page.getByLabel('אישור תנאי הגשה לתל אביב')).toHaveValue('false');
    await expect(page.getByLabel('אישור דרישות שפה בבן־גוריון')).toHaveValue('false');
    await expect(page.getByLabel('ציון סיווג במתמטיקה של אוניברסיטת תל אביב (0–100)')).toHaveValue(
      '0',
    );
    await page.getByText('נתונים להנדסה בבן־גוריון', { exact: true }).click();
    await expect(page.getByLabel('אפיק בדיקה להנדסה בבן־גוריון')).toHaveValue('engineering_score');
    await expect(page.getByLabel('השלמת קורס פיזיקה מוכר בבן־גוריון')).toHaveValue('false');
    await expect(page.getByLabel('מוסד המכינה המוכרת להנדסה')).toHaveValue('bgu');
    await expect(page.getByLabel('שנת סיום המכינה (2018 ואילך)')).toHaveValue('2026');
    await expect(page.getByLabel('ציון מתמטיקה במכינה', { exact: true })).toHaveValue('95');
    await expect(page.getByLabel('ציון פיזיקה במכינה', { exact: true })).toHaveValue('90');
    await expect(page.getByLabel('ממוצע מכינת בן־גוריון למדעים מדויקים והנדסה')).toHaveValue(
      '91.25',
    );
    await expect(page.getByLabel('תעודת הנדסאי מוסמך מוכרת בבן־גוריון')).toHaveValue('true');
    await expect(page.getByLabel('שעות מתמטיקה או אלגברה ליניארית בתעודת הנדסאי')).toHaveValue(
      '90',
    );
    await expect(page.getByLabel('ציון מתמטיקה בתעודת הנדסאי', { exact: true })).toHaveValue('96');
    await expect(page.getByLabel('ציון פיזיקה בתעודת הנדסאי', { exact: true })).toHaveValue('85');
    await expect(page.getByLabel('כל נתוני ההנדסה הרלוונטיים הוזנו')).toBeChecked();
  });

  test('a guest can go straight from the assessment introduction to the calculator', async ({
    page,
  }) => {
    await page.goto('/app/assessment');
    await expect(page.getByRole('button', { name: 'להתחיל בשאלון' })).toBeVisible();
    await page.getByRole('link', { name: 'לבדוק איפה אוכל להתקבל' }).click();
    await expect(page).toHaveURL(/\/app\/calculator$/);
    await expect(page.getByRole('heading', { name: 'מה מעניין אתכם ללמוד?' })).toBeVisible();
  });

  test('direct recommendations entry shows a prerequisite state', async ({ page }) => {
    await page.goto('/app/recommendations');

    await expect(page).toHaveURL(/\/app\/recommendations$/);
    await expect(page.getByText('כדי להציג המלצות צריך להשלים שאלון')).toBeVisible();
  });

  test('browser back moves through durable app URLs', async ({ page }) => {
    await page.goto('/app/recommendations');
    await page.goto('/app/calculator');
    await page.goto('/app/saved-programs');

    await page.goBack();
    await expect(page).toHaveURL(/\/app\/calculator$/);

    await page.goBack();
    await expect(page).toHaveURL(/\/app\/recommendations$/);
  });

  test('public catalogue pages render without login', async ({ page }) => {
    await page.goto('/programs/cs');
    await expect(page.getByRole('heading', { level: 1, name: 'מדעי המחשב' })).toBeVisible();
    // The CS hub names the calculator's supported routes without changing the target.
    await expect(
      page.getByRole('link', { name: 'בדקו מסלולים נתמכים', exact: true }),
    ).toHaveAttribute('href', '/app/calculator?program=cs');

    await page.goto('/institutions/tau');
    await expect(
      page.getByRole('heading', { level: 1, name: 'אוניברסיטת תל אביב: תנאי קבלה' }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'שאלון התאמה' })).toHaveAttribute(
      'href',
      '/app/assessment',
    );
  });

  for (const width of [1280, 390]) {
    test(`CS threshold links retain Hebrew-number spaces at ${width}px`, async ({ page }) => {
      const pageOrigin = new URL(process.env.BASE_URL || 'http://localhost:3000').origin;
      await page.route('**/*', (route) => {
        const request = route.request();
        if (request.method() !== 'GET' || new URL(request.url()).origin !== pageOrigin) {
          return route.abort();
        }
        return route.continue();
      });
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/programs/cs');
      for (const [index, value] of [
        [1, 'סף קבלה 705 · סף דחייה 695'],
        [2, '700 ומעלה; טווח המתנה 680–699'],
        [5, 'ממוצע בגרות 104 ומעלה'],
      ] as const) {
        const cell = page.locator('#cs-thresholds tbody tr').nth(index).locator('td').nth(1);
        const valueText = cell.locator('span').last();
        expect(await valueText.evaluate((element) => (element as HTMLElement).innerText)).toBe(
          value,
        );
        await expect(cell.locator('a')).toHaveCount(0);
      }
    });
  }

  test('internal data health remains fail-closed for unauthenticated visitors', async ({
    page,
  }) => {
    const response = await page.goto('/internal/data-health');

    expect(response?.status()).toBe(404);
    await expect(page.getByText('Operational Data Health')).toHaveCount(0);
  });
});

for (const width of [1440, 390]) {
  test(`shared navigation keeps catalogue, saved and home destinations at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const header = page.locator('header');
    const openMobileMenu = async () => {
      if (width === 390) {
        const hamburger = header.getByRole('button', { name: 'תפריט ניווט' });
        if ((await hamburger.getAttribute('aria-expanded')) === 'false') await hamburger.click();
      }
    };
    const checkHeader = async () => {
      await expect(header).toHaveCount(1);
      await openMobileMenu();
      await expect(header.getByRole('link', { name: 'מה הסיכויים שלי?' })).toBeVisible();
      await expect(header.getByRole('link', { name: 'הרשימה שלי' })).toBeVisible();
      await expect(header.getByRole('link', { name: 'מי אנחנו' })).toHaveCount(0);
      await expect(page.locator('footer').getByRole('link', { name: 'מי אנחנו' })).toHaveAttribute(
        'href',
        '/about',
      );
      const institutions = header.getByRole('button', { name: 'איפה ללמוד?' });
      if ((await institutions.getAttribute('aria-expanded')) === 'false')
        await institutions.click();
      await expect(header.getByRole('link', { name: 'מוסדות לימוד' })).toBeVisible();
    };
    await checkHeader();
    await header.getByRole('link', { name: 'מוסדות לימוד' }).click();
    await expect(page).toHaveURL(/\/institutions$/);
    await checkHeader();
    await page.getByRole('link', { name: 'אוניברסיטת תל אביב', exact: true }).click();
    await expect(page).toHaveURL(/\/institutions\/tau$/);
    await checkHeader();
    await page
      .locator('main')
      .getByRole('link', { name: /מדעי המחשב/ })
      .first()
      .click();
    await expect(page).toHaveURL(/\/programs\//);
    await checkHeader();
    await header.getByRole('link', { name: 'MyWay', exact: true }).click();
    await expect(page.getByRole('link', { name: 'בדקו לאן אתם מתקבלים' })).toBeVisible();
    await page.evaluate(() => {
      window.location.hash = 'intent';
    });
    await expect(page).toHaveURL(/#intent$/);
    await openMobileMenu();
    await header.getByRole('link', { name: 'הרשימה שלי' }).click();
    await header.getByRole('link', { name: 'כניסה' }).click();
    await page.getByPlaceholder('you@example.com').waitFor();
    await page.goBack();
    await expect(page.getByRole('heading', { name: 'הרשימה שלי', exact: true })).toBeVisible();
    await page.goForward();
    await expect(page.getByPlaceholder('you@example.com')).toBeVisible();
    await page.goBack();
    await header.getByRole('link', { name: 'MyWay', exact: true }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('link', { name: 'בדקו לאן אתם מתקבלים' })).toBeVisible();
    await page.goto('/app/calculator');
    await header.getByRole('link', { name: 'MyWay', exact: true }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('link', { name: 'בדקו לאן אתם מתקבלים' })).toBeVisible();
    await openMobileMenu();
    await header.getByRole('link', { name: 'הרשימה שלי' }).click();
    await expect(page).toHaveURL(/#saved$/);
    await header.getByRole('link', { name: 'כניסה' }).click();
    await expect(page).toHaveURL(/\/login\?next=%2F%23saved$/);
    await page.goBack();
    await expect(page).toHaveURL(/#saved$/);
    await expect(page.getByRole('heading', { name: 'הרשימה שלי', exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { name: 'הרשימה שלי', exact: true })).toBeVisible();
    await checkHeader();
  });
}
