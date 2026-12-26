import { test, expect, type APIRequestContext } from '@playwright/test';

async function send(request: APIRequestContext, path: string, data: object) {
  const token = (await request.storageState()).cookies.find((c) => c.name === 'XSRF-TOKEN')?.value;
  const response = await request.post(path, { data, headers: {
    Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest', ...(token ? { 'X-XSRF-TOKEN': decodeURIComponent(token) } : {}),
  } });
  expect(response.ok(), `${path}: ${await response.text()}`).toBeTruthy();
  return response.json();
}

test('doctor-notifications save notes and keep dental charts separate', async ({ browser, request }) => {
  const runId = process.env.DENTALPRO_E2E_RUN_ID;
  if (!runId) throw new Error('A dedicated synthetic fixture run ID is required.');
  expect(await (await request.get('/__e2e/identity', { maxRedirects: 0 })).json())
    .toEqual({ environment: 'synthetic-e2e', runId, ledger: 'local-records' });
  const setup = await (await request.get('/api/v1/setup/status')).json();
  if (setup.needs_setup) await send(request, '/api/v1/setup', { name: 'Test Owner', email: 'owner@example.test', password: 'SyntheticTest2026', clinic_name: 'Synthetic clinic', doctor_name: 'Test Doctor', consultation_fee: '150' });
  await send(request, '/api/v1/login', { email: 'owner@example.test', password: 'SyntheticTest2026' });
  const availability = await (await request.get('/api/v1/appointments/availability?from=2099-01-15&days=1')).json();
  expect(availability.slots).toHaveLength(30);
  expect(availability.slots.at(-1)).toEqual({ date: '2099-01-15', time: '23:30' });
  const first = (await send(request, '/api/v1/patients', { full_name: 'Doctor Notice Sample', phone: '01000004441' })).patient;
  const second = (await send(request, '/api/v1/patients', { full_name: 'Other Chart Sample', phone: '01000004442' })).patient;
  await send(request, '/api/v1/appointments/walk-in', { patient_id: first.id });
  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    await page.goto('/');
    await page.getByLabel('البريد الإلكتروني للعمل').fill('owner@example.test');
    await page.getByLabel('كلمة المرور', { exact: true }).fill('SyntheticTest2026');
    await page.getByRole('button', { name: 'تسجيل الدخول' }).click();
    await page.getByRole('button', { name: 'الإشعارات', exact: true }).click();
    await page.locator('.notice-item').filter({ hasText: 'Doctor Notice Sample' }).click();
    const form = page.locator('.clinical-record-form');
    await expect(form).toBeVisible();
    await form.getByLabel('التشخيص / التقييم').fill('Initial assessment');
    await form.getByLabel('العلاج المنفذ في هذه الجلسة').fill('Recorded treatment');
    await form.getByRole('button', { name: 'حفظ ملاحظات الزيارة' }).click();
    await expect(form.getByRole('status')).toContainText('الخط الزمني');
    await form.getByLabel('التشخيص / التقييم').fill('');
    await form.getByRole('button', { name: 'حفظ ملاحظات الزيارة' }).click();
    await expect(form.getByRole('status')).toContainText('الخط الزمني');
    await page.getByRole('button', { name: 'فتح مخطط الأسنان' }).click();
    const chart = page.locator('.patient-dental-chart');
    await expect(chart.getByLabel('المريض')).toHaveValue(first.patient_code);
    await chart.getByRole('button', { name: '11 · غير مسجل' }).click();
    await chart.getByLabel('الحالة', { exact: true }).selectOption('Caries');
    await chart.getByLabel('ملاحظة إكلينيكية').fill('Recorded tooth note');
    await chart.getByRole('button', { name: 'حفظ الرسم' }).click();
    await expect(chart.getByRole('status')).toContainText('تم حفظ رسم الأسنان');
    await chart.getByLabel('المريض').selectOption(second.patient_code);
    await expect(chart.getByRole('button', { name: '11 · غير مسجل' })).toBeVisible();
    await chart.getByLabel('المريض').selectOption(first.patient_code);
    await expect(chart.getByRole('button', { name: '11 · تسوس' })).toBeVisible();
    await chart.getByRole('button', { name: '11 · تسوس' }).click();
    await expect(chart.getByLabel('ملاحظة إكلينيكية')).toHaveValue('Recorded tooth note');
    await page.locator('.account-dropdown summary').click();
    await expect(page.locator('.account-dropdown-content')).toBeVisible();
    await page.locator('.account-dropdown summary').click();
    await page.getByRole('button', { name: 'المرضى', exact: true }).click();
    const directory = page.locator('.directory-panel');
    await directory.getByRole('textbox').fill('Doctor Notice Sample');
    await expect(directory.locator('.table-row')).toHaveCount(1);
    const downloadPromise = page.waitForEvent('download');
    await directory.locator('.panel-header button').click();
    expect((await downloadPromise).suggestedFilename()).toBe('patient-directory.csv');
    await page.getByRole('button', { name: 'المواعيد', exact: true }).click();
    await expect(page.locator('.live-time-slot').last()).toContainText('11:30 PM');
  } finally { await context.close(); }
});

