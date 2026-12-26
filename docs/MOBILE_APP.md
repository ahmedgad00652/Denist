# Mobile App (Expo React Native)

Source folder: `mobile/`. The app is for clinic staff on phones on the same clinic LAN. It talks to the same API as the web app through the LAN proxy (`http://<LAN-IP>:8080`).

The interface is Arabic only, right to left (`I18nManager` RTL layout forced at native start).

## Screens

| Route | Screen | What it does |
| --- | --- | --- |
| `app/index.tsx` | Boot | Loads the saved session from SecureStore, checks `/api/v1/setup/status` and `/api/v1/me`, flushes the offline outbox, then routes to tabs or login. |
| `app/login.tsx` | Sign in / first-run setup | Real login or one-time owner setup. The clinic server address can be changed here (default `http://172.168.0.165:8080`). |
| `app/(tabs)/index.tsx` | اليوم | Dashboard counts, today's collections, drawer status, low-stock count, pending sync notice. |
| `app/(tabs)/appointments.tsx` | المواعيد | One day at a time with previous/next/today, patient and time, Check in (`checked_in`) and No show (`no_show`). |
| `app/(tabs)/patients.tsx` | المرضى | Search by name, code, or phone; shows balance and alerts. |
| `app/patient/[id].tsx` | ملف المريض | Balance, alert, payment collection (cash, card, InstaPay), visit history. |
| `app/(tabs)/finance.tsx` | المالية | Owner only: collected, charged, refunds, expenses, outstanding, today's drawer. Reception sees an owner-only notice. |
| `app/(tabs)/more.tsx` | المزيد | Account, server URL, offline queue list, Sync now, Sign out. |

## Session and network

- `src/session.ts` stores the server session cookie header in `expo-secure-store` (Keychain / Keystore). The CSRF token is read from the `XSRF-TOKEN` cookie value and sent as `X-XSRF-TOKEN`.
- `src/api.ts` wraps `fetch`, merges `Set-Cookie` headers (including comma-joined cookies from React Native), retries once on CSRF errors, and throws `{ message, status }`. Status `0` means the server was not reachable.
- The Android build allows plain HTTP (`android:usesCleartextTraffic="true"`) because the LAN proxy at `http://<LAN-IP>:8080` is HTTP, not HTTPS. The phone must be on the same clinic network as the server.
- `src/labels.ts` maps English API enum values (appointment status, visit type, payment method) to Arabic labels.

## SecureStore and SQLite outbox

- `src/outbox.ts` creates a SQLite database `dentalpro-outbox.db` with an `outbox` table.
- `sendOrQueue(label, method, path, body)` sends the request now. If the server is unreachable (status 0), the request is stored with a generated idempotency key and the UI says it was saved offline.
- Server rejections (4xx such as validation or permission errors) are shown as errors and are never queued.
- `flushOutbox()` runs at boot and from More → Sync now. It sends pending rows in order, keeps rows while still offline (up to 20 attempts), marks permanent rejections as `failed` with `last_error`, and marks successes as `synced`.
- Payments sent through the outbox carry the same idempotency key on every retry, so the server returns the original receipt instead of creating a duplicate.

## Not on mobile

Patient documents, prescriptions, dental chart editing, treatment plans, refunds, daily closing, inventory, and settings stay on the web app for the owner doctor.

## Run and build (Android APK)

```powershell
cd mobile
npm install
npx expo prebuild --platform android --no-install
cd android
$env:JAVA_HOME = "<path to JDK 17>"
$env:ANDROID_HOME = "<path to Android SDK with platform 35, build-tools 35.0.0>"
.\gradlew.bat assembleRelease
```

- The config plugin `mobile/plugins/withClinicNetwork.js` adds the HTTP permission, enables RTL, and forces the Arabic RTL layout direction before React Native starts.
- Release output: `mobile/android/app/build/outputs/apk/release/app-release.apk` (signed with the Expo debug keystore; fine for a clinic LAN install, not for a store).
- The default server address is in `mobile/app.json` → `expo.extra.apiBaseUrl`. It can also be changed on the login screen without rebuilding.

## Verification status

- `npm run typecheck` passes.
- Web/API flow checked with HTTP requests through the LAN URL (setup status, session cookie + CSRF accepted).
- The APK was built locally. Login, patient search, payment (online and offline), outbox sync, and the owner finance screen were **not** exercised on a real phone; test them on a device before field use.
