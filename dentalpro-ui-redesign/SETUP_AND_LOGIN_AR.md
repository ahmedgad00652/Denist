# DentalPro — Libraries, Login & UI workflow

This release remains configured for **one clinic and one doctor/owner** with a receptionist workspace.

## Libraries added

- `date-fns` — date arithmetic and calendar-day calculations, while Cairo remains the clinic timezone.
- `@daypicker/react` v10 — consistent date pickers for appointments, patient birth dates, waiting-list availability, scheduling, and doctor absences.
- `react-hook-form` + `zod` + `@hookform/resolvers` — form state, input validation, and clear field-level errors for login, patient registration, and appointment booking/editing.
- `motion` — login entrance, page transitions, and progressive clinical timeline reveal.
- `@dnd-kit/core` + `@dnd-kit/utilities` — pointer, touch, and keyboard drag/drop for moving appointments between schedule time slots.

## Local demo login

The login page is a **front-end prototype**, not production authentication.

| Workspace | Email | Password |
|---|---|---|
| Doctor / Clinic Owner | `doctor@dentalpro.local` | `Clinic@2026` |
| Reception | `reception@dentalpro.local` | `Clinic@2026` |

The login form supports remember-me using browser storage and a sign-out action. These sample credentials are bundled in the client and are not secure. Do not use them with real patient information. Before production, replace `src/LoginPage.tsx` demo credential matching and the local session in `src/App.tsx` with server-side authentication (for example Laravel Sanctum or a configured Supabase Auth project), secure session handling, and backend role policies.

## Drag and drop

In **Appointments → Daily schedule**, drag the grip on an appointment card onto another time slot. Pointer and touch sensors are enabled; keyboard dragging is also available. The existing business rules still reject collisions and dates within the doctor's recorded absence.

The patient clinical timeline is intentionally chronological and cannot be manually reordered. Each visit is a permanent clinical event; drag/drop is applied to the appointment schedule instead.

## Install and run

This archive updates `package.json` but omits the old lockfile because the new packages could not be resolved in this environment. In the project folder, run:

```bash
npm install
npm run dev
```

Then check production compilation with:

```bash
npm run typecheck
npm run build
```

`npm install` will create a new `package-lock.json` containing the resolved versions for your environment.

## Notes

- The current data store remains browser-local with cross-tab synchronization only.
- The demo login is not a security boundary.
- Connect the app to a real shared database and authenticated backend before entering actual medical or financial records.
