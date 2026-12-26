import { test, expect, type APIRequestContext } from '@playwright/test';

async function post(request: APIRequestContext, path: string, data: object) {
  const state = await request.storageState();
  const token = state.cookies.find((c) => c.name === 'XSRF-TOKEN')?.value;
  const response = await request.post(path, { data, headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest', ...(token ? { 'X-XSRF-TOKEN': decodeURIComponent(token) } : {}) } });
  expect(response.ok(), `${path}: ${response.status()} ${await response.text()}`).toBeTruthy();
  return response.json();
}
function dayOffset(offset: number) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const part = (name: string) => Number(parts.find((p) => p.type === name)?.value);
  return new Date(Date.UTC(part('year'), part('month') - 1, part('day') + offset)).toISOString().slice(0, 10);
}

test('live-board tracks care and collects from the task center', async ({ browser, request }) => {
  const runId = process.env.DENTALPRO_E2E_RUN_ID;
  if (!runId) throw new Error('A dedicated synthetic fixture run ID is required.');
  const identity = await request.get('/__e2e/identity', { maxRedirects: 0 });
  expect(await identity.json()).toEqual({ environment: 'synthetic-e2e', runId, ledger: 'local-records' });
  const status = await (await request.get('/api/v1/setup/status')).json();
  if (status.needs_setup) await post(request, '/api/v1/setup', { name: 'Test Owner', email: 'owner@example.test', password: 'SyntheticTest2026', clinic_name: 'Synthetic clinic', doctor_name: 'Test Doctor', consultation_fee: '150' });
  await post(request, '/api/v1/login', { email: 'owner@example.test', password: 'SyntheticTest2026' });
  const users = await (await request.get('/api/v1/users')).json();
  if (!users.data.some((u: { email: string }) => u.email === 'reception@example.test')) await post(request, '/api/v1/users', { name: 'Test Reception', email: 'reception@example.test', password: 'SyntheticTest2026', role: 'reception' });
  const patient = (await post(request, '/api/v1/patients', { full_name: 'Live Board Sample', phone: '01000006662' })).patient;
  await post(request, '/api/v1/appointments/walk-in', { patient_id: patient.id });
  const doctorContext = await browser.newContext();
  const receptionContext = await browser.newContext();
  const doctor = await doctorContext.newPage();
  const reception = await receptionContext.newPage();
  const login = async (page: typeof doctor, email: string) => {
    await page.goto('/');
    await page.getByLabel('البريد الإلكتروني للعمل').fill(email);
    await page.getByLabel('كلمة المرور', { exact: true }).fill('SyntheticTest2026');
    await page.getByRole('button', { name: 'تسجيل الدخول' }).click();
  };
  try {
    await login(reception, 'reception@example.test');
    const board = reception.locator('.clinic-live-board');
    await expect(board.locator('.stage-waiting')).toContainText('Live Board Sample');
    await login(doctor, 'owner@example.test');
    await doctor.getByRole('button', { name: 'مساحة الطبيب', exact: true }).click();
    await doctor.getByRole('button', { name: /Live Board Sample/ }).click();
    const showCare = board.locator('.stage-care').getByRole('button', { name: /عرض الكل/ });
    if (await showCare.count()) await showCare.click();
    await expect(board.locator('.stage-care')).toContainText('Live Board Sample', { timeout: 30000 });
    const editor = doctor.getByRole('region', { name: 'خيارات العلاج' });
    await editor.getByLabel('اسم العلاج').fill('Filling');
    await editor.getByLabel('السعر بالجنيه').fill('1000');
    await editor.getByRole('button', { name: 'إرسال للاستقبال' }).click();
    const planCard = reception.locator('.plan-inbox-card').filter({ hasText: 'Live Board Sample' });
    await expect(planCard.locator('.plan-inbox-selected')).toContainText('Filling', { timeout: 30000 });
    await planCard.getByRole('button', { name: 'تحصيل دفعة' }).click();
    await expect(planCard.locator('.plan-inbox-form')).toBeVisible();
    await planCard.getByRole('button', { name: 'إلغاء' }).click();
    await reception.locator('.clinic-task-filters').getByRole('button', { name: /التحصيل/ }).click();
    const showTasks = reception.locator('.clinic-task-center').getByRole('button', { name: /عرض الكل/ });
    if (await showTasks.count()) await showTasks.click();
    const task = reception.locator('.clinic-task').filter({ hasText: 'Live Board Sample' }).filter({ hasText: 'رسوم الكشف' });
    await task.getByRole('button', { name: 'تحصيل' }).click();
    await task.getByLabel('المبلغ').fill('150');
    await task.getByLabel('طريقة الدفع').selectOption('Instapay');
    await task.getByRole('button', { name: 'تسجيل دفعة' }).click();
    await expect(task).toHaveCount(0);
    await reception.setViewportSize({ width: 390, height: 844 });
    await expect(board).toBeVisible();
    expect(await reception.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  } finally { await doctorContext.close(); await receptionContext.close(); }
});

test('follow-up-live doctor to reception preview and confirmation', async ({ browser, request }) => {
  const runId = process.env.DENTALPRO_E2E_RUN_ID;
  if (!runId) throw new Error('A dedicated synthetic fixture run ID is required.');
  const identity = await request.get('/__e2e/identity', { maxRedirects: 0 });
  expect(await identity.json()).toEqual({ environment: 'synthetic-e2e', runId, ledger: 'local-records' });
  const status = await (await request.get('/api/v1/setup/status')).json();
  if (status.needs_setup) await post(request, '/api/v1/setup', { name: 'Test Owner', email: 'owner@example.test', password: 'SyntheticTest2026', clinic_name: 'Synthetic clinic', doctor_name: 'Test Doctor', consultation_fee: '150' });
  await post(request, '/api/v1/login', { email: 'owner@example.test', password: 'SyntheticTest2026' });
  const users = await (await request.get('/api/v1/users')).json();
  if (!users.data.some((u: { email: string }) => u.email === 'reception@example.test')) await post(request, '/api/v1/users', { name: 'Test Reception', email: 'reception@example.test', password: 'SyntheticTest2026', role: 'reception' });
  const doctorContext = await browser.newContext();
  const receptionContext = await browser.newContext();
  const doctor = await doctorContext.newPage();
  const reception = await receptionContext.newPage();
  const login = async (page: typeof doctor, email: string) => {
    await page.goto('/');
    await page.getByLabel('البريد الإلكتروني للعمل').fill(email);
    await page.getByLabel('كلمة المرور', { exact: true }).fill('SyntheticTest2026');
    await page.getByRole('button', { name: 'تسجيل الدخول' }).click();
  };
  try {
    await login(doctor, 'owner@example.test');
    await doctor.getByRole('button', { name: 'مساحة الطبيب', exact: true }).click();
    await login(reception, 'reception@example.test');
    await expect(reception.locator('.reception-followups')).toBeVisible();
    await reception.getByRole('button', { name: 'تسجيل المريض', exact: true }).first().click();
    const dialog = reception.getByRole('dialog');
    await dialog.getByLabel('الاسم الكامل').fill('Live Followup Patient');
    await dialog.getByLabel('رقم الهاتف').fill('01000006661');
    await dialog.getByRole('button', { name: 'تسجيل المريض', exact: true }).click();
    await doctor.getByRole('button', { name: /Live Followup Patient/ }).click({ timeout: 30000 });
    await doctor.getByLabel('التشخيص / التقييم').fill('Synthetic assessment');
    await doctor.getByLabel('العلاج المنفذ في هذه الجلسة').fill('Synthetic visit notes');
    await doctor.getByLabel('الخطوة التالية / خطة الزيارة القادمة').fill('Review next session');
    await doctor.getByLabel('أقرب تاريخ مناسب للجلسة القادمة').fill(dayOffset(7));
    await doctor.getByRole('button', { name: 'استمرار · حجز الجلسة التالية' }).click();
    const card = reception.locator('.reception-followup-list article').filter({ hasText: 'Live Followup Patient' });
    await expect(card).toContainText('Review next session', { timeout: 30000 });
    await card.getByRole('button', { name: 'اختيار موعد' }).click();
    await expect(reception.locator('.care-day')).toHaveCount(7);
    await reception.locator('.care-slot').first().click();
    await expect(reception.locator('.care-confirm')).toContainText('Live Followup Patient');
    await reception.getByRole('button', { name: 'تأكيد الموعد' }).click();
    await expect(reception.locator('.care-page')).toHaveCount(0);
    await reception.getByRole('button', { name: 'لوحة التحكم', exact: true }).click();
    await expect(reception.locator('.reception-followup-list article').filter({ hasText: 'Live Followup Patient' })).toHaveCount(0);
    await expect(doctor.locator('.patient-timeline-panel')).toContainText('Review next session');
    await expect(doctor.locator('.patient-timeline-panel')).toContainText('الجلسة التالية محجوزة', { timeout: 30000 });
  } finally { await doctorContext.close(); await receptionContext.close(); }
});

test('care timeline and absence rebooking', async ({ browser, request }) => {
  const identity = await request.get('/__e2e/identity');
  expect((await identity.json()).environment).toBe('synthetic-e2e');
  await request.get('/api/v1/setup/status');
  const status = await (await request.get('/api/v1/setup/status')).json();
  if (status.needs_setup) {
    await post(request, '/api/v1/setup', { name: 'Test Owner', email: 'owner@example.test', password: 'SyntheticTest2026', clinic_name: 'Synthetic clinic', doctor_name: 'Test Doctor', consultation_fee: '150' });
  }
  await post(request, '/api/v1/login', { email: 'owner@example.test', password: 'SyntheticTest2026' });
  const users = await (await request.get('/api/v1/users')).json();
  if (!users.data?.some((u: { email: string }) => u.email === 'reception@example.test')) {
    await post(request, '/api/v1/users', { name: 'Test Reception', email: 'reception@example.test', password: 'SyntheticTest2026', role: 'reception' });
  }
  const patient = (await post(request, '/api/v1/patients', { full_name: 'Timeline Sample', phone: '01000009991' })).patient;
  const affected = (await post(request, '/api/v1/patients', { full_name: 'Absence Sample', phone: '01000009992' })).patient;
  const visit = (await post(request, `/api/v1/patients/${patient.id}/visits`, { chief_complaint: 'Tooth pain', diagnosis: 'Clinical sample', treatment_performed: 'Filling' })).visit;
  await post(request, `/api/v1/visits/${visit.id}/close`, { outcome: 'continue_treatment', recommendation: 'Review filling', recommended_follow_up_from: dayOffset(7) });
  await post(request, '/api/v1/appointments', { patient_id: affected.id, starts_at: `${dayOffset(3)}T12:00:00Z`, ends_at: `${dayOffset(3)}T12:30:00Z`, visit_type: 'Consultation' });
  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    await page.goto('/');
    await page.getByLabel('البريد الإلكتروني للعمل').fill('reception@example.test');
    await page.getByLabel('كلمة المرور', { exact: true }).fill('SyntheticTest2026');
    await page.getByRole('button', { name: 'تسجيل الدخول' }).click();
    await page.getByRole('button', { name: 'المرضى', exact: true }).click();
    await page.locator('.directory-panel .table-row').filter({ hasText: 'Timeline Sample' }).click();
    await expect(page.locator('.care-timeline')).toContainText('Clinical sample');
    await page.getByRole('button', { name: 'حجز الجلسة القادمة' }).click();
    await expect(page.getByRole('heading', { name: 'حجز الجلسة القادمة' })).toBeVisible();
    await expect(page.locator('.care-day')).toHaveCount(7);
    await page.getByRole('button', { name: 'الأسبوع التالي' }).click();
    await page.getByRole('button', { name: 'الأسبوع السابق' }).click();
    await page.locator('.care-slot').first().click();
    await page.getByRole('button', { name: 'تأكيد الموعد' }).click();
    await expect(page.locator('.care-page')).toHaveCount(0);
    await page.getByRole('button', { name: 'غياب الطبيب', exact: true }).click();
    const absence = await post(request, '/api/v1/absences', { starts_at: `${dayOffset(3)}T11:00:00Z`, ends_at: `${dayOffset(3)}T13:00:00Z`, reason: 'Synthetic leave' });
    const card = page.locator('.absence-case-card').filter({ hasText: 'Absence Sample' });
    await expect(card).toBeVisible({ timeout: 30000 });
    await card.getByRole('button', { name: 'اختر موعدًا بديلًا' }).click();
    await expect(page.getByRole('heading', { name: 'إعادة جدولة الموعد' })).toBeVisible();
    await page.locator('.care-slot').first().click();
    await page.getByRole('button', { name: 'تأكيد الموعد' }).click();
    await expect(card).toContainText('Absence Sample');
    await expect(card.locator('.absence-contact-tools')).toBeVisible();
    const cases = await (await request.get(`/api/v1/absences/${absence.absence_id}/cases`)).json();
    const retry = await post(request, `/api/v1/absence-cases/${absence.affected[0].case_id}/book`, {
      starts_at: `${dayOffset(5)}T10:00:00Z`, ends_at: `${dayOffset(5)}T10:30:00Z`,
    });
    expect(retry.appointment.id).toBe(cases.data[0].new_appointment_id);
  } finally { await context.close(); }
});

test('treatment-notes are saved per patient and visit', async ({ browser, request }) => {
  const identity = await request.get('/__e2e/identity');
  expect((await identity.json()).environment).toBe('synthetic-e2e');
  const status = await (await request.get('/api/v1/setup/status')).json();
  if (status.needs_setup) {
    await post(request, '/api/v1/setup', { name: 'Test Owner', email: 'owner@example.test', password: 'SyntheticTest2026', clinic_name: 'Synthetic clinic', doctor_name: 'Test Doctor', consultation_fee: '150' });
  }
  await post(request, '/api/v1/login', { email: 'owner@example.test', password: 'SyntheticTest2026' });
  const first = (await post(request, '/api/v1/patients', { full_name: 'Notes Patient One', phone: '01000008881' })).patient;
  const second = (await post(request, '/api/v1/patients', { full_name: 'Notes Patient Two', phone: '01000008882' })).patient;
  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    await page.goto('/');
    await page.getByLabel('البريد الإلكتروني للعمل').fill('owner@example.test');
    await page.getByLabel('كلمة المرور', { exact: true }).fill('SyntheticTest2026');
    await page.getByRole('button', { name: 'تسجيل الدخول' }).click();
    await page.getByRole('navigation', { name: 'القائمة الرئيسية' }).getByRole('button', { name: /^خطط العلاج/ }).click();
    const notes = page.locator('.treatment-notes');
    await notes.getByLabel('المريض', { exact: true }).selectOption(first.patient_code);
    await notes.getByLabel('حالة المريض / التشخيص').fill('Condition one');
    await notes.getByLabel('ما تم عمله في الزيارة').fill('Filling one');
    await notes.getByLabel('الخطوة القادمة / العلاج المخطط').fill('Review one');
    await notes.getByRole('button', { name: 'حفظ الزيارة في ملف المريض' }).click();
    await expect(notes.getByRole('status')).toContainText('تم حفظ الزيارة');
    await notes.getByRole('button', { name: 'زيارة جديدة' }).click();
    await notes.getByLabel('حالة المريض / التشخيص').fill('Condition two');
    await notes.getByLabel('ما تم عمله في الزيارة').fill('Filling two');
    await notes.getByLabel('الخطوة القادمة / العلاج المخطط').fill('Review two');
    await notes.getByRole('button', { name: 'حفظ الزيارة في ملف المريض' }).click();
    await expect(notes.getByRole('status')).toContainText('تم حفظ الزيارة');
    await notes.getByLabel('المريض', { exact: true }).selectOption(second.patient_code);
    await expect(notes.getByLabel('حالة المريض / التشخيص')).toHaveValue('');
    await notes.getByLabel('المريض', { exact: true }).selectOption(first.patient_code);
    await expect(notes.getByLabel('سجل الزيارة')).toContainText('VS-');
    await notes.getByRole('button', { name: 'فتح سجل المريض' }).click();
    const timeline = page.locator('.care-timeline');
    await expect(timeline).toContainText('Condition one');
    await expect(timeline).toContainText('Condition two');
    await expect(timeline).toContainText('Review two');
  } finally { await context.close(); }
});

