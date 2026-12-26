# Google / Firebase Backup

## دور Firebase

Firebase Storage / Google Cloud Storage وجهة نسخ احتياطي فقط. لا تجعل Firebase قاعدة البيانات الأساسية ولا تعتمد عليه لتشغيل شاشة الطبيب أو السكرتارية. يتطلب Cloud Storage for Firebase حاليًا خطة Blaze حسب وثائق Firebase؛ راجع التكلفة والتنبيهات قبل التفعيل.

## ما يجب رفعه

- PostgreSQL custom dump.
- مجلد الملفات الطبية الخاصة بعد ضغطه.
- manifest.json يحتوي timestamp وversion وSHA-256 وعدد الملفات وإصدار schema.

## التشفير

- استخدم `age` قبل الرفع.
- احتفظ بمفتاح age العام على السيرفر.
- خزّن المفتاح الخاص خارج السيرفر، في USB مشفر/خزنة مدير كلمات مرور؛ لا تضعه في Git أو نفس مجلد النسخة.
- Service Account JSON يقتصر على صلاحية الكتابة إلى bucket المحدد، ولا يملك صلاحيات إدارة مشروع Firebase أو قراءة كل موارد Google.

## تسلسل النسخ

1. `Backup-Now.ps1` ينتج dump + ملفات + manifest داخل مجلد مؤقت.
2. ضغط `.zip` وتشفيره `.age` وحساب SHA-256.
3. نقل النسخة المشفرة إلى `backup/outbox`.
4. `Sync-Backups.ps1` يختبر الاتصال ثم يرفع النسخ غير المرفوعة باستخدام rclone GCS remote.
5. عند عدم وجود إنترنت لا يحذف أي شيء من Outbox.
6. بعد رفع ناجح، يكتب سكربت المزامنة علامة محلية في `backup/synced` لتجنب إعادة رفع الملف نفسه في كل دورة.
7. احتفظ بنسخ محلية وسحابية وفق سياسة معلنة ومختبرة؛ لا توجد حاليًا عملية حذف تلقائي ضمن السكربتات الأولية، فاضبط Lifecycle على الـbucket بعد تحديد مدة الاحتفاظ ومراجعتها.

## تهيئة Firebase

- أنشئ Firebase project وفعّل Cloud Storage.
- اختر bucket name من Firebase Console.
- اضبط Blaze وBudget Alerts.
- أنشئ Service Account مخصصًا للنسخ الاحتياطي مع أقل صلاحيات ممكنة على bucket.
- احفظ JSON في `backup/secrets/firebase-service-account.json` على جهاز السيرفر فقط.
- املأ الخاصية `bucket` داخل `backup/secrets/backup-settings.json` باسم bucket الفعلي (مثل `project-id.firebasestorage.app` حسب ما تعرضه وحدة Firebase).

لا ترفع صور المرضى مباشرة من React إلى Firebase. الرفع يتم من خدمة السيرفر بعد التشفير وفق سياسة العيادة.


لإعادة فحص ورفع كل النسخ المحلية مرة أخرى بعد استعادة Bucket أو حذف نسخة سحابية، شغّل:

```powershell
.\Sync-Backups.ps1 -InstallPath C:\DentalPro -Force
```
