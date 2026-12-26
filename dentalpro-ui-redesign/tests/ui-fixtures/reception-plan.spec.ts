import { test, expect } from '@playwright/test';
test('reception sees selected alternatives and records a partial payment on the correct item', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('/tests/ui-fixtures/reception-plan.html', { waitUntil: 'domcontentloaded', timeout: 90_000 });
  await expect(page.locator('.plan-inbox-selected')).toContainText('Filling');
  await expect(page.locator('.plan-inbox-alternatives')).toContainText('Crown');
  const item = page.locator('.plan-inbox-item').filter({ hasText: 'Filling' });
  await item.getByRole('button', { name: 'تحصيل دفعة' }).click();
  await item.getByLabel('المبلغ المستلم').fill('200');
  await item.getByLabel('طريقة الدفع').selectOption('Instapay');
  await item.getByRole('button', { name: 'تسجيل الدفعة' }).click();
  await expect(page.getByTestId('last-payment')).toContainText('"itemId":"ITEM-1"');
  await expect(page.getByTestId('last-payment')).toContainText('"amount":200');
  await expect(page.getByTestId('last-payment')).toContainText('"method":"Instapay"');
  await expect(item).toContainText('10%');
});
