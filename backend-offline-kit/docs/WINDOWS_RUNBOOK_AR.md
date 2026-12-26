# Runbook – تشغيل يومي على Windows

## أول تشغيل

1. تثبيت Docker Desktop وWSL2 وPowerShell 7 مسبقًا، وإعداد Docker ليبدأ مع تسجيل دخول الدكتور.
2. تشغيل `Install-Offline.ps1` كمسؤول.
3. إعداد حسابات الدكتور والسكرتارية من آلية Onboarding Server-side قبل الاستخدام الحقيقي؛ لا تستخدم حسابات العرض.
4. تشغيل `Start-Clinic.ps1`.
5. تثبيت `certificates\DentalPro-Local-Root.crt` في Trusted Root على جهاز الدكتور.
6. في جهاز السكرتارية: تشغيل `Add-Reception-Computer.ps1 -ServerIp 192.168.x.x -RootCertificatePath .\DentalPro-Local-Root.crt` كمسؤول.
7. افتح `https://dentalpro.local`.

## إيقاف منظم

- أغلق المتصفحات أولًا.
- `docker compose stop` في مجلد deploy يوقف قواعد البيانات وSockudo وCaddy بعد إنهاء العمليات الجارية.
- لا تحذف Volumes أو تشغل `docker compose down -v`؛ هذا يحذف بيانات PostgreSQL وRedis.
- تأكد من وجود نسخة Backup مشفرة محلية قبل أي تحديث.

## التحديثات

- يتم بناء الإصدار الجديد على جهاز التحضير المتصل بالإنترنت.
- اختبر restore على قاعدة اختبار منفصلة.
- خذ Backup قبل نقل الإصدار.
- انقل Release Bundle بوسيط موثوق.
- لا تستبدل مجلد storage أو `.env` أو PostgreSQL volume أثناء تحديث الواجهة.

## جهاز الدكتور

- يفضّل SSD وذاكرة 16 GB أو أكثر، UPS، كابل Ethernet، وقرص خارجي للنسخ المحلي.
- عطّل Sleep أثناء ساعات العمل، لكن فعّل قفل الشاشة وكلمة مرور Windows.
- لا تجعل قاعدة البيانات أو Redis منافذها مفتوحة للـLAN.