test('doctor-collection tracks partial payments per tooth', async ({ browser, request }) => {
  const runId = process.env.DENTALPRO_E2E_RUN_ID;
  expect(await (await request.get('/__e2e/identity', { maxRedirects: 0 })).json())
    .toEqual({ environment: 'synthetic-e2e', runId, ledger: 'local-records' });
  const setup = await (await request.get('/api/v1/setup/status')).json();
  if (setup.needs_setup) await send(request, '/api/v1/setup', { name: 'Test Owner', email: 'owner@example.test', password: 'SyntheticTest2026', clinic_name: 'Synthetic clinic', doctor_name: 'Test Doctor', consultation_fee: '150' });
  await send(request, '/api/v1/login', { email: 'owner@example.test', password: 'SyntheticTest2026' });
  const patient = (await send(request, '/api/v1/patients', { full_name: 'Collection Sample', phone: '01000004449' })).patient;
  await send(request, '/api/v1/appointments/walk-in', { patient_id: patient.id });
  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    await page.goto('/');
    await page.getByLabel('البريد الإلكتروني للعمل').fill('owner@example.test');
    await page.getByLabel('كلمة المرور', { exact: true }).fill('SyntheticTest2026');
    await page.getByRole('button', { name: 'تسجيل الدخول' }).click();
    await page.getByRole('button', { name: 'مساحة الطبيب', exact: true }).click();
    await page.getByRole('button', { name: /Collection Sample/ }).click();
    const editor = page.getByRole('region', { name: 'خيارات العلاج' });
    await editor.getByLabel('اسم العلاج').fill('Alternative filling');
    await editor.getByLabel('السعر بالجنيه').fill('2000');
    await editor.getByLabel('رقم السن').fill('13');
    await editor.getByRole('button', { name: /إضافة بديل/ }).click();
    await editor.getByLabel('اسم العلاج').last().fill('Filling');
    await editor.getByLabel('السعر بالجنيه').last().fill('2000');
    await editor.getByLabel('رقم السن').last().fill('11');
    await editor.getByRole('radio', { name: /اختيار العلاج 2/ }).check();
    await editor.getByRole('button', { name: 'إضافة إجراء للفاتورة' }).click();
    await editor.getByLabel('اسم العلاج').last().fill('Crown');
    await editor.getByLabel('السعر بالجنيه').last().fill('3000');
    await editor.getByLabel('رقم السن').last().fill('12');
    await editor.getByRole('button', { name: 'إرسال للاستقبال' }).click();
    await expect.poll(async () => {
      const response = await request.get('/api/v1/treatment-plans');
      return (await response.json()).data.some((p: { patient_id: number; items: Array<{ charge_id: number | null }> }) => p.patient_id === patient.id && p.items.length === 2 && p.items.every((i) => i.charge_id));
    }).toBe(true);
    const plans = await (await request.get('/api/v1/treatment-plans')).json();
    const plan = plans.data.find((p: { patient_id: number }) => p.patient_id === patient.id);
    expect(plan.items).toHaveLength(2);
    expect(plan.notes).toContain('Selected: Filling');
    expect(plan.notes).toContain('Alternative: Alternative filling');
    const item = plan.items.find((i: { tooth_code: string }) => i.tooth_code === '11');
    expect(item.charge_id).toBeTruthy();
    await send(request, `/api/v1/patients/${patient.id}/payments`, { amount: '200', method: 'cash', treatment_plan_id: plan.id, charge_id: item.charge_id, idempotency_key: 'synthetic-collection-001' });
    const updated = (await (await request.get('/api/v1/treatment-plans')).json()).data.find((p: { id: number }) => p.id === plan.id);
    expect(Number(updated.paid)).toBe(200);
    expect(Number(updated.items.find((i: { id: number }) => i.id === item.id).paid)).toBe(200);
    expect(Number(updated.items.find((i: { tooth_code: string }) => i.tooth_code === '12').paid)).toBe(0);
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    const part = (type: string) => parts.find((p) => p.type === type)?.value;
    const day = `${part('year')}-${part('month')}-${part('day')}`;
    const reportResponse = await request.get(`/api/v1/finance/daily-report?from=${day}`);
    expect(reportResponse.ok(), await reportResponse.text()).toBeTruthy();
    const report = await reportResponse.json();
    expect(report.payments.some((p: { patient: string; amount: string }) => p.patient === 'Collection Sample' && Number(p.amount) === 200)).toBeTruthy();
    const queue = page.locator('.doctor-queue-panel');
    await queue.getByRole('button', { name: /مستني الدفع/ }).click();
    await expect(queue.locator('.doctor-queue-row').filter({ hasText: 'Collection Sample' })).toBeVisible({ timeout: 30000 });
    await page.getByRole('button', { name: 'الإقفال اليومي', exact: true }).click();
    const daily = page.locator('.daily-report');
    await expect(daily).toContainText('Collection Sample');
    await daily.getByRole('button', { name: /المستحقات والمتبقي/ }).click();
    await expect(daily).toContainText('Filling');
  } finally { await context.close(); }
});
