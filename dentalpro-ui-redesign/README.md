# DentalPro clinic workspace

React + TypeScript + Vite frontend prototype for **one dental clinic with exactly one doctor**. There are no branches, no second-doctor records, and no doctor selector on appointments.

See [IMPLEMENTATION_NOTES.md](./IMPLEMENTATION_NOTES.md) for appointment management, global search, the doctor chairside workspace, treatment-plan/payment behavior, local tab sync, and production limitations.

## Main workspaces

- **Reception:** choose Reception in the top-right switcher. The dedicated front-desk dashboard includes arrivals, patient queue, check-in/waiting actions, patient registration, and payment shortcuts.
- **Doctor:** choose Doctor in the top-right switcher or open **Doctor Workspace** in the side navigation. This opens the clinical queue, patient safety alerts, chairside note editor, visit progression, and treatment-plan handoff.
- **Appointments:** choose a date, drag appointments between available time slots on desktop, or use **Edit / reschedule** to change date, time, visit type, or status. Cancelled bookings release their slot.
- **Global search:** use the search box in the top bar to find patients by name, ID, phone, email, medical history/allergies; appointments by patient, ID, treatment, date, time, or status; and the active treatment plan. Press Ctrl/Cmd + K to focus search.

- **Doctor availability:** use **Doctor Availability** to enter a doctor's absence period. Active appointments in that period are flagged for rebooking; the receptionist selects replacement slots, calls each patient using the saved phone number, and checks **Called & notified** after communicating the new time. The page shows a pending-call count and a completion progress bar.
- **Next treatment session:** the doctor records the recommended next step and earliest return date only. The receptionist chooses the actual date/time from **Appointments → Next-session requests**.

See [DOCTOR_ABSENCE_AND_RECEPTION_WORKFLOW_AR.md](./DOCTOR_ABSENCE_AND_RECEPTION_WORKFLOW_AR.md) for the step-by-step Arabic guide.

## Start

```bash
npm install
npm run dev
```

The project uses demo patient records. Do not enter real patient information until authentication, backend storage, access controls, audit logging, and backups are implemented. Local browser storage and cross-tab events are prototype-only and do not provide secure synchronization between separate devices.


## Added clinic operations modules

See `OPERATIONS_MODULES_AR.md` for the Arabic workflow guide. This revision adds the waiting-list and cancellation-recovery queue, patient clinical record timeline, patient communication worklist, and daily cashbook/closing with cash reconciliation.

## Single-clinic settings, formats, and permissions

See `SINGLE_CLINIC_SETUP_AR.md`. Shared formatting lives in `src/lib/clinic-format.ts` (EGP, `Africa/Cairo`, ISO dates, two-decimal money rounding) and role access lives in `src/lib/clinic-permissions.ts`. There are exactly two roles: the single doctor is also the clinic owner/manager with full clinical, administrative and financial access; reception handles front-desk work, collections and daily cash count/close, without full-ledger or expense access. The role switcher is a prototype preview, not a secure login system.

## Financial visibility by role

- Doctor / Clinic Owner: full financial dashboard, income/expense ledger, operating-expense entry, clinic settings, reports, patient balances and daily closing review.
- Reception: patient balances required for collection, treatment/consultation receipts, and cash-drawer count/close. The daily close hides operating-expense details and monthly net. Reception cannot edit clinical notes or diagnoses.

Number, currency, and date formatting is centralized in `src/lib/clinic-format.ts`. It uses built-in `Intl` APIs, `EGP`, and `Africa/Cairo`; no separate date library is required for this prototype.

## Visual refresh

The dashboard has been refreshed using the supplied BookDento reference as the visual target. The single-clinic/single-doctor logic remains intact: the owner doctor's overview replaces any multi-dentist ranking, and the sidebar clinic-insights block replaces upgrade/upsell UI. The owner dashboard now includes derived operational metrics, a draggable seven-day schedule, a doctor overview, upcoming appointments, and a clinic-pulse action card. Empty schedule cells open appointment registration with the selected day and hour.

See [UI_REDESIGN_SYSTEM.md](./UI_REDESIGN_SYSTEM.md) for the design tokens, responsive behavior, interaction details, and accessibility notes.

## Additional clinic modules

The current workspace includes Patient 360, per-patient financial account, treatment progress, patient documents, recall tasks, prescriptions, dental laboratory tracking, inventory, sterilization records, and rule-based Clinic Insights.

See [Clinic Modules Guide (Arabic)](./CLINIC_MODULES_COMPLETE_AR.md) for role behavior, workflows, libraries, and limitations. See [Verification Report (Arabic)](./VERIFICATION_REPORT_AR.md) for checks and the pre-production test list.
