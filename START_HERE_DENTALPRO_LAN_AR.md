# DentalPro – LAN / Offline-first Starter

## الهدف المعتمد

- عيادة واحدة فقط.
- دكتور واحد وهو المالك والمدير.
- حساب سكرتارية واحد.
- جهاز الدكتور هو السيرفر ومصدر البيانات الوحيد.
- جهاز السكرتارية يتصل من خلال شبكة LAN، بلا إنترنت أثناء التشغيل اليومي.
- Laravel Rust للـBackend، React/TypeScript للواجهة، PostgreSQL للبيانات، Redis للـQueue/Cache، Sockudo للـWebSockets، وCaddy للـHTTPS المحلي.
- Firebase / Google Cloud Storage للنسخ الاحتياطية المشفرة فقط؛ لا تُستخدم كقاعدة بيانات ولا كمزامنة ثنائية الاتجاه.

## محتويات المشروع

- `dentalpro-ui-redesign/`: واجهة React الحالية وعميل API/Realtime كبداية للربط.
- `backend-offline-kit/`: بنية السيرفر المحلي، Docker Compose، مخطط SQL أولي، سكربتات تجهيز Offline والنسخ الاحتياطي، تعليمات Laravel Rust وSockudo.
- `backend-offline-kit/TECH_STACK_VERSIONS_AR.md`: الإصدارات والسياسة المطلوبة لتجميد الاعتماديات.
- `backend-offline-kit/docs/CODEX_BACKEND_IMPLEMENTATION_BRIEF_AR.md`: تكليف التنفيذ التفصيلي لاستكمال Backend ونقل كل وحدات الواجهة إلى API.

## مهم جدًا: هذه ليست نسخة إنتاجية مكتملة

الحزمة الحالية Starter + Offline preparation kit. Laravel Rust skeleton والـAPI الكامل والمصادقة وقواعد CRUD والسياسات لم تُبنَ بعد داخل بيئة إعداد هذه الحزمة، كما أن وحدات React لم تُنقل بالكامل من browser storage إلى قاعدة البيانات. لا تدخل بيانات مرضى حقيقية قبل استكمال قائمة `backend-offline-kit/docs/IMPLEMENTATION_STATUS_AR.md` واجتياز اختبارات القبول.

## مسار التجهيز الصحيح

### أول مرة – جهاز تحضير Windows متصل بالإنترنت

1. جهّز Windows 11 x64 مع PowerShell 7 وGit وDocker Desktop + WSL2.
2. ثبّت Rust 1.99+، وNode.js 22.18+ على خط 22.x أو نسخة أحدث مدعومة، وثبّت Laravel CLI.
3. اتبع تعليمات Laravel Rust الرسمية لإنشاء workspace الرسمي. أنشئ `dentalpro-backend` داخل مجلد `rust/` في الـworkspace؛ لا تنقل التطبيق وحده إذا كان يعتمد على sibling path dependencies.
4. فك ضغط المشروع كاملًا إلى مجلد، ثم نفّذ من PowerShell:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\backend-offline-kit\scripts\Prepare-Online.ps1 -ProjectRoot $PWD -BackendPath "C:\path\to\laravel-rust-workspace\rust\dentalpro-backend"
```

5. راجع `offline-bundle/PREPARATION-REPORT.txt` و`image-lock.txt`. يجب أن يحتوي الـbundle على Cargo workspace + vendor + release binary + npm node_modules + React dist + Docker images + age/rclone.
6. انسخ مجلد `offline-bundle` بالكامل إلى جهاز الدكتور باستخدام USB موثوق.

### جهاز الدكتور – السيرفر

1. يجب أن يكون Docker Desktop + WSL2 وPowerShell 7 مثبتين مسبقًا. ملفات تثبيت Windows/Docker نفسها ليست مضمنة.
2. افتح PowerShell كمسؤول داخل `offline-bundle` وشغّل `Install-Offline.ps1` ثم `Start-Clinic.ps1`.
3. أكمل إنشاء حساب الدكتور المالك والسكرتارية عبر first-run auth بعد تنفيذ Backend Auth.
4. شغّل `Register-Clinic-Scheduler.ps1` و`Install-Server-Autostart.ps1` بعد التحقق من إعدادات الجهاز.
5. احجز IP ثابتًا لجهاز الدكتور من الراوتر.

### جهاز السكرتارية

- نفس شبكة LAN الخاصة، وليست Guest Wi-Fi.
- لا يحتاج Rust أو Node أو Docker أو npm.
- انقل شهادة `DentalPro-Local-Root.crt` إليه، ثم شغّل `Add-Reception-Computer.ps1 -ServerIp <DOCTOR_LAN_IP> -RootCertificatePath <CERT_PATH>` كمسؤول.
- افتح `https://dentalpro.local` وسجل بحساب السكرتارية.

## النسخ الاحتياطي إلى Google/Firebase

- قاعدة التشغيل تبقى PostgreSQL على جهاز الدكتور.
- النسخ المحلية مشفرة بـ`age` وتُحفظ في Outbox.
- عند توفر الإنترنت يرفع `rclone` ملفات `.age` فقط إلى Firebase Storage/GCS.
- عند انقطاع الإنترنت تستمر العيادة؛ يتوقف الرفع فقط وتبقى النسخة في Outbox.
- مفتاح استعادة `age` الخاص يبقى خارج السيرفر، وService Account يبقى على جهاز الدكتور بصلاحية أقل ما يمكن.
- الاستعادة من السحابة عملية إدارية يدوية بعد التحقق، وليست دمجًا آليًا مع قاعدة التشغيل.

## ما يجب اختباره قبل التشغيل الحقيقي

- Laravel Rust Auth وDoctor Owner / Reception accounts.
- CRUD لكل الوحدات الطبية والمالية والتشغيلية.
- نقل كل بيانات المصدر من localStorage إلى API.
- Private Channel auth مع Sockudo Protocol V2 باستخدام capability-token flow موثق؛ لا تعتبر مجرد اتصال WebSocket كافيًا.
- جهازان حقيقيان على LAN مع فصل WAN: تغيير موعد ودفعة وزيارة تظهر فورًا بلا Refresh.
- منع تعارض المواعيد على قاعدة البيانات، وidempotency للدفعات، وربط المرتجع بالإيصال الأصلي.
- اختبار Backup + Restore كامل لقاعدة البيانات والملفات على بيئة تجريبية.
- Windows autostart، Firewall، UPS، TLS certificate، وحماية مجلدات الملفات الطبية.


## تحديث Dashboard
تم تحديث لوحة الدكتور المالك لتشمل إحصائيات المواعيد لآخر 12 شهرًا، تقويمًا شهريًا تفاعليًا، المواعيد القادمة، الجدول الأسبوعي بالسحب والإفلات، Popular Treatments، Monthly Collections، وقائمة Needs Attention التي تربط تنبيهات المتابعات والغياب والمعمل والمخزون والتعقيم. التفاصيل في `dentalpro-ui-redesign/DASHBOARD_COMPONENTS_AR.md`.
