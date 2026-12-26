import { test, expect } from '@playwright/test';

test('conflict lets reception drag the occupied patient to an alternative and confirm', async ({ page }) => {
  test.setTimeout(120_000);
  await page.route('**/api/v1/appointments/availability?*', (route) => {
    const from = new URL(route.request().url()).searchParams.get('from')!;
    return route.fulfill({ json: { slots: [{ date: from, time: '09:30' }] } });
  });
  await page.route('**/api/v1/appointments?*', (route) => route.fulfill({ json: { data: [] } }));
  await page.goto('/tests/ui-fixtures/appointment-conflict.html', { waitUntil: 'domcontentloaded', timeout: 90_000 });
  await expect(page.getByRole('dialog')).toContainText('المريض الأول');
  const source = page.locator('.care-patient-draggable');
  const target = page.locator('button.care-slot-card.available');
  await target.scrollIntoViewIfNeeded();
  const from = await source.boundingBox();
  const to = await target.boundingBox();
  if (!from || !to) throw new Error('Drag elements are not visible');
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2 + 10, from.y + from.height / 2, { steps: 3 });
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 10 });
  await expect(target).toHaveClass(/drop-target/);
  await page.mouse.up();
  await expect(page.locator('button.care-slot-card.selected')).toHaveCount(1, { timeout: 5000 });
  await page.getByRole('button', { name: 'تأكيد الموعد' }).click();
  await expect(page.getByTestId('result')).toContainText('09:30 AM');
});

test('conflict can be cancelled without saving', async ({ page }) => {
  test.setTimeout(120_000);
  await page.route('**/api/v1/appointments/**', (route) => route.fulfill({ json: { slots: [], data: [] } }));
  await page.goto('/tests/ui-fixtures/appointment-conflict.html', { waitUntil: 'domcontentloaded', timeout: 90_000 });
  await page.getByRole('button', { name: 'رجوع' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByTestId('result')).toBeEmpty();
});
