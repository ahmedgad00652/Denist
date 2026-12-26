# مهمة Codex التالية – إكمال Backend DentalPro على Laravel Rust

أنت تعمل على DentalPro لعيادة واحدة فقط، بها دكتور واحد هو المالك والمدير + حساب سكرتارية واحد. لا تنشئ multi-tenant أو فروعًا أو اختيار دكتور.

## التقنية غير القابلة للتغيير

- Backend: Laravel Rust الرسمي (Beta) وفق الإصدار المثبت في Cargo.lock.
- Database: PostgreSQL local على جهاز الدكتور.
- Cache/Queue: Redis local.
- Realtime: Sockudo self-hosted + `sockudo-laravel-rust` + Laravel Echo + `@sockudo/client/echo` Protocol V2.
- Frontend: React + TypeScript الموجود في `dentalpro-ui-redesign`.
- LAN only أثناء التشغيل؛ لا CDN أو external fonts أو تحميل package وقت التشغيل.
- Firebase/Google Cloud Storage للنسخ الاحتياطي المشفر فقط؛ ليس primary DB ولا bidirectional sync.

## التنفيذ بالترتيب الإلزامي

### Phase A – Framework and Auth

1. افحص Laravel Rust skeleton الفعلي وإصداره وworkspace paths. لا تفترض API من Laravel PHP.
2. نفّذ first-run bootstrap آمنًا لإنشاء doctor_owner وreception accounts. لا تضع كلمات مرور ثابتة ولا demo credentials في build الإنتاجي.
3. Login/logout/current-user/session/CSRF/password hashing and rotation حسب وثائق Laravel Rust الحالية.
4. Policies: doctor_owner full access; reception operational access only. السكرتارية تسجل التحصيل وتعمل drawer close، لكن لا تصدر refunds أو تغير إعدادات العيادة أو تعتمد المصروفات أو ترى profit reports.
5. Rate limits, session expiry, audit login attempts, password reset offline admin flow.

### Phase B – Database and API

أنشئ migrations/models/relations واختبارات لكل مورد، ولا تعتمد على تشغيل `clinic-schema.sql` وحده كبديل عن migrations. الموارد:

- clinic_settings singleton, users (exactly one active doctor_owner, one active reception account).
- patients, medical history, allergies, attachments.
- appointments, doctor_absences, waitlist, reschedule_requests, contact_logs.
- clinical_visits immutable when closed + append-only addenda, dental chart snapshots.
- treatment_plans/items, patient_charges, payments, allocations, refunds, patient_ledger_entries.
- daily_closings, expenses, finance_transactions.
- prescriptions/items, recalls, lab_cases, inventory/items/lots/movements, sterilization_cycles.
- audit_logs, backup_runs.

API base `/api/v1`. Use request validation, transactions, unique/idempotency keys, row locks, pagination and consistent error shape. Do not trust totals computed by React; recalculate all financial amounts on server.

### Phase C – Finance invariants

- EGP, Africa/Cairo, decimal NUMERIC (never float for currency).
- consultation fee separate from treatment plan.
- payment allocations cannot exceed receipt nor outstanding invoice.
- refund must reference original payment and cannot exceed its refundable balance.
- all corrections are compensating entries; financial ledger and closed daily closing are append-only.
- receipt IDs unique; duplicate submissions rejected with idempotency key.
- cash drawer expected balance vs counted balance, signed variance, actor/time and doctor owner review.

### Phase D – Realtime

- private channels only, e.g. `clinic.user.{id}` or per-user authorized channel. For Sockudo Protocol V2, implement and verify the documented capability-token authorization route; do not assume legacy `/broadcasting/auth` alone is enough.
- publish after successful DB commit only.
- event names: `appointment.updated`, `patient.checked-in`, `visit.closed`, `treatment-plan.sent`, `payment.recorded`, `absence.created`, `recall.updated`, `inventory.changed`.
- payload should contain resource id + version, not confidential clinical content unless recipient is authorized.
- on reconnect, clients fetch authoritative resource state/version; do not rely on WebSocket as durable database. Test unauthorized subscription rejection for both accounts.
- test on doctor PC and receptionist PC with WAN disconnected.

### Phase E – Frontend migration

Migrate one resource at a time out of `localStorage` to the authenticated API. Remove demo login in LAN mode (already hidden). Replace BroadcastChannel as the source of truth with API + Echo events. Keep localStorage only for harmless UI preferences, never medical/financial records. On offline LAN server outage, show read-only/unavailable state; do not silently queue medical or financial writes in browser storage.

### Phase F – Files and backups

- all X-rays/documents stored on local server private storage with patient/visit relations and authorized download endpoints.
- local encrypted PostgreSQL + private files backup.
- outbox sync one-way to Firebase Storage/GCS when internet is available.
- SHA-256 verification; age encryption; private recovery identity kept outside server.
- test full database + files restore before marking backup healthy.

## Definition of Done

- `cargo fmt --check`, `cargo check --workspace`, tests and `cargo build --release` pass in the pinned workspace.
- `npm ci`, typecheck and build pass from local lockfile/cache.
- all server CRUD/auth/Policies pass automated tests.
- doctor + receptionist two-PC realtime test passes with no refresh while internet is disconnected.
- no demo credentials, CDN, remote font, remote scripts, or startup-time external dependency.
- full backup and restore test succeeds.
- produce a Windows offline bundle containing workspace sources, Cargo vendor, release exe, node_modules/dist, Docker images, scripts and documentation.
