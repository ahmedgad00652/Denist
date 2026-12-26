# تجهيز DentalPro مرة واحدة ثم التشغيل بالكامل Offline

## 1) جهاز التحضير المتصل بالإنترنت

استخدم Windows 11 x64 أو بيئة بناء Windows مطابقة لجهاز الدكتور. ثبّت مسبقًا:

- Rust 1.99 أو أحدث.
- Node.js 22.18 أو أحدث على خط 22.x (أو خط إصدار يدعمه توثيق Laravel Rust الحالي).
- Git وLaravel CLI وPowerShell 7.
- Docker Desktop + WSL2، وشغّل Docker Engine قبل سحب الصور.

**Laravel Rust ما زال Beta.** اتبع خطوات workspace الرسمية الحالية؛ وثائق الإصدار تشير إلى اعتماد بعض المشاريع على sibling path dependencies. لا تنقل مجلد التطبيق منفردًا قبل البناء. السكربت يحفظ workspace root كاملًا مع `vendor` وملف `Cargo.lock` حتى تبقى المسارات النسبية سليمة.

أنشئ Laravel Rust app بالطريقة الرسمية داخل الـworkspace المطلوب:

1. افتح دليل Laravel Rust الحالي واتبع رابط إعداد الـworkspace الرسمي؛ لا تنسخ skeleton منفردًا لأن بعض الاعتماديات تستخدم sibling path dependencies.
2. من مجلد `rust/` داخل الـworkspace شغّل Laravel CLI لإنشاء تطبيق باسم `dentalpro-backend` مع اختيار Rust (`laravel new dentalpro-backend --rust` إذا كان خيار `--rust` متاحًا في نسخة CLI لديك).
3. اترك الـ`.env` الذي أنشأه CLI كما هو في البداية؛ فهو يحتوي على `APP_KEY`، وسيقوم سكربت التحضير بضبط إعدادات الشبكة المحلية وقاعدة البيانات.
4. مرّر مسار مجلد التطبيق الناتج في `-BackendPath` عند تشغيل سكربت التحضير.

بعد إنشاء Laravel Rust app داخل الـworkspace الرسمي، جهّز الواجهة والمجلدات في `ProjectRoot` بالشكل التالي:

```text
ProjectRoot/
  dentalpro-ui-redesign/
  backend-offline-kit/
  <Laravel Rust workspace>/
    rust/...
```

نفّذ من PowerShell:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\backend-offline-kit\scripts\Prepare-Online.ps1 -BackendPath "C:\path\to\workspace\rust\backend"
```

السكربت:

1. يتحقق من Rust/Node ووجود مشروع Laravel Rust فعلي.
2. يضيف تكامل `sockudo-laravel-rust` ويسجل Provider ويضع health route كبداية.
3. يجلب جميع crates، وينشئ Cargo vendor محليًا، ويبني release binary.
4. ينفذ `npm ci` أو `npm install`، ويفحص TypeScript ويبني واجهة React.
5. يسحب صور PostgreSQL وRedis وSockudo 5.3.0 وCaddy ويحفظها في `docker-images.tar` مع image lock.
6. يجهز age وrclone محليًا.
7. ينسخ Rust workspace كاملًا، وCargo vendor، و`node_modules`، وملفات `dist`، وصور Docker والأدوات في `offline-bundle`.

لا ترفع Service Account أو ملف `.env` أو مفتاح age الخاص إلى جهاز التحضير داخل الحزمة. يتم إدخالها بأمان على جهاز السيرفر فقط.

## 2) جهاز الدكتور – السيرفر المحلي

يجب تثبيت Docker Desktop وWSL2 مسبقًا؛ مثبت Docker Desktop نفسه غير مضمن في الـoffline bundle.

1. انسخ مجلد `offline-bundle` كاملًا بواسطة USB موثوق.
2. افتح PowerShell كمسؤول وشغّل `Install-Offline.ps1`.
3. شغّل `Start-Clinic.ps1`.
4. سيبدأ PostgreSQL وRedis وSockudo 5.3.0 وCaddy محليًا، ثم يطبق migrations وملف schema الأولي ويبدأ Laravel Rust server وQueue Worker.
5. افتح `https://dentalpro.local` على جهاز الدكتور.
6. صدّر/انسخ الشهادة `certificates\DentalPro-Local-Root.crt` إذا لم يتم تصديرها تلقائيًا، وثبّتها في Trusted Root على جهاز الدكتور.

## 3) جهاز السكرتارية

1. تأكد أن جهاز السكرتارية على نفس LAN/Router، وليس Guest Wi-Fi أو شبكة معزولة عن جهاز الدكتور.
2. اجعل لجهاز الدكتور IP محليًا ثابتًا أو DHCP Reservation من الراوتر.
3. انقل شهادة Caddy المحلية إلى جهاز السكرتارية عبر USB موثوق.
4. نفّذ كمسؤول:

```powershell
.\Add-Reception-Computer.ps1 -ServerIp 192.168.1.20 -RootCertificatePath .\DentalPro-Local-Root.crt
```

5. افتح `https://dentalpro.local`.

## 4) إعداد Google/Firebase Backup

- أنشئ Firebase Storage bucket في مشروع Google/Firebase.
- أنشئ Service Account بأقل صلاحية لازمة للكتابة على bucket النسخ الاحتياطي فقط.
- أنشئ مفتاح age؛ احتفظ بالمفتاح الخاص خارج جهاز الدكتور وفي مكانين آمنين منفصلين.
- ضع `firebase-service-account.json` و`backup-settings.json` في `C:\DentalPro\backup\secrets` فقط.
- شغّل `Register-Backup-Schedule.ps1`: نسخة محلية مشفرة كل 4 ساعات، ومزامنة outbox إلى GCS/Firebase كل 15 دقيقة عند توفر الإنترنت.
- شغّل `Register-Clinic-Scheduler.ps1` لتشغيل Laravel scheduler كل دقيقة.

عند انقطاع الإنترنت تستمر العيادة في LAN ويظل ملف النسخ المشفر في `backup\outbox`. عند عودة الإنترنت يحاول rclone رفع الملفات المشفرة. لا يوجد تنزيل تغييرات من Firebase إلى قاعدة التشغيل؛ الاستعادة إجراء يدوي ومدروس.

## 5) ما لا تتضمنه هذه المرحلة

- لا تتضمن Docker Desktop installer أو Windows installer.
- لا تتضمن Laravel Rust release binary جاهزًا في هذه النسخة؛ يُنتج على جهاز التحضير المتصل بعد توفر الأدوات والـworkspace الرسمي.
- لا تزال بعض واجهات React تستخدم browser storage؛ لم تُنقل جميع وحدات المرضى والمواعيد والدفعات إلى CRUD API بعد.
- تسجيل الدخول الحقيقي وإنشاء حسابي الدكتور/السكرتارية لم يكتمل بعد؛ تم تعطيل حسابات Demo في LAN mode لتجنب استخدامها على شبكة العيادة.
- ملف `clinic-schema.sql` أولي ويجب تجربته على قاعدة disposable ومراجعته مع migrations الفعلية قبل أي بيانات حقيقية.

لا تستخدم بيانات مرضى حقيقية قبل تنفيذ API/Authentication/RBAC، وترحيل البيانات، واختبار WebSocket على جهازين، واختبار backup + restore كامل.
