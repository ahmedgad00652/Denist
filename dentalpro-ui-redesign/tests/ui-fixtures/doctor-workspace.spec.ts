import { test, expect } from '@playwright/test';

test('selected patient, clinical notes and treatment options survive reload', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('/tests/ui-fixtures/doctor-workspace.html', { waitUntil: 'domcontentloaded', timeout: 90_000 });
  await page.locator('.doctor-queue-row').filter({ hasText: 'الثاني' }).click();
  await page.locator('.clinical-record-form textarea').first().fill('ألم تجريبي');
  await page.locator('.flow-option input:not([type=radio])').first().fill('حشو تجريبي');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('.doctor-queue-row.active')).toContainText('الثاني');
  await expect(page.locator('.chairside-heading')).toContainText('الثاني');
  await expect(page.locator('.clinical-record-form textarea').first()).toHaveValue('ألم تجريبي');
  await expect(page.locator('.flow-option input:not([type=radio])').first()).toHaveValue('حشو تجريبي');
});

test('same-visit return is separate from closing for a new session', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('/tests/ui-fixtures/doctor-workspace.html', { waitUntil: 'domcontentloaded', timeout: 90_000 });
  await page.locator('.clinical-record-form textarea').nth(3).fill('تم تسجيل ما جرى');
  await page.getByRole('button', { name: 'حفظ وإرسال للاستقبال للعودة' }).click();
  await expect(page.getByTestId('flow-event')).toContainText('paused:A0:تم تسجيل ما جرى');
  const returning = page.locator('.stage-return .clinic-stage-patient').filter({ hasText: 'الأول' });
  await expect(returning).toContainText('نفس الزيارة ما زالت مفتوحة');
  await returning.getByRole('button', { name: 'إرجاع للدكتور' }).click();
  await expect(page.getByTestId('flow-event')).toHaveText('returned:A0');
  await expect(page.locator('.stage-care .clinic-stage-patient').filter({ hasText: 'الأول' })).toHaveCount(1);
  await page.locator('.clinical-record-form textarea').nth(4).fill('متابعة الجلسة');
  await page.getByRole('button', { name: 'إنهاء الزيارة وطلب موعد جديد' }).click();
  await expect(page.getByTestId('flow-event')).toHaveText('Continue treatment:متابعة الجلسة');
});
