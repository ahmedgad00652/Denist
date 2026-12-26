import { test, expect, type APIRequestContext } from '@playwright/test';

async function send(request: APIRequestContext, path: string, data: object, method: 'post' | 'patch' = 'post') {
  const token = (await request.storageState()).cookies.find((c) => c.name === 'XSRF-TOKEN')?.value;
  const response = await request[method](path, { data, headers: {
    Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest', ...(token ? { 'X-XSRF-TOKEN': decodeURIComponent(token) } : {}),
  } });
  expect(response.ok(), `${path}: ${response.status()} ${await response.text()}`).toBeTruthy();
  return response.json();
}
function day(offset: number) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const part = (name: string) => Number(parts.find((p) => p.type === name)?.value);
  return new Date(Date.UTC(part('year'), part('month') - 1, part('day') + offset)).toISOString().slice(0, 10);
}

test('patient-journey-stalled records history and contact outcomes', async ({ browser, request }) => {
  const runId = process.env.DENTALPRO_E2E_RUN_ID;
  if (!runId) throw new Error('A dedicated synthetic fixture run ID is required.');
  expect(await (await request.get('/__e2e/identity', { maxRedirects: 0 })).json())
    .toEqual({ environment: 'synthetic-e2e', runId, ledger: 'local-records' });
  const setup = await (await request.get('/api/v1/setup/status')).json();
  if (setup.needs_setup) await send(request, '/api/v1/setup', { name: 'Test Owner', email: 'owner@example.test', password: 'SyntheticTest2026', clinic_name: 'Synthetic clinic', doctor_name: 'Test Doctor', consultation_fee: '150' });
  await send(request, '/api/v1/login', { email: 'owner@example.test', password: 'SyntheticTest2026' });
  const patient = (await send(request, '/api/v1/patients', { full_name: 'Journey Sample', phone: '01000005551' })).patient;
  const visit = (await send(request, `/api/v1/patients/${patient.id}/visits`, { diagnosis: 'Journey assessment', treatment_performed: 'Recorded procedure' })).visit;
  await send(request, `/api/v1/visits/${visit.id}/close`, { outcome: 'finish_treatment' });
  const token = (await request.storageState()).cookies.find((c) => c.name === 'XSRF-TOKEN')?.value;
  const file = await request.post(`/api/v1/patients/${patient.id}/documents`, {
    headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest', ...(token ? { 'X-XSRF-TOKEN': decodeURIComponent(token) } : {}) },
    multipart: { document_type: 'X-ray', title: 'Journey X-ray', visit_id: String(visit.id),
      file: { name: 'sample.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a4XcAAAAASUVORK5CYII=', 'base64') } },
  });
  expect(file.ok(), await file.text()).toBeTruthy();
  await send(request, `/api/v1/patients/${patient.id}/treatment-plans`, { items: [{ description: 'Journey procedure', unit_price: '500' }] });
  await send(request, `/api/v1/patients/${patient.id}/prescriptions`, { diagnosis: 'Journey prescription', items: [{ medication: 'Test medication', dose: 'Recorded dose', frequency: 'Recorded frequency', duration: 'Recorded duration' }] });
  const charge = (await send(request, `/api/v1/patients/${patient.id}/charges`, { charge_type: 'other', description: 'Journey charge', amount: '100' })).charge;
  await send(request, `/api/v1/patients/${patient.id}/payments`, { charge_id: charge.id, amount: '100', method: 'cash', idempotency_key: 'journey-test-payment' });
  const missed = (await send(request, '/api/v1/appointments', { patient_id: patient.id, starts_at: `${day(-2)}T10:00:00Z`, ends_at: `${day(-2)}T10:30:00Z`, visit_type: 'Missed review' })).appointment;
  await send(request, `/api/v1/appointments/${missed.id}`, { status: 'no_show' }, 'patch');
  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    await page.goto('/');
    await page.getByLabel('البريد الإلكتروني للعمل').fill('owner@example.test');
    await page.getByLabel('كلمة المرور', { exact: true }).fill('SyntheticTest2026');
    await page.getByRole('button', { name: 'تسجيل الدخول' }).click();
    await page.getByRole('button', { name: 'الحالات المتوقفة', exact: true }).click();
    const card = page.locator('.stalled-list article').filter({ hasText: 'Journey Sample' });
    await expect(card).toContainText('موعد فائت');
    await card.getByRole('button', { name: 'تسجيل لا يوجد رد' }).click();
    await expect(card).toContainText('لا يوجد رد');
    await card.getByRole('button', { name: 'ملف المريض' }).click();
    const journey = page.locator('.patient-journey');
    await expect(journey).toContainText('Journey assessment');
    await expect(journey).toContainText('Journey X-ray');
    await journey.locator('.care-history-item').filter({ hasText: 'Journey X-ray' }).getByRole('button', { name: 'معاينة' }).click();
    await expect(journey.getByRole('dialog').getByRole('img', { name: 'Journey X-ray' })).toBeVisible();
    await journey.getByRole('dialog').getByRole('button', { name: 'إغلاق' }).click();
    await expect(journey).toContainText('Journey procedure');
    await expect(journey).toContainText('Journey prescription');
    await expect(journey).toContainText('Journey charge');
    await send(request, '/api/v1/appointments', { patient_id: patient.id, starts_at: `${day(3)}T10:00:00Z`, ends_at: `${day(3)}T10:30:00Z`, visit_type: 'Future review' });
    await page.getByRole('button', { name: 'الحالات المتوقفة', exact: true }).click();
    await expect(page.locator('.stalled-panel')).toBeVisible();
    await expect(card).toHaveCount(0);
  } finally { await context.close(); }
});
