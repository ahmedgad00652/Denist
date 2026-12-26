import { test, expect } from '@playwright/test';

test('timeline identifies booked and absence-affected patients and confirms an available time', async ({ page }) => {
  test.setTimeout(120_000);
  await page.route('**/api/v1/appointments/availability?*', (route) => route.fulfill({ json: { slots: [{ date: '2099-01-15', time: '09:30' }] } }));
  await page.route('**/api/v1/appointments?*', (route) => route.fulfill({ json: { data: [
    { id: 1, patient_name: 'مريض محجوز', starts_at: '2099-01-15T07:00:00Z', ends_at: '2099-01-15T07:30:00Z', status: 'confirmed' },
    { id: 2, patient_name: 'مريض متأثر', starts_at: '2099-01-16T07:00:00Z', ends_at: '2099-01-16T07:30:00Z', status: 'needs_reschedule' },
  ] } }));
  await page.goto('/tests/ui-fixtures/care-booking.html', { waitUntil: 'domcontentloaded', timeout: 90_000 });
  await expect(page.locator('.care-slot-card.booked')).toContainText('مريض محجوز');
  await expect(page.locator('.care-slot-card.absence').filter({ hasText: 'مريض متأثر' })).toHaveCount(1);
  await expect(page.locator('button.care-slot-card.booked')).toHaveCount(0);
  await page.locator('button.care-slot-card.available').click();
  await page.getByRole('button', { name: 'تأكيد الموعد' }).click();
  await expect(page.getByTestId('booked')).toHaveText('2099-01-15 09:30 AM');
});

test('follow-up shows the doctor note and lets reception choose a day', async ({ page }) => {
  test.setTimeout(120_000);
  await page.route('**/api/v1/appointments/availability?*', (route) => route.fulfill({ json: { slots: [
    { date: '2099-01-15', time: '09:30' }, { date: '2099-01-16', time: '10:00' },
  ] } }));
  await page.route('**/api/v1/appointments?*', (route) => route.fulfill({ json: { data: [] } }));
  await page.goto('/tests/ui-fixtures/care-booking.html?followup=1', { waitUntil: 'domcontentloaded', timeout: 90_000 });
  await expect(page.locator('.care-recommendation')).toContainText('ملاحظة الجلسة القادمة');
  await page.locator('.care-day-tabs button').nth(1).click();
  await page.locator('button.care-slot-card.available').click();
  await page.getByRole('button', { name: 'تأكيد الموعد' }).click();
  await expect(page.getByTestId('booked')).toHaveText('2099-01-16 10:00 AM');
});