test('reception-workspace shows operations and adapts to Arabic screens', async ({ browser, request }, testInfo) => {
  const identity = await request.get('/__e2e/identity');
  expect((await identity.json()).environment).toBe('synthetic-e2e');
  const status = await (await request.get('/api/v1/setup/status')).json();
  if (status.needs_setup) {
    await post(request, '/api/v1/setup', { name: 'Test Owner', email: 'owner@example.test', password: 'SyntheticTest2026', clinic_name: 'Synthetic clinic', doctor_name: 'Test Doctor', consultation_fee: '150' });
  }
  await post(request, '/api/v1/login', { email: 'owner@example.test', password: 'SyntheticTest2026' });
  const users = await (await request.get('/api/v1/users')).json();
  if (!users.data.some((u: { email: string }) => u.email === 'reception@example.test')) {
    await post(request, '/api/v1/users', { name: 'Test Reception', email: 'reception@example.test', password: 'SyntheticTest2026', role: 'reception' });
  }
  const patient = (await post(request, '/api/v1/patients', { full_name: 'Reception Sample', phone: '01000007771' })).patient;
  await post(request, '/api/v1/appointments/walk-in', { patient_id: patient.id });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  try {
    await page.goto('/');
    await page.getByLabel('البريد الإلكتروني للعمل').fill('reception@example.test');
    await page.getByLabel('كلمة المرور', { exact: true }).fill('SyntheticTest2026');
    await page.getByRole('button', { name: 'تسجيل الدخول' }).click();
    await expect(page.locator('.reception-summary-grid')).toBeVisible();
    const timeline = page.locator('.reception-day-timeline');
    await expect(timeline).toContainText('Reception Sample');
    await timeline.getByRole('button', { name: 'إضافة مريض جديد' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('dialog').getByRole('button', { name: 'إلغاء' }).click();
    await timeline.getByRole('button', { name: 'تسجيل وصول مريض مسجل' }).click();
    await timeline.getByLabel('ابحث بالاسم أو الهاتف أو رقم الملف').fill('Reception Sample');
    await expect(timeline.locator('.reception-checkin-results')).toContainText('Reception Sample');
    await timeline.getByRole('button', { name: 'تسجيل وصول مريض مسجل' }).click();
    await timeline.getByRole('button', { name: /وصلوا \/ تحت الرعاية/ }).click();
    await expect(timeline.locator('.reception-timeline-row').filter({ hasText: 'Reception Sample' })).toHaveCount(1);
    await timeline.getByRole('button', { name: 'فتح جدول المواعيد' }).click();
    await expect(timeline).toHaveCount(0);
    await page.getByRole('navigation', { name: 'القائمة الرئيسية' }).getByRole('button', { name: 'لوحة التحكم', exact: true }).click();
    await expect(timeline).toBeVisible();
    await expect(page.locator('.flow-queue')).toContainText('Reception Sample');
    await expect(page.locator('.daily-drawer')).toBeVisible();
    await expect(page.locator('.reception-operation')).toHaveCount(6);
    expect(await page.locator('html').getAttribute('dir')).toBe('rtl');
    await page.screenshot({ path: testInfo.outputPath('reception-desktop.png'), fullPage: true });
    await page.locator('.reception-operation').filter({ hasText: 'حالات المعمل' }).click();
    await expect(page.locator('.reception-workspace')).toHaveCount(0);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'فتح القائمة' }).click();
    await page.getByRole('navigation', { name: 'القائمة الرئيسية' }).getByRole('button', { name: 'لوحة التحكم', exact: true }).click();
    await expect(page.locator('.reception-summary-grid')).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath('reception-mobile.png'), fullPage: true });
    const overflow = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth,
      elements: Array.from(document.querySelectorAll<HTMLElement>('body *')).filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && (r.left < -1 || r.right > window.innerWidth + 1) && getComputedStyle(el).visibility !== 'hidden';
      }).slice(0, 15).map((el) => [el.tagName, el.className, Math.round(el.getBoundingClientRect().left), Math.round(el.getBoundingClientRect().right)]),
    }));
    expect(overflow.width, JSON.stringify(overflow)).toBeLessThanOrEqual(390);
  } finally { await context.close(); }
});

