# API Contract – `/api/v1`

كل الـendpoints ما عدا health تتطلب جلسة مصادقة فعّالة. يجب تطبيق authorization في Laravel Rust handlers، لا تعتمد على إخفاء أزرار React.

| المجموعة | المسارات الأساسية | صلاحية الكتابة |
|---|---|---|
| Health | `GET /health` | عام داخل LAN فقط |
| Auth | `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` | login/logout للمستخدم نفسه |
| Patients | `GET/POST /patients`, `GET/PATCH /patients/{id}` | doctor_owner + reception للتسجيل/بيانات الاتصال؛ الطبيب للحقول الطبية |
| Appointments | `GET/POST /appointments`, `PATCH /appointments/{id}`, `POST /appointments/{id}/cancel` | doctor_owner + reception |
| Doctor absence | `GET/POST /doctor-absences`, `POST /doctor-absences/{id}/process` | doctor_owner فقط لإنشاء الغياب؛ الاستقبال للاتصال وإعادة الحجز |
| Visits | `GET/POST /patients/{id}/visits`, `POST /visits/{id}/close`, `POST /visits/{id}/addenda` | doctor_owner فقط للكتابة الطبية |
| Dental chart | `GET/POST /patients/{id}/dental-chart` | doctor_owner |
| Treatment plans | `GET/POST /patients/{id}/treatment-plans`, `PATCH /treatment-plans/{id}` | doctor_owner |
| Charges | `GET/POST /patients/{id}/charges` | doctor_owner؛ رسوم الكشف ممكن يضيفها reception عبر appointment checkout |
| Payments | `GET/POST /patients/{id}/payments` | reception + doctor_owner |
| Refunds | `POST /payments/{id}/refunds` | doctor_owner فقط |
| Patient ledger | `GET /patients/{id}/ledger` | doctor_owner؛ reception حسب سياسة العرض المحددة |
| Finance | `GET /finance/summary`, `GET/POST /finance/expenses`, `POST /finance/closings` | doctor_owner للكل؛ reception لإغلاق درجها فقط |
| Documents | `GET/POST /patients/{id}/documents`, `GET /documents/{id}/download` | doctor_owner + reception حسب نوع الملف؛ تنزيل عبر authorization |
| Prescriptions | `GET/POST /patients/{id}/prescriptions`, `POST /prescriptions/{id}/approve` | doctor_owner فقط |
| Recall / contacts | `GET/POST /recall-tasks`, `POST /contact-logs` | reception + doctor_owner |
| Lab | `GET/POST /lab-cases`, `PATCH /lab-cases/{id}` | doctor_owner + reception بحسب الحقول |
| Inventory | `GET/POST /inventory/items`, `POST /inventory/movements` | doctor_owner يدير الإعدادات؛ استقبال/مساعد حسب تفويضه |
| Sterilization | `GET/POST /sterilization-cycles` | doctor_owner / موظف مفوض |
| Audit | `GET /audit-logs` | doctor_owner فقط |

## Events (private channels)

القناة الخاصة المقترحة: `clinic.user.{user_id}` أو `clinic.operations`. ابدأ بقناة `clinic.user.{id}` مع Authorizer يتحقق من عضوية المستخدم وصلاحياته.

أسماء الأحداث:

- `appointment.created`, `appointment.updated`, `appointment.cancelled`
- `patient.updated`, `patient.visit.created`, `patient.visit.closed`
- `treatment-plan.updated`, `payment.recorded`, `payment.refunded`
- `doctor.absence.created`, `absence.case.updated`, `waitlist.updated`
- `contact-log.created`, `daily-closing.created`
- `document.uploaded`, `prescription.approved`
- `inventory.updated`, `lab-case.updated`, `sterilization-cycle.created`

لا تبث بيانات طبية كاملة في event payload. ابعث `resource_id`, `version`, `updated_at`، ثم يطلب العميل المورد المصرح به من API. استخدم idempotency keys في عمليات الدفع والمرتجع والحجز.
