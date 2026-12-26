# DentalPro – LAN Server & Offline Package

هذه الحزمة تجهّز DentalPro ليعمل على جهاز الدكتور كسيرفر رئيسي داخل شبكة العيادة، مع جهاز السكرتارية كعميل LAN. الإنترنت ليس شرطًا لتشغيل النظام أو تسجيل البيانات. عند عودة الإنترنت، ترفع خدمة النسخ الاحتياطي نسخًا مشفرة إلى Google Cloud Storage / Firebase Storage.

## ما يوجد في هذه الحزمة

- واجهة DentalPro الحالية بعد إزالة اعتماد Google Fonts الخارجي، وإضافة مؤشر وصول السيرفر ومهيئ API وSockudo Echo.
- سكربت تجهيز Backend Laravel Rust موجود داخل الـworkspace الرسمي، مع حفظ مجلد الـworkspace واعتماديات Cargo المحلية حتى لا تنكسر sibling path dependencies.
- تكامل Sockudo المحلي عبر `sockudo-laravel-rust`، وهو تكامل موثق خصيصًا لـLaravel Rust.
- PostgreSQL وRedis وSockudo 5.3.0 وCaddy عبر Docker Compose مع تصدير صور Docker إلى ملف محلي لنقلها إلى جهاز العيادة.
- مخطط قاعدة بيانات أولي لعيادة واحدة ودكتور مالك واحد وحساب استقبال واحد.
- سكربتات تجهيز Offline، التشغيل، إعداد جهاز السكرتارية، والنسخ الاحتياطي المشفر وإعادة الرفع عند عودة الإنترنت.

## مهم قبل الاستخدام

PowerShell 7 وDocker Desktop/WSL2 مثبتة مسبقًا على أجهزة Windows؛ ملف تثبيت Docker Desktop ليس جزءًا من الحزمة.

Laravel Rust ما زال Beta (0.x). وثائق Laravel تشترط Rust 1.99 أو أحدث. بيئة إنشاء هذه الحزمة لا تحتوي على Rust/Cargo أو كاش اعتماديات، ولا يمكنها الوصول إلى الإنترنت، لذلك لم أستطع إنشاء أو Compile التطبيق النهائي أو تنزيل الصور والحزم. لهذا السبب لا أدّعي أن Backend أصبح جاهزًا للإنتاج. سكربت `Prepare-Online.ps1` ينشئ الهيكل الرسمي ويجلب الاعتماديات على جهاز تحضير متصل، ثم يجهز Offline Bundle لنقله إلى العيادة.

كذلك لم يتم بعد نقل كل عمليات React الحالية من localStorage إلى API. يوجد API client وRealtime client ومؤشر اتصال وAPI health starter، لكن يجب تنفيذ CRUD endpoints والربط الفعلي لكل وحدة قبل الاعتماد على البيانات الحقيقية. راجع `docs/IMPLEMENTATION_STATUS_AR.md` و`TECH_STACK_VERSIONS_AR.md`.

## مبدأ التصميم

- مصدر الحقيقة الوحيد: PostgreSQL المحلي على جهاز الدكتور.
- لا يوجد clinic_id أو branches أو اختيار طبيب؛ النظام لعيادة واحدة ودكتور مالك واحد.
- الدوران: `doctor_owner` و`reception` فقط.
- Real-time داخل LAN: Laravel Rust + `sockudo-laravel-rust` + Sockudo 5.3.0 + Laravel Echo + `@sockudo/client` Protocol V2. المصادقة على Private Channels شرط غير مكتمل ويجب اختباره قبل الاستخدام.
- Google/Firebase: نسخ احتياطي خارجي فقط، وليس قاعدة البيانات الأساسية أو مزامنة ثنائية الاتجاه.
- الأصول والاعتماديات تبنى وتخزن محليًا؛ لا يتم تحميل مكتبات من CDN أثناء تشغيل العيادة. الحزمة الناتجة تتضمن Cargo vendor، و`node_modules`، وملفات build، وصور Docker، وأدوات age/rclone.

## المسار

1. ابدأ من `docs/ARCHITECTURE_AR.md`.
2. على جهاز تجهيز متصل بالإنترنت: نفّذ `scripts/Prepare-Online.ps1`.
3. انقل مجلد `offline-bundle` الناتج إلى جهاز الدكتور عبر قرص خارجي.
4. على جهاز الدكتور: ثبّت Docker Desktop مسبقًا، ثم نفّذ `Install-Offline.ps1` كمسؤول. Docker Desktop installer نفسه غير مضمن في الحزمة.
5. شغّل الخدمات بـ`Start-Clinic.ps1`، ثم ثبّت شهادة Caddy المحلية على جهاز الدكتور.
6. على جهاز السكرتارية: نفّذ `Add-Reception-Computer.ps1 -ServerIp <IP> -RootCertificatePath <مسار الشهادة>` كمسؤول.
7. أنشئ مفتاح age للاحتفاظ بمفتاح الاستعادة خارج السيرفر، وأضف Firebase Service Account واسم الـbucket في `backup\secrets`، ثم شغّل جدولة النسخ.

لا تضع ملفات `.env` أو Service Account أو مفاتيح التشفير الخاصة داخل Git أو ترسلها ضمن ZIP. النسخ إلى Google/Firebase اتجاه واحد للنسخ الاحتياطي؛ ليست مزامنة ثنائية الاتجاه ولا تجعل Firebase قاعدة البيانات الأساسية.
