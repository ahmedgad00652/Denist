# ابدأ من هنا – DentalPro LAN / Offline

## الهدف

- عيادة واحدة، دكتور مالك واحد، حساب سكرتارية.
- جهاز الدكتور هو السيرفر ومصدر الحقيقة الوحيد.
- جهاز السكرتارية يتصل عبر شبكة LAN من دون إنترنت.
- PostgreSQL محلي؛ لا تعتمد الواجهة على Firebase لتعمل.
- عند عودة الإنترنت ترفع نسخًا احتياطية مشفرة إلى Firebase Storage / Google Cloud Storage.

## أين وصل التنفيذ؟

هذه الحزمة هي **Starter + Offline preparation kit** وليست Backend إنتاجيًا مكتملًا. فيها إعداد Docker/Caddy/PostgreSQL/Redis/Sockudo، SQL أولي، عميل API وRealtime في الواجهة، وسكربتات تجهيز Offline والنسخ. ما زال يلزم تنفيذ Auth وCRUD وPolicies وربط كل الوحدات بـAPI؛ راجع `docs/IMPLEMENTATION_STATUS_AR.md` و`TECH_STACK_VERSIONS_AR.md`.

## مرة واحدة على جهاز تحضير متصل بالإنترنت

1. Windows 11 x64 مع PowerShell 7 وGit وDocker Desktop وWSL2.
2. ثبّت Rust 1.99+ وNode.js 22.18+ أو إصدارًا أحدث يدعمه توثيق Laravel Rust.
3. ثبّت Laravel CLI.
4. اتبع تعليمات workspace الرسمية من [Laravel Rust Installation](https://laravel.com/rust/docs/main/installation)، وأنشئ تطبيق `dentalpro-backend` داخل مجلد `rust/` في الـworkspace، مع الاحتفاظ بكل المجلدات الشقيقة.
5. جهّز مجلد ProjectRoot بحيث يحتوي `dentalpro-ui-redesign/` و`backend-offline-kit/`، ثم نفّذ:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\backend-offline-kit\scripts\Prepare-Online.ps1 -BackendPath "C:\path\to\workspace\rust\dentalpro-backend"
```

السكربت ينزّل npm packages وCargo crates، ينشئ `vendor/`، يبني Laravel Rust release وReact dist، ويسحب صور Docker المثبتة بالإصدارات، ثم يجمع كل شيء في `backend-offline-kit/offline-bundle/`.

## على جهاز الدكتور (السيرفر المحلي)

1. ثبّت Docker Desktop + WSL2 قبل فصل الإنترنت.
2. انسخ مجلد `offline-bundle` كاملًا إلى جهاز الدكتور.
3. افتح PowerShell كمسؤول وشغّل `Install-Offline.ps1` ثم `Start-Clinic.ps1`.
4. ثبّت شهادة Caddy المحلية على جهاز الدكتور وعلى جهاز السكرتارية.
5. خصص IP ثابتًا لجهاز الدكتور، وشغّل `Add-Reception-Computer.ps1` على جهاز السكرتارية.
6. سجّل حساب الدكتور المالك وحساب السكرتارية بعد إكمال مسار Auth server-side.

## المكتبات والملفات محليًا

كل تنزيل وبناء يتم مرة واحدة على جهاز التحضير المتصل؛ `Prepare-Online.ps1` ينتج Cargo vendor و`node_modules` وملفات React المبنية وصور Docker وأدوات النسخ، ثم تنقل مجلد `offline-bundle` كاملًا إلى جهاز الدكتور. لا يحتاج جهاز السكرتارية إلى Node أو Rust أو Docker. راجع `TECH_STACK_VERSIONS_AR.md` لتثبيت النسخ الفعلية في lockfiles.

## النسخ السحابي

1. أنشئ Firebase Storage bucket وفعّل خطة الفوترة المناسبة واضبط Budget Alerts.
2. أنشئ مفاتيح `age` على جهاز موثوق منفصل أو USB مشفر، وليس على جهاز السيرفر؛ احتفظ بنسختين آمنتين من المفتاح الخاص خارج العيادة.
3. ضع `backup-settings.json` و`firebase-service-account.json` في `C:\DentalPro\backup\secrets` بعد إنشاء المجلد. لا تضف أي أسرار إلى ZIP أو Git.
4. شغّل `Register-Backup-Schedule.ps1` للرفع كل 15 دقيقة عند وجود الإنترنت والنسخ المحلي كل 4 ساعات، وشغّل `Register-Clinic-Scheduler.ps1`.

## لا تستخدم بيانات حقيقية قبل

- إنهاء Laravel Rust Auth والجلسات وحسابي الدكتور/السكرتارية.
- نقل كل موارد React من browser storage إلى API.
- تفعيل Laravel Policies وPrivate Channel authorization.
- تنفيذ الاختبارات على قاعدة اختبار، ثم اختبار جهازين على LAN مع قطع WAN.
- اختبار استعادة PostgreSQL والملفات من النسخة المشفرة.

**Firebase ليس قاعدة تشغيل ولا مزامنة ثنائية الاتجاه.** قاعدة البيانات المحلية هي المصدر الأساسي، وFirebase وجهة backup مشفر فقط.
