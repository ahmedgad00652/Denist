# DentalPro – Stack & Version Lock Policy

هذه قائمة التقنية المستهدفة للحزمة. **النسخ الفعلية النهائية لا تُعتمد إلا بعد نجاح `Prepare-Online.ps1` على جهاز Windows متصل**؛ يجب حفظ Cargo.lock وpackage-lock.json وimage-lock.txt وPREPARATION-REPORT.txt مع Offline Bundle.

## Runtime / Server

| المكوّن | الإصدار / السياسة | ملاحظات |
|---|---|---|
| Laravel Rust | Beta 0.x؛ ثبّت commit/version عبر Cargo.lock | لا تستخدم تحديثًا تلقائيًا على جهاز العيادة |
| Rust toolchain | 1.99+ حسب متطلبات Laravel Rust الحالية | سجّل `rustc --version` في manifest |
| Node.js | 22.18+ على خط 22.x أو خط مدعوم أحدث | مطلوب للبناء فقط؛ لا يحتاجه جهاز السكرتارية |
| React | 18.3.1 | من package.json الحالي |
| Vite | 7.x | بناء ملفات الواجهة مرة واحدة |
| PostgreSQL | 17 Alpine image | مصدر البيانات الوحيد |
| Redis | 7 Alpine image | Queue/Cache المحلي |
| Sockudo | 5.3.0 | WebSocket self-hosted داخل LAN |
| Sockudo JS client | 2.2.0 | Protocol V2؛ اختبر Private Auth قبل التشغيل |
| Laravel Echo | 2.6.3 | عميل الأحداث في React |
| Caddy | 2 Alpine image | HTTPS محلي وReverse Proxy؛ سجّل الـdigest الفعلي |

## Frontend packages currently declared

- `react` / `react-dom` 18.3.1
- `lucide-react` 0.446.x
- `@dnd-kit/core` 6.3.1 و`@dnd-kit/utilities` 3.2.2
- `date-fns` 4.4.x و`@daypicker/react` 10.0.3
- `react-hook-form` 7.93.x و`zod` 4.6.x و`@hookform/resolvers` 7.0.x
- `motion` 15.0.x
- `@sockudo/client` 2.2.0 و`laravel-echo` 2.6.3
- `vite` 7.3.x و`typescript` 5.5.x

استخدم `npm ci` من lockfile أثناء تجهيز النسخة. لا تنفذ npm install أو أي تنزيل package على جهاز الدكتور/السكرتارية.

## Docker images

مصادر الصور في `scripts/Prepare-Online.ps1`:

- `postgres:17-alpine`
- `redis:7-alpine`
- `ghcr.io/sockudo/sockudo:5.3.0`
- `caddy:2-alpine`

السكربت يحفظ الصور بأسماء محلية ويصدر `image-lock.txt` مع digest. عند إعادة البناء يجب استخدام نفس digest أو تحديثه باختبار وتوثيق؛ لا تعتبر tag متحركًا وحده pin كافيًا.

## Backup utilities

- `age`: تشفير النسخ محليًا قبل الخروج من جهاز العيادة؛ سجل الإصدار الفعلي بعد تنزيله.
- `rclone`: رفع النسخ المشفرة إلى Google Cloud Storage/Firebase Storage؛ سجل الإصدار الفعلي بعد تنزيله.
- لا تضع Firebase Service Account أو مفتاح age الخاص داخل Git أو ZIP.

## Offline rule

كل ما يحتاج تنزيلًا أو compile يجب أن يتم على جهاز التحضير المتصل. انقل `offline-bundle` الناتج كاملًا عبر وسيط موثوق. جهاز الدكتور يشغّل الـbinary والصور المحلية، وجهاز السكرتارية يحتاج متصفحًا وشهادة LAN فقط. Firebase لا يدخل في مسار التشغيل اليومي ولا يقوم بمزامنة تغييرات DB ثنائية الاتجاه.
